import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FloatingCall from '@/components/FloatingCall';
import ContactPopup from '@/components/ContactPopup';

export const metadata = {
  title: 'Vedayur Healthcare — Ayurvedic Wellness',
  description: 'Vedayur Healthcare brings you the ancient wisdom of Ayurveda with modern care.',
  icons: {
    icon: '/assets/Images/logo-removebg-preview.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta content="width=device-width,initial-scale=1" name="viewport" />

        {/* Meta Pixel Code */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
              n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
              (window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '2616033085581962');

              // PageView: Track only on website open; prevent duplicate on page refresh
              (function() {
                  var isReload = false;
                  try {
                      var perfNav = window.performance && window.performance.getEntriesByType && window.performance.getEntriesByType('navigation');
                      if (perfNav && perfNav.length > 0) {
                          isReload = (perfNav[0].type === 'reload');
                      } else if (window.performance && window.performance.navigation) {
                          isReload = (window.performance.navigation.type === 1);
                      }
                  } catch (e) {}

                  var pageViewTracked = false;
                  try {
                      pageViewTracked = (sessionStorage.getItem('fb_pageview_tracked') === '1');
                  } catch (e) {}

                  if (!isReload && !pageViewTracked) {
                      fbq('track', 'PageView');
                      try {
                          sessionStorage.setItem('fb_pageview_tracked', '1');
                      } catch (e) {}
                  }
              })();

              // Lead Event: Triggered strictly on successful form submission
              function fbqTrackLead() {
                  try {
                      if (!sessionStorage.getItem('vh_lead_tracked')) {
                          sessionStorage.setItem('vh_lead_tracked', '1');
                          if (typeof fbq === 'function') {
                              fbq('track', 'Lead');
                          }
                      }
                  } catch (e) {
                      if (typeof fbq === 'function') {
                          fbq('track', 'Lead');
                      }
                  }
              }
              window.fbqTrackLead = fbqTrackLead;
            `,
          }}
        />
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src="https://www.facebook.com/tr?id=2616033085581962&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
      </head>
      <body>
        <Header />
        <main id="home">{children}</main>
        <Footer />
        <FloatingCall />
        <ContactPopup />
      </body>
    </html>
  );
}
