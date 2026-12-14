import type { Task } from "../types/task";

// Llama a la función serverless que envía el resumen por AWS SES.
// Lanza un Error si la respuesta no es exitosa o si falla la red.
export async function sendSummaryEmail(toEmail: string, tasks: Task[]): Promise<void> {
  const response = await fetch("/api/send-summary", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ toEmail, tasks }),
  });

  if (!response.ok) {
    throw new Error(`Error en el envío (${response.status})`);
  }
}
