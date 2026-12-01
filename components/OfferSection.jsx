'use client';

import { useState, useEffect } from 'react';
import { getLockEnd, setLockCookie, formatTimeRemaining } from '@/lib/cooldown';
import { convertHindiDigits, isValidName } from '@/lib/hindiHelper';
import { sendViaWeb3FormsClient } from '@/lib/web3formsClient';

const OFFER_DURATION_SECONDS = 6 * 60; // 6 minutes

export default function OfferSection() {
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

  // 6-minute live countdown timer (persisted per session)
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
        // Restart 6-minute window seamlessly if timer finishes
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

  // Cooldown lock check
  useEffect(() => {
    const checkLock = () => {
      const end = getLockEnd();
      setLockRemaining(end > Date.now() ? end - Date.now() : 0);
    };
    checkLock();
    const interval = setInterval(checkLock, 1000);
    return () => clearInterval(interval);
  }, []);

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
      cleanVal = convertHindiDigits(value).replace(/\D/g, '').slice(0, 14);
    } else if (name === 'pincode') {
      cleanVal = convertHindiDigits(value).replace(/\D/g, '').slice(0, 6);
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
            subject: 'New Order (Yuva Prash Majun ₹1499 Offer) - Vedayur Healthcare',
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
        }

        setLockCookie();
        setLockRemaining(864000 * 1000);
        setFormData({ name: '', phone: '', area: '', pincode: '' });
        setIsSuccess(true);
      } else {
        setServerError(data.error || 'ऑर्डर भेजने में समस्या आई। कृपया पुनः प्रयास करें।');
      }
    } catch {
      setServerError('नेटवर्क त्रुटि हुई। कृपया थोड़ी देर बाद पुनः प्रयास करें।');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="vh-offer-section" id="enquiry">
      <div className="vh-offer-container">
        {/* Top Red Banner */}
        <a href="#offerOrderForm" className="vh-offer-top-banner">
          ऑर्डर करें YUVA PRASH MAJUN
        </a>

        {/* Product Showcase */}
        <div className="vh-offer-product-wrap">
          <img
            src="/assets/Images/yuvaprash-majun.jpg"
            alt="Special Yuva Prash Majun - 100% Ayurvedic"
            className="vh-offer-product-img"
          />
          <div className="vh-offer-trust-badges">
            <span>🌿 100% आयुर्वेदिक</span>
            <span>✅ लैब टेस्टेड</span>
            <span>🚚 फ्री होम डिलीवरी</span>
          </div>
        </div>

        {/* Price Section */}
        <div className="vh-offer-price-block">
          <div className="vh-offer-prices">
            <span className="vh-old-price">₹8000/-</span>
            <span className="vh-new-price">₹1499/-</span>
          </div>
          <div className="vh-discount-tag">80% छूट (80% Discount)</div>
          <p className="vh-urgency-line">
            इस ऑफर को दूसरे के पास जाने से पहले अभी ऑफर रेट बुक कर लें!
          </p>
        </div>

        {/* Countdown Strip */}
        <div className="vh-countdown-strip">
          <div className="vh-countdown-label">आपकी छूट समाप्त होने में शेष समय:</div>
          <div className="vh-countdown-digits">
            {mins} : {secs}
          </div>
        </div>

        {/* Limited Stock Line */}
        <div className="vh-stock-alert">
          सिर्फ <span className="vh-stock-num">8-9</span> पैकेट बचे हैं — जल्दी करें!
        </div>

        {/* Highlighted Red-Bordered Offer Order Card */}
        <div className="vh-offer-card" id="offerOrderForm">
          <div className="vh-card-timer-heading">ऑफ़र समाप्त होने में शेष समय:</div>
          <div className="vh-card-timer-pill">
            {mins}:{secs}
          </div>

          <div className="vh-card-price-summary">
            <p className="vh-card-old-text">
              पुरानी कीमत <del>₹8000/-</del>, 80% छूट के साथ
            </p>
            <p className="vh-card-new-text">नई कीमत मात्र ₹1499/- रुपये</p>
            <p className="vh-card-stock-text">
              सिर्फ <span>8-9</span> पैकेट बचे हैं — जल्दी करें!
            </p>
          </div>

          {isSuccess ? (
            <div className="vh-offer-success-box">
              <div className="vh-offer-success-icon">✓</div>
              <h3>धन्यवाद! आपका ऑर्डर बुक हो गया है!</h3>
              <p>
                ☎️ हमारे आयुर्वेदिक विशेषज्ञ जल्द ही आपको फ़ोन करेंगे।
                <br />
                📞 कृपया फ़ोन ज़रूर उठाएँ।
              </p>
            </div>
          ) : (
            <form className="vh-offer-form" onSubmit={handleSubmit} noValidate>
              {lockRemaining > 0 && (
                <div className="vh-offer-lock-msg">
                  ⏳ आप पहले ही ऑर्डर/अनुरोध भेज चुके हैं। कृपया{' '}
                  <strong>{formatTimeRemaining(lockRemaining)}</strong> प्रतीक्षा करें।
                </div>
              )}

              {serverError && (
                <div className="vh-offer-server-err" role="alert">
                  {serverError}
                </div>
              )}

              <div className="vh-offer-field">
                <label htmlFor="offerName">
                  पूरा नाम (Full Name) <span className="vh-req">*</span>
                </label>
                <input
                  id="offerName"
                  name="name"
                  type="text"
                  placeholder="अपना पूरा नाम भरिये"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={lockRemaining > 0 || isSubmitting}
                  className={errors.name ? 'vh-err-border' : ''}
                  autoComplete="name"
                />
                {errors.name && <small className="vh-offer-err-txt">{errors.name}</small>}
              </div>

              <div className="vh-offer-field">
                <label htmlFor="offerPhone">
                  मोबाइल नंबर (Active Phone Number) <span className="vh-req">*</span>
                </label>
                <div className={`vh-offer-phone-wrap ${errors.phone ? 'vh-err-border' : ''}`}>
                  <span className="vh-offer-prefix">+91</span>
                  <input
                    id="offerPhone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    placeholder="अपना 10 अंकों का सही मोबाइल नंबर डालें"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={lockRemaining > 0 || isSubmitting}
                    autoComplete="tel"
                  />
                </div>
                {errors.phone && <small className="vh-offer-err-txt">{errors.phone}</small>}
              </div>

              <div className="vh-offer-grid-2">
                <div className="vh-offer-field">
                  <label htmlFor="offerArea">शहर / क्षेत्र (City / Area)</label>
                  <input
                    id="offerArea"
                    name="area"
                    type="text"
                    placeholder="अपना शहर लिखें"
                    value={formData.area}
                    onChange={handleChange}
                    disabled={lockRemaining > 0 || isSubmitting}
                    autoComplete="address-level2"
                  />
                </div>

                <div className="vh-offer-field">
                  <label htmlFor="offerPincode">पिन कोड (Pincode)</label>
                  <input
                    id="offerPincode"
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

              <button
                type="submit"
                className="vh-offer-submit-btn"
                disabled={lockRemaining > 0 || isSubmitting}
              >
                {isSubmitting
                  ? 'ऑर्डर बुक हो रहा है...'
                  : lockRemaining > 0
                  ? `लॉक है (${formatTimeRemaining(lockRemaining)})`
                  : 'अभी ऑर्डर करें'}
              </button>

              <div className="vh-offer-footer-note">
                🔒 आपका डेटा सुरक्षित है — सीमित समय का ऑफ़र
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
