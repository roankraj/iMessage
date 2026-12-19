import nodemailer from 'nodemailer';
import { MailtrapTransport } from 'mailtrap';

type mailOptions = {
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
}: mailOptions) => {
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  transporter.sendMail({
    from,
    to,
    subject,
    text,
    html,
  });
};
