require('dotenv').config();

const nodemailer = require('nodemailer');

const sendVerificationEmail = async (toEmail, verificationToken, fullName) => {
  const verificationUrl = `${process.env.VERIFICATION_URL}?token=${verificationToken}`;
  
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: false, // Set to true if using port 465
    requireTLS: true,
    auth: {
      user: process.env.SMTP_MAIL,
      pass: process.env.SMTP_PASSWORD
    }
  });

  const mailOptions = {
    from: process.env.SMTP_MAIL, 
    to: toEmail, 
    subject: 'Please verify your email address',
    html: `
      <p>Hello ${fullName || 'User'},</p>
      <p>Thank you for registering! Please click the link below to verify your email address:</p>
      <p><a href="${verificationUrl}">Click here to verify your email address</a></p>
      <p>If you did not create an account, please ignore this email.</p>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Verification email sent successfully');
  } catch (error) {
    console.error('Error sending verification email:', error);
    throw new Error('Error sending email');
  }
};

module.exports = { sendVerificationEmail };
