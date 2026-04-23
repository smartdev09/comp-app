import { sendEmail } from "../send";

export function sendWelcomeEmail(to: string, name: string) {
  return sendEmail({
    to,
    subject: "Welcome!",
    html: `<p>Hi ${name}, welcome aboard.</p>`,
  });
}
