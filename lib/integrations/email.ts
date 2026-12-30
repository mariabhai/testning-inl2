import "server-only";

type EmailMessage = {
  to: string;
  subject: string;
  html?: string;
  text: string;
};

export async function sendEmail(message: EmailMessage, idempotencyKey: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const configuredFrom = process.env.EMAIL_FROM?.trim();
  if (!apiKey || !configuredFrom) {
    throw new Error("Resend email configuration is missing");
  }

  // Use the configured mailbox with the shop's display name.
  const mailbox = configuredFrom.match(/<([^<>]+)>$/)?.[1] ?? configuredFrom;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({ ...message, from: `Knas och Krisp <${mailbox}>` }),
    signal: AbortSignal.timeout(5000),
    redirect: "error",
  }).catch(() => {
    throw new Error("Resend email request failed or timed out");
  });

  if (!response.ok) {
    // Resend's response body can contain the recipient address.
    throw new Error(`Resend rejected the email (HTTP ${response.status})`);
  }
}
