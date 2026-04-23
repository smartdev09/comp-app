import { resend } from "./client";

type SendEmailOptions = {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
};

export async function sendEmail({ to, subject, html, from }: SendEmailOptions) {
  return resend.emails.send({
    from: from ?? process.env.RESEND_FROM_EMAIL!,
    to,
    subject,
    html,
  });
}
