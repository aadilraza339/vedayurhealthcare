'use client';

import { useState, useEffect } from 'react';
import { getLockEnd, setLockCookie, formatTimeRemaining } from '@/lib/cooldown';
import { convertHindiDigits, isValidName } from '@/lib/hindiHelper';
import { sendViaWeb3FormsClient } from '@/lib/web3formsClient';

export default function ContactPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    area: '',
    pincode: '',
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [lockRemaining, setLockRemaining] = useState(0);

  useEffect(() => {
    // Check if cooldown is active
    const end = getLockEnd();
    const remaining = end > Date.now() ? end - Date.now() : 0;
    setLockRemaining(remaining);

    // If already locked or previously dismissed in this session, do not auto-open
    const dismissed = typeof window !== 'undefined' ? sessionStorage.getItem('vh_popup_dismissed') : null;
    const leadTracked = typeof window !== 'undefined' ? sessionStorage.getItem('vh_lead_tracked') : null;

    if (remaining === 0 && !dismissed && !leadTracked) {
      // Auto open popup smoothly after 600ms on website open
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, []);

  // Cooldown countdown interval
  useEffect(() => {
    if (lockRemaining <= 0) return;
    const interval = setInterval(() => {
      const end = getLockEnd();
      const remaining = end > Date.now() ? end - Date.now() : 0;
      setLockRemaining(remaining);
      if (remaining <= 0) clearInterval(interval);
    }, 1000);
    return () => clearInterval(interval);
  }, [lockRemaining]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleClose = () => {
    setIsOpen(false);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('vh_popup_dismissed', '1');
    }
  };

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
            subject: 'New Popup Consultation Lead - Vedayur Healthcare',
            name: formData.name,
            phone: formData.phone,
            area: formData.area,
            pincode: formData.pincode,
          });
        }

        // Meta Pixel Lead tracking (strictly 1 Lead event)
        if (typeof window !== 'undefined') {
          if (typeof window.fbqTrackLead === 'function') {
            window.fbqTrackLead();
          } else if (typeof window.fbq === 'function') {
            window.fbq('track', 'Lead');
          }
          sessionStorage.setItem('vh_popup_dismissed', '1');
        }

        setLockCookie();
        setLockRemaining(864000 * 1000);
        setIsSuccess(true);

        // Auto close after 3 seconds
        setTimeout(() => {
          setIsOpen(false);
        }, 3000);
      } else {
        setServerError(data.error || 'Failed to submit. Please try again.');
      }
    } catch (err) {
      setServerError('An unexpected network error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="vh-popup-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="vh-popup-card">
        {/* Close Button */}
        <button
          type="button"
          className="vh-popup-close-btn"
          onClick={handleClose}
          aria-label="Close form"
        >
          ✕
        </button>

        {/* Modal Header */}
        <div className="vh-popup-header">
          <div className="vh-popup-badge">🌿 100% Ayurvedic Care</div>
          <h2 className="vh-popup-title">
            Book Free Consultation
            <span>निःशुल्क परामर्श प्राप्त करें</span>
          </h2>
          <p className="vh-popup-subtitle">
            Fill the form below and our Ayurvedic specialists will contact you for personalized advice.
          </p>
        </div>

        {/* Content Body */}
        <div className="vh-popup-body">
          {isSuccess ? (
            <div className="vh-popup-success">
              <div className="vh-success-icon">✓</div>
              <h3>Thank You! धन्यवाद!</h3>
              <p>Your details have been received successfully.</p>
              <div className="vh-success-tip">
                ☎️ Our specialist will call you shortly. Please attend the call.
                <br />
                📞 हमारे विशेषज्ञ जल्द ही आपको फ़ोन करेंगे। कृपया फ़ोन ज़रूर उठाएँ।
              </div>
              <button
                type="button"
                className="vh-popup-done-btn"
                onClick={handleClose}
              >
                Close Window
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="vh-popup-form">
              {lockRemaining > 0 && (
                <div className="vh-popup-alert">
                  ⏳ You have already submitted an enquiry. Please wait{' '}
                  <strong>{formatTimeRemaining(lockRemaining)}</strong> before submitting again.
                </div>
              )}

              {serverError && (
                <div className="vh-popup-error-alert">{serverError}</div>
              )}

              {/* Name Field */}
              <div className="vh-popup-field">
                <label htmlFor="popup-name">
                  Full Name / नाम <span className="vh-star">*</span>
                </label>
                <input
                  id="popup-name"
                  name="name"
                  type="text"
                  placeholder="e.g. Rahul Sharma"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={lockRemaining > 0 || isSubmitting}
                  className={errors.name ? 'vh-input-error' : ''}
                  autoComplete="name"
                  autoFocus
                />
                {errors.name && <span className="vh-error-msg">{errors.name}</span>}
              </div>

              {/* Phone Field */}
              <div className="vh-popup-field">
                <label htmlFor="popup-phone">
                  Phone Number / फ़ोन नंबर <span className="vh-star">*</span>
                </label>
                <div className="vh-phone-wrapper">
                  <span className="vh-phone-prefix">+91</span>
                  <input
                    id="popup-phone"
                    name="phone"
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={lockRemaining > 0 || isSubmitting}
                    className={errors.phone ? 'vh-input-error' : ''}
                    autoComplete="tel"
                  />
                </div>
                {errors.phone && <span className="vh-error-msg">{errors.phone}</span>}
              </div>

              {/* City & Pincode 2-Column Grid */}
              <div className="vh-popup-row">
                <div className="vh-popup-field">
                  <label htmlFor="popup-area">City / Area / शहर</label>
                  <input
                    id="popup-area"
                    name="area"
                    type="text"
                    placeholder="e.g. New Delhi"
                    value={formData.area}
                    onChange={handleChange}
                    disabled={lockRemaining > 0 || isSubmitting}
                    autoComplete="address-level2"
                  />
                </div>

                <div className="vh-popup-field">
                  <label htmlFor="popup-pincode">Pincode / पिन कोड</label>
                  <input
                    id="popup-pincode"
                    name="pincode"
                    type="text"
                    placeholder="6 digits"
                    value={formData.pincode}
                    onChange={handleChange}
                    disabled={lockRemaining > 0 || isSubmitting}
                    autoComplete="postal-code"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="vh-popup-submit-btn"
                disabled={lockRemaining > 0 || isSubmitting}
              >
                {isSubmitting ? (
                  <span className="vh-spinner-wrap">
                    <span className="vh-spinner"></span>
                    Submitting / कृपया प्रतीक्षा करें...
                  </span>
                ) : lockRemaining > 0 ? (
                  `Locked (${formatTimeRemaining(lockRemaining)})`
                ) : (
                  'Get Free Consultation / अभी परामर्श लें →'
                )}
              </button>

              <div className="vh-popup-privacy">
                🔒 100% Confidential & Free Consultation | No Spam
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
