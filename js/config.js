/**
 * CHAI SUTTA BAR – KEONJHAR, ODISHA
 * Centralized Asset & Business Configuration
 *
 * Replace any video URL, image path, or business detail below without touching
 * application logic or HTML markup.
 */

window.CSB_CONFIG = {
  /* ========================================================================
     1. VIDEO ASSETS (Three Separate Cloudinary Videos)
     ======================================================================== */
  // A. Desktop Cinematic Scroll Video (16:9, screens > 768px)
  DESKTOP_VIDEO_URL:
    "https://res.cloudinary.com/ew4jkfow/video/upload/v1797433267/Cafe_interior_walkthrough_video_25959028_1080p.mp4",

  // B. Mobile Cinematic Scroll Video (9:16, screens <= 768px)
  MOBILE_VIDEO_URL:
    "https://res.cloudinary.com/ew4jkfow/video/upload/v1797433332/1216.mp4",

  // C. Preloader & Navbar Logo Video (Separate Cloudinary video)
  PRELOADER_VIDEO_URL:
    "https://res.cloudinary.com/ew4jkfow/video/upload/v1797563977/Recording_2026-12-17_162502.mp4",
  NAVBAR_LOGO_VIDEO_URL:
    "https://res.cloudinary.com/ew4jkfow/video/upload/v1797563977/Recording_2026-12-17_162502.mp4",

  // Poster & Fallback Visuals
  PRELOADER_FALLBACK_IMAGE_URL:
    "https://plus.unsplash.com/premium_photo-1674406481284-43eba097a291?auto=format&fit=crop&w=1200&q=80",
  VIDEO_POSTER_DESKTOP_URL:
    "https://images.unsplash.com/photo-1768345758398-24da9724e090?auto=format&fit=crop&w=1400&q=80",
  VIDEO_POSTER_MOBILE_URL:
    "https://plus.unsplash.com/premium_photo-1674406481284-43eba097a291?auto=format&fit=crop&w=1200&q=80",

  /* ========================================================================
     2. BRAND & PHOTOGRAPHY ASSETS (Online Verified Photography)
     ======================================================================== */
  CAFE_LOGO_URL: "./assets/images/logo.svg",
  EXTERIOR_IMAGE_URL:
    "https://images.unsplash.com/photo-1768345758398-24da9724e090?auto=format&fit=crop&w=1400&q=80",
  INTERIOR_IMAGE_URL:
    "https://images.unsplash.com/photo-1556742393-d75f468bfcb0?auto=format&fit=crop&w=1400&q=80",
  MENU_COUNTER_IMAGE_URL:
    "https://images.unsplash.com/photo-1757010055723-fccb3bb5c4ce?auto=format&fit=crop&w=1400&q=80",
  CHAI_WALL_IMAGE_URL:
    "https://images.unsplash.com/photo-1785482460310-6d4a6dee5a13?auto=format&fit=crop&w=1200&q=80",
  SEATING_IMAGE_URL:
    "https://images.unsplash.com/photo-1752756992329-961db6366376?auto=format&fit=crop&w=1400&q=80",
  FOOD_SPREAD_IMAGE_URL:
    "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1200&q=80",

  PRODUCT_IMAGES: {
    chai: "https://images.unsplash.com/photo-1761483281417-778013dc0177?auto=format&fit=crop&w=1200&q=80",
    hotCoffee:
      "https://plus.unsplash.com/premium_photo-1674406481284-43eba097a291?auto=format&fit=crop&w=1200&q=80",
    coldBeverages:
      "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1200&q=80",
    food: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1200&q=80",
    counter:
      "https://images.unsplash.com/photo-1757010055723-fccb3bb5c4ce?auto=format&fit=crop&w=1400&q=80",
    ambience:
      "https://images.unsplash.com/photo-1556742393-d75f468bfcb0?auto=format&fit=crop&w=1400&q=80",
  },

  GALLERY_IMAGES: [
    {
      id: "exterior",
      title: "Evening Facade & Illuminated Entrance",
      category: "Exterior",
      caption: "Warm lights welcoming Keonjhar into an evening of unhurried conversations.",
      src: "https://images.unsplash.com/photo-1768345758398-24da9724e090?auto=format&fit=crop&w=1400&q=80",
      span: "wide",
    },
    {
      id: "seating",
      title: "Main Seating Lounge",
      category: "Main Seating",
      caption: "Cozy wooden tables and warm pendant glow built for long catch-ups.",
      src: "https://images.unsplash.com/photo-1556742393-d75f468bfcb0?auto=format&fit=crop&w=1400&q=80",
      span: "tall",
    },
    {
      id: "chai-wall",
      title: "Chai-Themed Wall & Guitar Corner",
      category: "Wall & Music Corner",
      caption: "Multilingual chai expressions paired with our acoustic music corner.",
      src: "https://images.unsplash.com/photo-1785482460310-6d4a6dee5a13?auto=format&fit=crop&w=1200&q=80",
      span: "tall",
    },
    {
      id: "counter",
      title: "The Service Counter & Menu Bar",
      category: "Service Counter & Menu Boards",
      caption: "Where fresh kulhad brews meet crisp overhead menu boards.",
      src: "https://images.unsplash.com/photo-1757010055723-fccb3bb5c4ce?auto=format&fit=crop&w=1400&q=80",
      span: "wide",
    },
    {
      id: "kulhad",
      title: "Freshly Poured Spiced Chai",
      category: "Signature Brew",
      caption: "Earthen warmth and aromatic spices in every handcrafted cup.",
      src: "https://images.unsplash.com/photo-1761483281417-778013dc0177?auto=format&fit=crop&w=1200&q=80",
      span: "square",
    },
    {
      id: "spread",
      title: "Café Bites & Cold Brews",
      category: "Interior & Craft",
      caption: "From classic snacks to chilled café favourites shared across the table.",
      src: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1200&q=80",
      span: "square",
    },
  ],

  /* ========================================================================
     3. BUSINESS & CONTACT DETAILS (Keonjhar, Odisha)
     ======================================================================== */
  BUSINESS_NAME: "Chai Sutta Bar",
  CITY_STATE: "Keonjhar, Odisha",
  ADDRESS_LINE: "Chai Sutta Bar, Keonjhar, Odisha (Update exact street landmark in js/config.js)",
  GOOGLE_MAPS_URL: "https://maps.app.goo.gl/YBfpwvkB8hqXN4D27",
  GOOGLE_MAPS_EMBED_URL:
    "https://www.google.com/maps?q=Chai+Sutta+Bar+Keonjhar+Odisha&output=embed",

  CONTACT_NUMBER: "+91 9124024350",
  WHATSAPP_NUMBER: "919124024350",
  CONTACT_EMAIL: "info@chaisuttabarindia.com",
  OPENING_HOURS: "11:00 AM – 10:00 PM",

  // Social Links (replace with official branch profile URLs)
  INSTAGRAM_URL: "https://www.instagram.com/",
  FACEBOOK_URL: "https://www.facebook.com/",
  GOOGLE_REVIEWS_URL: "https://maps.app.goo.gl/YBfpwvkB8hqXN4D27",

  // Optional form submission endpoint (e.g. Formspree). Leave "" to route validated inquiries via WhatsApp fallback.
  FORM_ENDPOINT: "",
};
