const twilio = require('twilio');

const accountSid = '';
const authToken = ''; // replace with real token
const client = twilio(accountSid, authToken);

const fromWhatsApp = 'whatsapp:+'; // Twilio sandbox number

const sendWhatsAppMessage = async (phone, messageText) => {
  try {
    const message = await client.messages.create({
      from: fromWhatsApp,
      to: `whatsapp:+91${phone}`, // phone must have joined sandbox
      body: messageText, // ✅ Use body, not contentSid
    });

    console.log('✅ WhatsApp sent:', message.sid);
  } catch (error) {
    console.error('❌ WhatsApp send error:', error.message);
  }
};

module.exports = sendWhatsAppMessage;
