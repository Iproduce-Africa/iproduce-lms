import "server-only";

import { Resend } from "resend";

export type CreatorVerificationDecision = "approved" | "rejected" | "revoked";

export async function sendCreatorVerificationEmail(input: {
  email: string;
  name: string;
  decision: CreatorVerificationDecision;
  reason?: string;
}): Promise<{ sent: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) {
    return {
      sent: false,
      error: "RESEND_API_KEY or RESEND_FROM_EMAIL is not configured.",
    };
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    "http://localhost:3000";
  const approved = input.decision === "approved";
  const resend = new Resend(apiKey);
  const reason = input.reason || "No reason provided.";
  const subject = approved
    ? "Your iProduce creator account is verified"
    : input.decision === "revoked"
      ? "Your iProduce creator verification was withdrawn"
      : "Update needed for your iProduce creator verification";
  const message = approved
    ? "Your creator account has been verified. You can now create courses and use all creator tools."
    : input.decision === "revoked"
      ? `Your creator verification has been withdrawn, so creator tools are read-only until you are verified again. Reason: ${reason}`
      : `Your creator verification was not approved. Reason: ${reason}`;
  const heading = approved
    ? "You are verified"
    : input.decision === "revoked"
      ? "Verification withdrawn"
      : "Verification update";

  const { error } = await resend.emails.send({
    from,
    to: input.email,
    subject,
    text: `Hello ${input.name},\n\n${message}\n\nOpen your creator dashboard: ${siteUrl}/creator/dashboard`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#1f2937">
        <h1 style="font-size:24px">${heading}</h1>
        <p>Hello ${escapeHtml(input.name)},</p>
        <p>${escapeHtml(message)}</p>
        <p><a href="${siteUrl}/creator/dashboard">Open creator dashboard</a></p>
      </div>
    `,
  });

  return error
    ? { sent: false, error: error.message }
    : { sent: true };
}

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[character] ?? character,
  );
}
