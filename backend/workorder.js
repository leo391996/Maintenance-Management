const twilio = require('twilio');

const accountSid = '';
const authToken = '';
const client = twilio(accountSid, authToken);

const fromWhatsApp = 'whatsapp:+'; // Twilio Sandbox

const sendWhatsAppMessage = async (phone, messageBody) => {
  try {
    const message = await client.messages.create({
      from: fromWhatsApp,
      to: `whatsapp:+91${phone}`, // Phone must be in sandbox (joined)
      body: messageBody,          // Custom text message
    });

    console.log('✅ WhatsApp sent:', message.sid);
  } catch (error) {
    console.error('❌ WhatsApp send error:', error.message);
  }
};

module.exports = sendWhatsAppMessage;
