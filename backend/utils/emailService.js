const nodemailer = require('nodemailer');

let transporter = null;

// Initialize transporter
const getTransporter = async () => {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT || 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    console.log('Using configured SMTP settings from env');
    transporter = nodemailer.createTransport({
      host,
      port: Number(port),
      secure: Number(port) === 465,
      auth: { user, pass }
    });
  } else {
    console.log('No SMTP config found in env. Creating Ethereal Test SMTP account...');
    try {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
      console.log(`Ethereal Test account created: User: ${testAccount.user}`);
    } catch (err) {
      console.error('Failed to create test email account, fallback to dummy transport:', err);
      // Dummy transporter fallback
      transporter = {
        sendMail: async (options) => {
          console.log(`[Email Dummy Mode] Mail to: ${options.to}, Subject: ${options.subject}`);
          return { messageId: 'dummy-id', previewUrl: 'https://ethereal.email' };
        }
      };
    }
  }

  return transporter;
};

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const activeTransporter = await getTransporter();
    const mailOptions = {
      from: process.env.SMTP_FROM || '"Micro-Video Learning Platform" <no-reply@microlearning.edu>',
      to,
      subject,
      text,
      html
    };

    const info = await activeTransporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    
    // Log preview link if using Ethereal
    const preview = nodemailer.getTestMessageUrl(info);
    if (preview) {
      console.log('✉️ Test Email Preview URL:', preview);
      return { success: true, messageId: info.messageId, previewUrl: preview };
    }

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: error.message };
  }
};

module.exports = { sendEmail };
