import nodemailer from 'nodemailer';
import { MailtrapTransport } from 'mailtrap';

type MailOptions = {
  from: string;
  to: string;
  subject: string;
  text: string;
  html?: string;
};

export const sendEmail = async ({
  from,
  to,
  subject,
  text,
  html,
}: MailOptions) => {
  // Production: real emails through Mailtrap's HTTPS API
  if (process.env.MODE === 'PROD') {
    const token = process.env.MAILTRAP_TOKEN;
    if (!token) throw new Error('MAILTRAP_TOKEN is not set');

    const transporter = nodemailer.createTransport(
      MailtrapTransport({ token }),
    );

    await transporter.sendMail({
      from: { address: from, name: 'iMessage' },
      to: [to],
      subject,
      text,
      html,
    });
    return;
  }

  // Otherwise: Mailtrap sandbox over SMTP
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from,
    to,
    subject,
    text,
    html,
  });
};
