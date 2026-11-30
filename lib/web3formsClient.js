export async function sendViaWeb3FormsClient({ accessKey, subject, name, phone, area, pincode }) {
  if (!accessKey) return false;
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: accessKey,
        subject: subject || 'New Enquiry - Vedayur Healthcare',
        from_name: 'Vedayur Healthcare',
        name,
        phone: `+91 ${phone}`,
        area: area || 'Not provided',
        pincode: pincode || 'Not provided',
      }),
    });
    const result = await res.json();
    return Boolean(res.ok && result.success);
  } catch (err) {
    console.error('Web3Forms client submit error:', err);
    return false;
  }
}
