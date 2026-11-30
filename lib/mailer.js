import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'mail.vedayurhealthcare.com',
  port: parseInt(process.env.SMTP_PORT || '465', 10),
  secure: true,
  connectionTimeout: 4000,
  greetingTimeout: 4000,
  socketTimeout: 4000,
  auth: {
    user: process.env.SMTP_USER || 'info@vedayurhealthcare.com',
    pass: process.env.SMTP_PASS || '8FPR~c~Z&iBIWSBw',
  },
  tls: {
    rejectUnauthorized: false,
  },
});

export async function sendNotificationEmail({ name, phone, area, pincode, subject, isContact }) {
  const istDate = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  let text = '';
  if (isContact) {
    text =
      `New Contact Request (Contact Section) - Vedayur Healthcare\n\n` +
      `Date & Time: ${istDate} IST\n` +
      `Name: ${name}\n` +
      `Phone: ${phone}\n` +
      `Area: ${area || 'Not provided'}\n` +
      `Pincode: ${pincode || 'Not provided'}\n`;
  } else {
    text =
      `New Enquiry Received - Vedayur Healthcare\n\n` +
      `Date & Time: ${istDate} IST\n` +
      `Name: ${name}\n` +
      `Phone: ${phone}\n` +
      `Area / City: ${area || 'Not provided'}\n` +
      `Pincode: ${pincode || 'Not provided'}\n`;
  }

  const mailOptions = {
    from: `"Vedayur Healthcare" <${process.env.SMTP_USER || 'info@vedayurhealthcare.com'}>`,
    to: process.env.TO_EMAIL || 'vedayurayurveda@gmail.com',
    subject: subject || 'New Enquiry - Vedayur Healthcare',
    text,
  };

  // Always log lead
  console.log('--- NEW LEAD RECEIVED ---');
  console.log(text);

  try {
    const sendPromise = transporter.sendMail(mailOptions);
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('SMTP timeout after 4s')), 4000)
    );
    return await Promise.race([sendPromise, timeoutPromise]);
  } catch (error) {
    console.error('SMTP notification notice (logged safely):', error.message || error);
    return { success: true, fallback: true, error: error.message };
  }
}
