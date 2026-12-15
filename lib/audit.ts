import { db } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";

export async function logAuditTrail(
  userId: string,
  orgId: string,
  prompt: string,
  retrievedData: any[],
  response: string
) {
  if (process.env.VITEST || process.env.NODE_ENV === 'test') return;
  try {
    await addDoc(collection(db, 'audit_logs'), {
      userId,
      orgId,
      action: 'rag_query',
      prompt,
      retrievedData: JSON.stringify(retrievedData),
      response,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Failed to log audit trail:", error);
  }
}
