const nodemailer = require('nodemailer');

// Verify transporter configuration
const verifyEmailConfig = async () => {
  try {
    if (!process.env.EMAIL_HOST || !process.env.EMAIL_PORT || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.error('❌ Missing email configuration:');
      console.error('   EMAIL_HOST:', process.env.EMAIL_HOST ? '✓' : '✗');
      console.error('   EMAIL_PORT:', process.env.EMAIL_PORT ? '✓' : '✗');
      console.error('   EMAIL_USER:', process.env.EMAIL_USER ? '✓' : '✗');
      console.error('   EMAIL_PASS:', process.env.EMAIL_PASS ? '✓ (hidden)' : '✗');
      return { valid: false, error: 'Missing required email environment variables' };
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
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 10000
    });

    // Verify connection
    await transporter.verify();
    console.log('✅ SMTP connection verified');
    return { valid: true, transporter };
  } catch (error) {
    console.error('❌ SMTP verification failed:', error.message);
    return { valid: false, error: error.message };
  }
};

const sendEmail = async (to, subject, html) => {
  try {
    var config = await verifyEmailConfig();
    if (!config.valid) {
      throw new Error('Email config invalid: ' + config.error);
    }

    var mailOptions = {
      from: '"Foodie TZ" <' + process.env.EMAIL_USER + '>',
      to: to,
      subject: subject,
      html: html
    };

    var info = await config.transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully to:', to);
    console.log('   Message ID:', info.messageId);
    return info;
  } catch (error) {
    console.error('❌ Email sending failed:', error.message);
    throw error;
  }
};

module.exports = sendEmail;