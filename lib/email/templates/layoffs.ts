import type { Layoff } from "@/lib/layoffs-data";
import { escapeHtml } from "@/lib/layoff-alerts";
import { SITE_NAME, SITE_URL } from "@/lib/brand";
import { sendEmail } from "../send";

const unsubscribeUrl = (token: string) =>
  `${SITE_URL}/api/layoffs/unsubscribe?token=${encodeURIComponent(token)}`;

export function sendLayoffConfirmEmail(to: string, token: string) {
  const confirmUrl = `${SITE_URL}/api/layoffs/confirm?token=${encodeURIComponent(token)}`;
  return sendEmail({
    to,
    subject: "confirm your layoff alerts",
    html: `
      <p>you asked to be notified when a layoff is added to the ${SITE_NAME} tracker.</p>
      <p><a href="${confirmUrl}"><strong>confirm my email →</strong></a></p>
      <p style="color:#888;font-size:12px">didn't ask for this? ignore this email and you won't hear from us.</p>
    `,
  });
}

export function buildLayoffAlertEmail(layoff: Layoff, token: string) {
  const row = (label: string, value: string | null) =>
    value && value.trim() && value.trim() !== "-"
      ? `<tr><td style="color:#888;padding-right:16px">${label}</td><td>${escapeHtml(value)}</td></tr>`
      : "";

  return {
    subject: `new layoff tracked: ${layoff.company}`,
    html: `
      <p>a new layoff was added to the ${SITE_NAME} tracker.</p>
      <table style="border-collapse:collapse;margin:16px 0">
        ${row("company", layoff.company)}
        ${row("date", layoff.date)}
        ${row("cut", layoff.percent)}
        ${row("industry", layoff.industry)}
        ${row("notes", layoff.notes)}
      </table>
      <p><a href="${SITE_URL}/layoffs">see the full tracker →</a></p>
      <p>job hunting? <a href="${SITE_URL}/#salaries">see what companies are paying →</a></p>
      <p style="color:#888;font-size:12px">
        you're getting this because you subscribed to layoff alerts.
        <a href="${unsubscribeUrl(token)}" style="color:#888">unsubscribe</a>
      </p>
    `,
    unsubscribeUrl: unsubscribeUrl(token),
  };
}
