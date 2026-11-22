import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendMail = async (
  sendTo: string,
  subject: string,
  html: string,
) => {
  await transporter.sendMail({
    from: `"GrosDoor" <${process.env.SMTP_USER}>`,
    to: sendTo,
    subject,
    html,
  });
};
