VEYRA KEYBOARD WEBSITE — README
==============================

WHAT THIS IS
------------
Premium 3D animated selling website for Veyra Keyboard (HK Developer).
10 separate pages: Home, Features, Video, Themes, Order, Contact,
Privacy Policy, Refund Policy, Terms & Conditions, Thank You.
Real-time 3D smartphone hero (Three.js), GSAP scroll animations,
dark + light mode, 17 accent colours, interactive keyboard demo,
120 theme gallery, launching deal Rs299 (regular Rs700) with a fixed
countdown ending 28 January 2027.

HOW IT IS HOSTED
----------------
GitHub repository: hassankiyani778-source/veyra-keyboard-website
Netlify project:   veyra-keyboard  (https://veyra-keyboard.netlify.app/)
Netlify is connected to the GitHub repository, so every change pushed
to GitHub automatically goes live on Netlify. No manual upload needed.

IMPORTANT — ONE-TIME SETUP IN NETLIFY (ORDERS BY EMAIL)
-------------------------------------------------------
The Order and Contact forms use Netlify Forms. Submissions are saved
in the Netlify dashboard automatically. To also receive every order
and message by EMAIL, Hassan must do this once:

1. Open app.netlify.com and select the "veyra-keyboard" project.
2. Go to: Forms (left menu).
3. You will see two forms: "order" and "contact".
4. Click "Form notifications" (or Site configuration > Forms >
   Form submission notifications).
5. Add notification > Email notification.
6. Enter email: hassankiyani778@gmail.com
7. Save. Do this for both forms if asked separately.

After that, every order (with payment screenshot) and every contact
message arrives in the Gmail inbox, and a copy stays saved under
Netlify > Forms. Without this step, orders still save in Netlify,
but no email is sent. No password or API key is needed for this.

HOW AN ORDER WORKS
------------------
1. Customer pays Rs299 to EasyPaisa +92 313 5781861 (Ali Kiyani).
2. Customer submits the order form with name, WhatsApp number, email,
   transaction ID and payment screenshot.
3. The order is saved in Netlify Forms and emailed to Hassan
   (after the one-time setup above). The customer sees the Thank You
   page with a unique order reference (e.g. VK-XXXXXX-XXXX).
4. Hassan verifies the payment and sends the APK by email/WhatsApp.

BUSINESS DETAILS IN THE SITE (do not change without Hassan)
-----------------------------------------------------------
Price: Rs299 launching sale, Rs700 regular, deal ends 28 Jan 2027.
EasyPaisa: +92 313 5781861, account name Ali Kiyani.
WhatsApp: +92 370 0370480.
Email: hassankiyani778@gmail.com.

FILES
-----
index.html / features.html / video.html / themes.html / order.html /
contact.html / privacy-policy.html / refund-policy.html / terms.html /
thank-you.html  — the 10 pages
assets/style.css        — design system (dark/light, 17 accents)
assets/app.js           — countdown, demo keyboard, themes, forms
assets/three-hero.js    — Three.js 3D smartphone hero
assets/*.webp / *.jpg   — real app screenshots and logo
assets/veyra-keyboard-video.mp4 — English promo video
sitemap.xml / robots.txt / netlify.toml — SEO + hosting config
