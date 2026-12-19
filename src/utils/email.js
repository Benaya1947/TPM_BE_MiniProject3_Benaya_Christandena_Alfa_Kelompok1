import nodemailer from "nodemailer";

export async function sendWelcomeEmail(email) {
  const {
    MAILTRAP_HOST,
    MAILTRAP_PORT,
    MAILTRAP_USER,
    MAILTRAP_PASS,
    MAIL_FROM,
  } = process.env;

  if (!MAILTRAP_USER || !MAILTRAP_PASS) {
    throw new Error("Mailtrap SMTP credentials are not configured.");
  }

  const transporter = nodemailer.createTransport({
    host: MAILTRAP_HOST || "sandbox.smtp.mailtrap.io",
    port: Number(MAILTRAP_PORT || 2525),
    secure: false,

    auth: {
      user: MAILTRAP_USER,
      pass: MAILTRAP_PASS,
    },

    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  const info = await transporter.sendMail({
    from: MAIL_FROM || "GearTrack <hello@example.com>",
    to: email,
    subject: "Welcome to GearTrack!",

    text: `
      Welcome to GearTrack!

      Your account has been successfully created.

      Start managing your equipment inventory with GearTrack.

      Thank you for joining us!
    `,

    html: `
      <h2>Welcome to GearTrack!</h2>
      <p>Your account has been successfully created.</p>
      <p>
        Start managing your equipment inventory
        with GearTrack.
      </p>
      <p>Thank you for joining us!</p>
    `,
  });

  return info;
}
