import { NextResponse } from 'next/server';
import { sendNotificationEmail } from '@/lib/mailer';
import { convertHindiDigits, isValidName } from '@/lib/hindiHelper';

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, phone, area, pincode } = body;

    // Cooldown check from cookies
    const cookieHeader = request.headers.get('cookie') || '';
    const match = cookieHeader.match(/(?:^|; )vh_form_lock=([^;]*)/);
    if (match && parseInt(match[1], 10) > Date.now()) {
      return NextResponse.json(
        { error: 'You have already submitted a form. Please wait before sending another request.' },
        { status: 429 }
      );
    }

    if (!isValidName(name)) {
      return NextResponse.json({ error: 'Please enter a valid name (minimum 2 characters).' }, { status: 400 });
    }

    const cleanPhone = convertHindiDigits(phone || '').replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      return NextResponse.json({ error: 'Please enter a valid 10-digit mobile number.' }, { status: 400 });
    }

    const cleanPincode = convertHindiDigits(pincode || '').replace(/\D/g, '');
    const web3formsKey = process.env.WEB3FORMS_ACCESS_KEY || '';
    const hasServerApi = Boolean(process.env.BREVO_API_KEY || process.env.RESEND_API_KEY);

    if (hasServerApi || !web3formsKey) {
      // Trigger server-side email delivery (Brevo / Resend / local SMTP)
      sendNotificationEmail({
        name: (name || '').trim(),
        phone: cleanPhone,
        area: (area || '').trim(),
        pincode: cleanPincode,
        subject: 'New Contact Request - Vedayur Healthcare',
        isContact: true,
      }).catch((err) => {
        console.error('Background sendNotificationEmail error:', err);
      });
    } else {
      console.log('--- NEW CONTACT LEAD RECEIVED (Web3Forms Client Delivery) ---');
      console.log(`Name: ${(name || '').trim()}, Phone: ${cleanPhone}, Area: ${(area || '').trim()}, Pincode: ${cleanPincode}`);
    }

    const response = NextResponse.json({
      success: true,
      web3formsKey: hasServerApi ? '' : web3formsKey,
    });
    const exp = Date.now() + 864000 * 1000;
    response.cookies.set('vh_form_lock', String(exp), {
      maxAge: 864000,
      path: '/',
      sameSite: 'lax',
    });

    return response;
  } catch (error) {
    console.error('Contact API error:', error);
    return NextResponse.json(
      { error: 'Email could not be sent. Please try again later.' },
      { status: 500 }
    );
  }
}
