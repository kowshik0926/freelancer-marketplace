const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendEmail = async (options) => {
  try {
    const message = {
      from: `${process.env.FROM_EMAIL || 'Freelancer Marketplace'} <${process.env.SMTP_USER}>`,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html || options.text,
    };
    await transporter.sendMail(message);
    return true;
  } catch (error) {
    console.error('Email send error:', error.message);
    return false;
  }
};

const sendPasswordResetEmail = async (email, resetUrl) => {
  return sendEmail({
    to: email,
    subject: 'Password Reset - Freelancer Marketplace',
    text: `You requested a password reset. Click: ${resetUrl}\n\nLink expires in 1 hour.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px;">
        <h2>Password Reset Request</h2>
        <p>You requested to reset your password. Click the button below:</p>
        <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background: #6366f1; color: white; text-decoration: none; border-radius: 8px;">Reset Password</a>
        <p>Or copy this link: ${resetUrl}</p>
        <p style="color: #666; font-size: 12px;">Link expires in 1 hour.</p>
      </div>
    `,
  });
};

module.exports = { sendEmail, sendPasswordResetEmail };
