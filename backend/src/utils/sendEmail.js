const nodemailer = require('nodemailer');

const sendEmail = async (to, subject, html) => {
  try {
    var transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT),
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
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
    console.log('Message ID:', info.messageId);
    return info;
  } catch (error) {
    console.error('❌ Email sending failed:', error.message);
    return null;
  }
};

module.exports = sendEmail;