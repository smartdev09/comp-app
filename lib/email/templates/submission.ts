import { sendEmail } from "../send";

export function sendApprovalEmail(to: string) {
  return sendEmail({
    to,
    subject: "Your salary submission is approved ✓",
    html: `
      <p>Great news — your salary submission on <strong>Takhleeq</strong> has been approved.</p>
      <p>You now have full access to the leaderboard for 12 months.</p>
      <p><a href="${process.env.NEXT_PUBLIC_SITE_URL}">View the leaderboard →</a></p>
    `,
  });
}

export function sendRejectionEmail(to: string, reason: string) {
  return sendEmail({
    to,
    subject: "Your salary submission needs attention",
    html: `
      <p>Your salary submission on <strong>Takhleeq</strong> was not approved.</p>
      <p><strong>Reason:</strong> ${reason}</p>
      <p>You can resubmit with the correct details: <a href="${process.env.NEXT_PUBLIC_SITE_URL}/submit">Resubmit →</a></p>
    `,
  });
}

export function sendExpiryReminderEmail(to: string, expiresAt: string) {
  const date = new Date(expiresAt).toLocaleDateString("en-PK", { dateStyle: "long" });
  return sendEmail({
    to,
    subject: "Your Takhleeq access expires soon",
    html: `
      <p>Your leaderboard access on <strong>Takhleeq</strong> expires on <strong>${date}</strong>.</p>
      <p>Submit an updated salary to keep your access for another 12 months.</p>
      <p><a href="${process.env.NEXT_PUBLIC_SITE_URL}/submit">Resubmit now →</a></p>
    `,
  });
}
