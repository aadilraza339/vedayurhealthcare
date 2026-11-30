<!DOCTYPE html>

<html lang="en">

<head>
    <meta charset="utf-8" />
    <meta content="width=device-width,initial-scale=1" name="viewport" />

    <!-- Meta Pixel Code -->
    <script>
        ! function(f, b, e, v, n, t, s) {
            if (f.fbq) return;
            n = f.fbq = function() {
                n.callMethod ?
                    n.callMethod.apply(n, arguments) : n.queue.push(arguments)
            };
            if (!f._fbq) f._fbq = n;
            n.push = n;
            n.loaded = !0;
            n.version = '2.0';
            n.queue = [];
            t = b.createElement(e);
            t.async = !0;
            t.src = v;
            s = b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t, s)
        }(window, document, 'script',
            'https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', '2616033085581962');

        // PageView: Track only on website open; prevent duplicate on page refresh / reload in same session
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

        // Lead Event: Triggered strictly on successful form submission (not on page load)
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
    </script>
    <noscript><img height="1" width="1" style="display:none"
            src="https://www.facebook.com/tr?id=2616033085581962&ev=PageView&noscript=1" /></noscript>
    <!-- End Meta Pixel Code -->


    <title>Vedayur Healthcare — Ayurvedic Wellness</title>
    <link rel="icon" type="image/png" href="assets/Images/logo-removebg-preview.png">

    <link rel="stylesheet" href="style.css">

</head>

<body>
    <!-- header  -->
    <header class="vhdr-main-wrapper">
        <a class="vhdr-brand-link" href="#home">
            <img alt="Vedayur Healthcare — Sole Source of Hope" class="vhdr-brand-img"
                src="assets/Images/879ba129-e567-4940-92be-0639d165bed9 (1).png" />
        </a>

        <!-- Unique Hamburger Button -->
        <button class="vhdr-toggle-btn" id="vhdrMenuBtn" aria-label="Toggle navigation menu">
            <span class="vhdr-bar"></span>
            <span class="vhdr-bar"></span>
            <span class="vhdr-bar"></span>
        </button>

        <!-- Navigation Menu -->
        <nav class="vhdr-nav-list" id="vhdrNavMenu">
            <a class="vhdr-nav-item vhdr-item-active" href="#home">Home</a>
            <a class="vhdr-nav-item" href="#about">About Us</a>
            <a class="vhdr-nav-item" href="#treatments">Our Products</a>
            <a class="vhdr-nav-item" href="#treatments">Treatments</a>
            <a class="vhdr-nav-item" href="#faq">FAQs</a>
            <a class="vhdr-nav-item" href="#contact">Contact</a>
        </nav>
    </header>