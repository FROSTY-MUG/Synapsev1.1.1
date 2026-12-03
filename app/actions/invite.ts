'use server';

import { z } from 'zod';

const inviteSchema = z.object({
  email: z.string().email().max(255),
  orgName: z.string().min(1).max(120),
  token: z.string().min(8).max(256).regex(/^[a-zA-Z0-9_-]+$/),
});

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

let resendClient: any = null;

async function getResend() {
  if (!resendClient) {
    const { Resend } = await import('resend');
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey || apiKey === 'undefined' || apiKey.trim() === '' || apiKey === 're_123') {
      throw new Error('RESEND_API_KEY is not configured. Please set it in your environment variables.');
    }
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

export async function sendInvitation(email: string, orgName: string, token: string) {
  try {
    const parsed = inviteSchema.safeParse({ email, orgName, token });
    if (!parsed.success) {
      return { success: false, error: 'Invalid invitation parameters.' };
    }

    const appUrl = process.env.APP_URL || 'http://localhost:3000';
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
    const resend = await getResend();
    const verificationLink = `${appUrl.replace(/\/+$/, '')}/verify?token=${encodeURIComponent(parsed.data.token)}`;
    const safeOrgName = escapeHtml(parsed.data.orgName);

    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: parsed.data.email,
      subject: `Invitation to join ${parsed.data.orgName}`,
      html: `<p>You have been invited to join <strong>${safeOrgName}</strong>. Click <a href="${verificationLink}">here</a> to accept and verify your email.</p>`,
    });

    if (error) {
      return { success: false, error: error.message || 'Failed to deliver invitation email.' };
    }

    return { success: true, data };
  } catch (error: unknown) {
    console.error('Error sending invitation:', error instanceof Error ? error.message : error);
    return { success: false, error: 'Failed to send email' };
  }
}
