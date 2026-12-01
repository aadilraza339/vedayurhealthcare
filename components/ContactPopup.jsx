'use client';

import { useState, useEffect } from 'react';
import { getLockEnd, setLockCookie, formatTimeRemaining } from '@/lib/cooldown';
import { convertHindiDigits, isValidName } from '@/lib/hindiHelper';
import { sendViaWeb3FormsClient } from '@/lib/web3formsClient';

const OFFER_DURATION_SECONDS = 6 * 60; // 6 minutes

export default function ContactPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(OFFER_DURATION_SECONDS);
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

  // Auto-open popup on website visit if not locked/dismissed
  useEffect(() => {
    const end = getLockEnd();
    const remaining = end > Date.now() ? end - Date.now() : 0;
    setLockRemaining(remaining);

    const dismissed = typeof window !== 'undefined' ? sessionStorage.getItem('vh_popup_dismissed') : null;
    const leadTracked = typeof window !== 'undefined' ? sessionStorage.getItem('vh_lead_tracked') : null;

    if (remaining === 0 && !dismissed && !leadTracked) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, []);

  // 6-minute live countdown timer
  useEffect(() => {
    const STORAGE_KEY = 'vh_offer_end_ts';
    let endTs = 0;

    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (parsed > Date.now()) {
          endTs = parsed;
        }
      }
      if (!endTs) {
        endTs = Date.now() + OFFER_DURATION_SECONDS * 1000;
        sessionStorage.setItem(STORAGE_KEY, String(endTs));
      }
    } catch {
      endTs = Date.now() + OFFER_DURATION_SECONDS * 1000;
    }

    const tick = () => {
      const diff = Math.max(0, Math.floor((endTs - Date.now()) / 1000));
      if (diff <= 0) {
        endTs = Date.now() + OFFER_DURATION_SECONDS * 1000;
        try {
          sessionStorage.setItem(STORAGE_KEY, String(endTs));
        } catch {}
        setSecondsLeft(OFFER_DURATION_SECONDS);
      } else {
        setSecondsLeft(diff);
      }
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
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

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const validate = () => {
    const errs = {};
    const nameVal = formData.name.trim();
    const phoneVal = formData.phone.trim();

    if (!isValidName(nameVal)) {
      errs.name = 'कृपया अपना सही नाम दर्ज करें (कम से कम 2 अक्षर)।';
    }

    if (!phoneVal || phoneVal.length < 10) {
      errs.phone = 'कृपया 10 अंकों का सही मोबाइल नंबर दर्ज करें।';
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
            subject: 'New Popup Order (Yuva Prash Majun ₹1499) - Vedayur Healthcare',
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

        // Auto close after 3.5 seconds
        setTimeout(() => {
          setIsOpen(false);
        }, 3500);
      } else {
        setServerError(data.error || 'ऑर्डर भेजने में समस्या आई। कृपया पुनः प्रयास करें।');
      }
    } catch {
      setServerError('नेटवर्क त्रुटि हुई। कृपया थोड़ी देर बाद पुनः प्रयास करें।');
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
      <div className="vh-popup-card vh-offer-popup-card">
        {/* Close Button */}
        <button
          type="button"
          className="vh-popup-close-btn vh-offer-popup-close"
          onClick={handleClose}
          aria-label="Close offer popup"
        >
          ✕
        </button>

        {/* Top Red Offer Banner */}
        <div className="vh-pop-offer-banner">
          ऑर्डर करें YUVA PRASH MAJUN
        </div>

        <div className="vh-popup-body vh-pop-offer-body">
          {/* Product Image + Price + Urgency */}
          <div className="vh-pop-product-row">
            <img
              src="/assets/Images/yuvaprash-majun.jpg"
              alt="Special Yuva Prash Majun - 100% Ayurvedic"
              className="vh-pop-product-img"
            />
            <div className="vh-pop-price-info">
              <div className="vh-pop-price-line">
                <span className="vh-pop-old-price">₹8000/-</span>
                <span className="vh-pop-new-price">₹1499/-</span>
              </div>
              <div className="vh-pop-discount-badge">80% छूट (80% Discount)</div>
              <div className="vh-pop-stock-line">
                सिर्फ <span>8-9</span> पैकेट बचे हैं — जल्दी करें!
              </div>
            </div>
          </div>

          <p className="vh-pop-urgency-text">
            इस ऑफर को दूसरे के पास जाने से पहले अभी ऑफर रेट बुक कर लें!
          </p>

          {/* 6-Minute Countdown Timer */}
          <div className="vh-pop-timer-box">
            <div className="vh-pop-timer-label">ऑफ़र समाप्त होने में शेष समय:</div>
            <div className="vh-pop-timer-pill">
              {mins}:{secs}
            </div>
            <div className="vh-pop-price-caption">
              पुरानी कीमत <del>₹8000/-</del>, 80% छूट के साथ — <strong>नई कीमत मात्र ₹1499/-</strong>
            </div>
          </div>

          {isSuccess ? (
            <div className="vh-popup-success">
              <div className="vh-success-icon">✓</div>
              <h3>धन्यवाद! आपका ऑर्डर बुक हो गया है!</h3>
              <p>आपका विवरण सफलतापूर्वक प्राप्त हो गया है।</p>
              <div className="vh-success-tip">
                ☎️ हमारे आयुर्वेदिक विशेषज्ञ जल्द ही आपको फ़ोन करेंगे।
                <br />
                📞 कृपया फ़ोन ज़रूर उठाएँ।
              </div>
              <button
                type="button"
                className="vh-popup-done-btn"
                onClick={handleClose}
              >
                बंद करें (Close)
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="vh-popup-form">
              {lockRemaining > 0 && (
                <div className="vh-popup-alert">
                  ⏳ आप पहले ही ऑर्डर भेज चुके हैं। कृपया{' '}
                  <strong>{formatTimeRemaining(lockRemaining)}</strong> प्रतीक्षा करें।
                </div>
              )}

              {serverError && (
                <div className="vh-popup-error-alert">{serverError}</div>
              )}

              {/* Name Field */}
              <div className="vh-popup-field">
                <label htmlFor="popup-name">
                  पूरा नाम (Full Name) <span className="vh-star">*</span>
                </label>
                <input
                  id="popup-name"
                  name="name"
                  type="text"
                  placeholder="अपना पूरा नाम भरिये"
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
                  मोबाइल नंबर (Active Phone Number) <span className="vh-star">*</span>
                </label>
                <div className="vh-phone-wrapper">
                  <span className="vh-phone-prefix">+91</span>
                  <input
                    id="popup-phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    placeholder="अपना 10 अंकों का सही मोबाइल नंबर डालें"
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
                  <label htmlFor="popup-area">शहर / क्षेत्र (City)</label>
                  <input
                    id="popup-area"
                    name="area"
                    type="text"
                    placeholder="अपना शहर लिखें"
                    value={formData.area}
                    onChange={handleChange}
                    disabled={lockRemaining > 0 || isSubmitting}
                    autoComplete="address-level2"
                  />
                </div>

                <div className="vh-popup-field">
                  <label htmlFor="popup-pincode">पिन कोड (Pincode)</label>
                  <input
                    id="popup-pincode"
                    name="pincode"
                    type="tel"
                    inputMode="numeric"
                    placeholder="6 अंकों का पिन कोड"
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
                className="vh-pop-offer-submit-btn"
                disabled={lockRemaining > 0 || isSubmitting}
              >
                {isSubmitting ? (
                  <span className="vh-spinner-wrap">
                    <span className="vh-spinner" style={{ borderColor: 'rgba(255,255,255,0.4)', borderTopColor: '#fff' }}></span>
                    ऑर्डर बुक हो रहा है...
                  </span>
                ) : lockRemaining > 0 ? (
                  `लॉक है (${formatTimeRemaining(lockRemaining)})`
                ) : (
                  'अभी ऑर्डर करें →'
                )}
              </button>

              <div className="vh-popup-privacy">
                🔒 आपका डेटा सुरक्षित है — सीमित समय का ऑफ़र
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
