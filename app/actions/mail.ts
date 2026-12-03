'use server';

import nodemailer from 'nodemailer';
import { z } from 'zod';

const mailSchema = z.object({
  to: z.string().email().max(255),
  subject: z.string().min(1).max(200),
  text: z.string().min(1).max(20000),
});

export async function sendEmailAction(to: string, subject: string, text: string) {
  const parsed = mailSchema.safeParse({ to, subject, text });
  if (!parsed.success) {
    return { success: false, error: 'Invalid email address, subject, or body.' };
  }

  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    return {
      success: false,
      error: 'Email service is not configured (missing GMAIL_USER or GMAIL_APP_PASSWORD).',
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });

    const info = await transporter.sendMail({
      from: `"Synapse OS" <${user}>`,
      to: parsed.data.to,
      subject: parsed.data.subject,
      text: parsed.data.text,
    });

    return { success: true, messageId: info.messageId };
  } catch (error: unknown) {
    console.error('Failed to send email:', error instanceof Error ? error.message : error);
    return { success: false, error: error instanceof Error ? error.message : 'Email delivery failed' };
  }
}
