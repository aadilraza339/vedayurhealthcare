'use client';

import { useState, useEffect } from 'react';
import { getLockEnd, setLockCookie, formatTimeRemaining } from '@/lib/cooldown';
import { convertHindiDigits, isValidName } from '@/lib/hindiHelper';
import { sendViaWeb3FormsClient } from '@/lib/web3formsClient';

export default function EnquiryForm() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    area: '',
    pincode: '',
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lockRemaining, setLockRemaining] = useState(0);

  useEffect(() => {
    const checkLock = () => {
      const end = getLockEnd();
      setLockRemaining(end > Date.now() ? end - Date.now() : 0);
    };
    checkLock();
    const interval = setInterval(checkLock, 1000);
    return () => clearInterval(interval);
  }, []);

  const validate = () => {
    const errs = {};
    const nameVal = formData.name.trim();
    const phoneVal = formData.phone.trim();

    if (!isValidName(nameVal)) {
      errs.name = 'Please enter a valid name (minimum 2 characters). / कृपया मान्य नाम दर्ज करें।';
    }

    if (!phoneVal || phoneVal.length < 10) {
      errs.phone = 'Please enter a valid 10-digit phone number. / कृपया 10 अंकों का मोबाइल नंबर दर्ज करें।';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let cleanVal = value;
    if (name === 'phone') {
      const converted = convertHindiDigits(value);
      cleanVal = converted.replace(/\D/g, '').slice(0, 14);
    } else if (name === 'pincode') {
      const converted = convertHindiDigits(value);
      cleanVal = converted.replace(/\D/g, '').slice(0, 6);
    }
    setFormData((prev) => ({ ...prev, [name]: cleanVal }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (lockRemaining > 0 || isSubmitting) return;

    if (!validate()) return;

    setIsSubmitting(true);
    setServerError('');

    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        if (data.web3formsKey) {
          await sendViaWeb3FormsClient({
            accessKey: data.web3formsKey,
            subject: 'New Enquiry - Vedayur Healthcare',
            name: formData.name,
            phone: formData.phone,
            area: formData.area,
            pincode: formData.pincode,
          });
        }

        // Track Lead
        if (typeof window !== 'undefined') {
          if (typeof window.fbqTrackLead === 'function') {
            window.fbqTrackLead();
          } else if (typeof window.fbq === 'function') {
            window.fbq('track', 'Lead');
          }
        }

        setLockCookie();
        setLockRemaining(864000 * 1000);
        setFormData({ name: '', phone: '', area: '', pincode: '' });

        alert(
          "✅ Thank you! Your details have been sent.\n\n" +
          "☎️ Our specialist will call you shortly.\n" +
          "🗣️ Please attend the call.\n\n" +
          "धन्यवाद! हमारे विशेषज्ञ जल्द ही आपको फ़ोन करेंगे।\n" +
          "📞 कृपया फ़ोन ज़रूर उठाएँ।"
        );
      } else {
        setServerError(data.error || 'Email could not be sent. Please try again later.');
      }
    } catch (err) {
      setServerError('An unexpected error occurred. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="enquiry-highlight" id="enquiry">
      <div className="enquiry-inner">
        <div className="enquiry-copy">
          <span className="enquiry-kicker">QUICK ENQUIRY</span>
          <h2>Get in Touch With Vedayur Healthcare</h2>
          <p>Share your details and our team will contact you for product information and guidance.</p>
        </div>

        {serverError && (
          <div className="enquiry-server-errors-x91" role="alert">
            <p>{serverError}</p>
          </div>
        )}

        <form className="enquiry-form" id="enquiryForm" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="enqName">
              Name <span className="required-star">*</span>
            </label>
            <input
              type="text"
              id="enqName"
              name="name"
              placeholder="Your Name"
              autoComplete="name"
              maxLength={80}
              required
              value={formData.name}
              onChange={handleChange}
              className={errors.name ? 'input-error' : ''}
            />
            {errors.name && <small className="error-message" id="nameError">{errors.name}</small>}
          </div>

          <div className="field">
            <label htmlFor="enqPhone">
              Phone Number <span className="required-star">*</span>
            </label>
            <input
              type="tel"
              id="enqPhone"
              name="phone"
              placeholder="10-digit Phone Number"
              autoComplete="tel"
              inputMode="numeric"
              maxLength={16}
              required
              value={formData.phone}
              onChange={handleChange}
              className={errors.phone ? 'input-error' : ''}
            />
            {errors.phone && <small className="error-message" id="phoneError">{errors.phone}</small>}
          </div>

          <div className="field">
            <label htmlFor="enqArea">
              Area <span style={{ fontWeight: 400, opacity: 0.7, fontSize: '0.85em' }}>(Optional)</span>
            </label>
            <input
              type="text"
              id="enqArea"
              name="area"
              placeholder="Your Area / City"
              autoComplete="address-level2"
              maxLength={100}
              value={formData.area}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="enqPincode">
              Pincode <span style={{ fontWeight: 400, opacity: 0.7, fontSize: '0.85em' }}>(Optional)</span>
            </label>
            <input
              type="text"
              id="enqPincode"
              name="pincode"
              placeholder="6-digit Pincode"
              autoComplete="postal-code"
              inputMode="numeric"
              maxLength={6}
              value={formData.pincode}
              onChange={handleChange}
            />
          </div>

          {lockRemaining > 0 && (
            <div
              style={{
                margin: '10px 0',
                padding: '10px 12px',
                borderRadius: '8px',
                background: '#fef3c7',
                color: '#92400e',
                fontSize: '14px',
                fontWeight: 500,
                lineHeight: 1.5,
              }}
            >
              Your details were already submitted. You can send another request in{' '}
              {formatTimeRemaining(lockRemaining)}.
            </div>
          )}

          <button
            className="submit"
            id="enquirySubmit"
            type="submit"
            disabled={lockRemaining > 0 || isSubmitting}
            style={{
              opacity: lockRemaining > 0 || isSubmitting ? 0.6 : 1,
              cursor: lockRemaining > 0 || isSubmitting ? 'not-allowed' : 'pointer',
            }}
          >
            {isSubmitting ? 'Submitting...' : '➤ Submit Enquiry'}
          </button>

          <div className="safe">🔒 Your information is safe with us.</div>
        </form>
      </div>
    </section>
  );
}
