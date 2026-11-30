import { NextResponse } from 'next/server';
import { sendNotificationEmail } from '@/lib/mailer';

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

    if (!name || name.trim().length < 2) {
      return NextResponse.json({ error: 'Please enter a valid name.' }, { status: 400 });
    }

    const cleanPhone = (phone || '').replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      return NextResponse.json({ error: 'Please enter a valid 10-digit mobile number.' }, { status: 400 });
    }

    await sendNotificationEmail({
      name: name.trim(),
      phone: cleanPhone,
      area: (area || '').trim(),
      pincode: (pincode || '').trim(),
      subject: 'New Contact Request - Vedayur Healthcare',
      isContact: true,
    });

    const response = NextResponse.json({ success: true });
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
