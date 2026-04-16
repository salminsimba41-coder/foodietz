const nodemailer = require('nodemailer');

const sendEmail = async (to, subject, html) => {
  try {
    // Validate environment variables
    if (!process.env.EMAIL_HOST || !process.env.EMAIL_PORT || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.error('❌ Missing email configuration:');
      console.error('   EMAIL_HOST:', process.env.EMAIL_HOST ? '✓' : '✗');
      console.error('   EMAIL_PORT:', process.env.EMAIL_PORT ? '✓' : '✗');
      console.error('   EMAIL_USER:', process.env.EMAIL_USER ? '✓' : '✗');
      console.error('   EMAIL_PASS:', process.env.EMAIL_PASS ? '✓' : '✗');
      throw new Error('Email configuration incomplete');
    }

    var transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT),
      secure: process.env.EMAIL_PORT === '465',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    var mailOptions = {
      from: '"Foodie TZ" <' + process.env.EMAIL_USER + '>',
      to: to,
      subject: subject,
      html: html
    };

    var info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully to:', to);
    console.log('   Message ID:', info.messageId);
    return info;
  } catch (error) {
    console.error('❌ Email sending failed:', error.message);
    throw error;
  }
};

module.exports = sendEmail;