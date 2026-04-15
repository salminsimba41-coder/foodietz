require('dotenv').config();
const sendEmail = require('./src/utils/sendEmail');

async function test() {
  console.log('Testing email configuration...');
  console.log('Email user:', process.env.EMAIL_USER);

  var result = await sendEmail(
    process.env.EMAIL_USER,
    'Foodie TZ - Email Test',
    '<h1>Hello from Foodie TZ!</h1><p>Email is working correctly!</p>'
  );

  if (result) {
    console.log('✅ Email test successful!');
  } else {
    console.log('❌ Email test failed!');
  }
}

test();
