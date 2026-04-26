import { sendEmail } from "../send";

export function sendAlertEmail(
  to: string,
  details: {
    companyName: string;
    title: string;
    city: string;
    salaryAmount: number;
    currency: string;
  },
) {
  const salary = details.salaryAmount.toLocaleString("en-PK", { maximumFractionDigits: 0 });
  return sendEmail({
    to,
    subject: `New salary match: ${details.companyName} · ${details.city}`,
    html: `
      <p>A new salary matching your alert was approved on <strong>Takhleeeq</strong>.</p>
      <table style="border-collapse:collapse;margin:16px 0">
        <tr><td style="color:#888;padding-right:16px">Company</td><td>${details.companyName}</td></tr>
        <tr><td style="color:#888;padding-right:16px">Role</td><td>${details.title}</td></tr>
        <tr><td style="color:#888;padding-right:16px">City</td><td>${details.city}</td></tr>
        <tr><td style="color:#888;padding-right:16px">Salary</td><td><strong>${details.currency} ${salary}</strong></td></tr>
      </table>
      <p><a href="${process.env.NEXT_PUBLIC_SITE_URL}">View leaderboard →</a></p>
    `,
  });
}
