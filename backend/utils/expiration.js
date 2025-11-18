const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'Gmail', // Or use your SMTP server
  auth: {
      user: '',
      pass: ''
  }
});

const sendMail = ({ to, subject, text }) => {
  const mailOptions = {
    from: '"" ',
    to,
    subject,
    text
  };

  return transporter.sendMail(mailOptions);
};

module.exports = sendMail;
