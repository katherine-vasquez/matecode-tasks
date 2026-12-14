import type { VercelRequest, VercelResponse } from "@vercel/node";
import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";

const sesClient = new SESClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID as string,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY as string,
  },
});

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  const { toEmail, tasks } = req.body ?? {};

  if (typeof toEmail !== "string" || !EMAIL_REGEX.test(toEmail)) {
    return res.status(400).json({ error: "Email inválido" });
  }

  const validTasks =
    Array.isArray(tasks) &&
    tasks.every(
      (t) =>
        t && typeof t.title === "string" && typeof t.completed === "boolean"
    );

  if (!validTasks) {
    return res.status(400).json({ error: "Payload inválido" });
  }

  const completed = tasks.filter((t: { completed: boolean }) => t.completed).length;
  const pending = tasks.length - completed;

  const summaryHtml = `
    <h2>Resumen de tareas - MateCode</h2>
    <p>Total: ${tasks.length}</p>
    <p>Completadas: ${completed}</p>
    <p>Pendientes: ${pending}</p>
    <ul>
      ${tasks.map((t: { completed: boolean; title: string }) => `<li>${t.completed ? "✅" : "⬜"} ${escapeHtml(t.title)}</li>`).join("")}
    </ul>
  `;

  try {
    const command = new SendEmailCommand({
      Source: process.env.SES_SENDER_EMAIL,
      Destination: { ToAddresses: [toEmail] },
      Message: {
        Subject: { Data: "Resumen de tus tareas - MateCode" },
        Body: { Html: { Data: summaryHtml } },
      },
    });

    await sesClient.send(command);
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "No se pudo enviar el email" });
  }
}