/**
 * CHAI SUTTA BAR – KEONJHAR, ODISHA
 * Main Interactive & Cinematic Scroll Application
 */

(function () {
  "use strict";

  const CONFIG = window.CSB_CONFIG || {};
  const HERO_FRAMES = window.CSB_HERO_FRAMES || { desktop: [], mobile: [], intro: [] };
  const MENU_DATA = window.CSB_MENU_DATA || [];
  const MENU_COLLECTIONS = window.CSB_MENU_COLLECTIONS || [];
  const MENU_IMAGES = window.menuCategoryImages || {};
  const MENU_CATEGORIES = window.CSB_MENU_CATEGORIES || [];
  const REVIEWS = window.CSB_REVIEWS || [];

  const PREFERS_REDUCED_MOTION =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const state = {
    activeCategoryId: MENU_DATA[0] ? MENU_DATA[0].id : "chai",
    activeCollection: "All",
    menuItemTween: null,
    menuSwapTimer: null,
    currentVideoMode: null, // 'desktop' | 'mobile'
    useFrameSequence: false,
    frameUrls: [],
    frameImages: [],
    frameReady: [],
    frameRequested: [],
    targetFrameIndex: 0,
    smoothedFrameIndex: 0,
    drawnFrameIndex: -1,
    heroTrigger: null,
    heroRafId: null,
    targetVideoTime: 0,
    smoothedVideoTime: 0,
    videoReady: false,
    videoFailed: false,
    lightboxIndex: 0,
    reviewIndex: 0,
  };

  /* ========================================================================
     UTILITIES
     ======================================================================== */
  function isRealUrl(val) {
    return (
      typeof val === "string" &&
      val.trim() !== "" &&
      !val.includes("INSERT_")
    );
  }

  function isMobileViewport() {
    return window.innerWidth <= 768;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizePhoneDigits(raw) {
    return String(raw || "").replace(/[^\d]/g, "");
  }

  function buildWhatsAppUrl(messageText) {
    const num = sanitizePhoneDigits(CONFIG.WHATSAPP_NUMBER);
    if (!num) return "";
    const encoded = encodeURIComponent(messageText || "Hello Chai Sutta Bar Keonjhar!");
    return `https://wa.me/${num}?text=${encoded}`;
  }

  /* ========================================================================
     1. HYDRATE CONFIGURED ASSETS & BUSINESS DETAILS
     ======================================================================== */
  function hydrateBrandAndBusiness() {
    // Logos
    if (isRealUrl(CONFIG.CAFE_LOGO_URL)) {
      ["preloader-logo", "navbar-logo", "drawer-logo", "footer-logo"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.src = CONFIG.CAFE_LOGO_URL;
      });
    }

    // Animated Video Logo (Navbar, Hamburger Drawer, Footer)
    const navVideoSrc = isRealUrl(CONFIG.NAVBAR_LOGO_VIDEO_URL)
      ? CONFIG.NAVBAR_LOGO_VIDEO_URL
      : CONFIG.PRELOADER_VIDEO_URL;

    document.querySelectorAll(".navbar__brand").forEach((brandEl) => {
      const logoVideo = brandEl.querySelector(".navbar__brand-video");
      if (!logoVideo) return;

      if (isRealUrl(navVideoSrc) && !PREFERS_REDUCED_MOTION) {
        logoVideo.src = navVideoSrc;
        logoVideo.addEventListener(
          "canplay",
          () => {
            brandEl.classList.remove("has-video-fallback");
            const p = logoVideo.play();
            if (p && typeof p.catch === "function") p.catch(() => {});
          },
          { once: true }
        );
        logoVideo.addEventListener(
          "error",
          () => {
            brandEl.classList.add("has-video-fallback");
          },
          { once: true }
        );
        logoVideo.load();
      } else {
        brandEl.classList.add("has-video-fallback");
      }
    });

    // Preloader & About & Experience Images
    const preloaderFallback = document.getElementById("preloader-fallback-img");
    if (preloaderFallback && isRealUrl(CONFIG.PRELOADER_FALLBACK_IMAGE_URL)) {
      preloaderFallback.src = CONFIG.PRELOADER_FALLBACK_IMAGE_URL;
    }

    const aboutInterior = document.getElementById("about-img-interior");
    if (aboutInterior && isRealUrl(CONFIG.INTERIOR_IMAGE_URL)) {
      aboutInterior.src = CONFIG.INTERIOR_IMAGE_URL;
    }

    const aboutChai = document.getElementById("about-img-chai");
    if (aboutChai && CONFIG.PRODUCT_IMAGES && isRealUrl(CONFIG.PRODUCT_IMAGES.chai)) {
      aboutChai.src = CONFIG.PRODUCT_IMAGES.chai;
    }

    const expMapping = [
      ["exp-img-1", CONFIG.PRODUCT_IMAGES && CONFIG.PRODUCT_IMAGES.chai],
      ["exp-img-2", CONFIG.SEATING_IMAGE_URL],
      ["exp-img-3", CONFIG.EXTERIOR_IMAGE_URL],
      ["exp-img-4", CONFIG.FOOD_SPREAD_IMAGE_URL],
      ["exp-img-5", CONFIG.CHAI_WALL_IMAGE_URL],
      ["exp-img-6", CONFIG.MENU_COUNTER_IMAGE_URL],
    ];
    expMapping.forEach(([id, src]) => {
      const el = document.getElementById(id);
      if (el && isRealUrl(src)) el.src = src;
    });

    // Location & Contact
    const mapsUrl = isRealUrl(CONFIG.GOOGLE_MAPS_URL)
      ? CONFIG.GOOGLE_MAPS_URL
      : "https://maps.app.goo.gl/YBfpwvkB8hqXN4D27";

    [
      "menu-directions-link",
      "reviews-google-link",
      "loc-directions-btn",
      "footer-maps",
      "footer-directions-link",
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.href = mapsUrl;
    });

    const mapIframe = document.getElementById("google-map-iframe");
    if (mapIframe && isRealUrl(CONFIG.GOOGLE_MAPS_EMBED_URL)) {
      mapIframe.src = CONFIG.GOOGLE_MAPS_EMBED_URL;
    }

    const locAddress = document.getElementById("loc-address");
    const footerAddress = document.getElementById("footer-address");
    const addressVal = CONFIG.ADDRESS_LINE || "Chai Sutta Bar, Keonjhar, Odisha";
    if (locAddress) locAddress.textContent = addressVal;
    if (footerAddress) footerAddress.textContent = `${CONFIG.BUSINESS_NAME || "Chai Sutta Bar"}, ${CONFIG.CITY_STATE || "Keonjhar, Odisha"}`;

    const locHours = document.getElementById("loc-hours");
    const footerHours = document.getElementById("footer-hours");
    const hoursText = isRealUrl(CONFIG.OPENING_HOURS)
      ? CONFIG.OPENING_HOURS
      : "Update verified opening hours in js/config.js";
    if (locHours) locHours.textContent = hoursText;
    if (footerHours) footerHours.textContent = isRealUrl(CONFIG.OPENING_HOURS) ? `Hours: ${CONFIG.OPENING_HOURS}` : "Hours: Configurable in js/config.js";

    const locPhone = document.getElementById("loc-phone");
    const footerPhone = document.getElementById("footer-phone");
    if (isRealUrl(CONFIG.CONTACT_NUMBER)) {
      const telHref = `tel:${escapeHtml(sanitizePhoneDigits(CONFIG.CONTACT_NUMBER))}`;
      if (locPhone) {
        locPhone.innerHTML = `<a href="${telHref}">${escapeHtml(CONFIG.CONTACT_NUMBER)}</a>`;
      }
      if (footerPhone) {
        footerPhone.innerHTML = `Phone: <a href="${telHref}">${escapeHtml(CONFIG.CONTACT_NUMBER)}</a>`;
      }
    } else {
      if (locPhone) locPhone.textContent = "Update verified phone number in js/config.js";
      if (footerPhone) footerPhone.textContent = "Phone: Configurable in js/config.js";
    }

    const locEmail = document.getElementById("loc-email");
    const footerEmail = document.getElementById("footer-email");
    if (isRealUrl(CONFIG.CONTACT_EMAIL)) {
      const mailHref = `mailto:${escapeHtml(CONFIG.CONTACT_EMAIL)}`;
      if (locEmail) {
        locEmail.innerHTML = `<a href="${mailHref}">${escapeHtml(CONFIG.CONTACT_EMAIL)}</a>`;
      }
      if (footerEmail) {
        footerEmail.innerHTML = `Email: <a href="${mailHref}">${escapeHtml(CONFIG.CONTACT_EMAIL)}</a>`;
      }
    }

    // WhatsApp CTAs & Floating Bottom-Right WhatsApp Button
    const waUrl = buildWhatsAppUrl("Hello Chai Sutta Bar, Keonjhar! I have an inquiry.");
    const locWaBtn = document.getElementById("loc-whatsapp-btn");
    const contactWaDirect = document.getElementById("contact-whatsapp-direct");
    const contactWaNote = document.getElementById("contact-whatsapp-note");
    const floatingWa = document.getElementById("floating-whatsapp");

    if (waUrl) {
      if (locWaBtn) {
        locWaBtn.href = waUrl;
        locWaBtn.target = "_blank";
        locWaBtn.rel = "noopener noreferrer";
      }
      if (contactWaDirect) {
        contactWaDirect.href = waUrl;
        contactWaDirect.textContent = "Chat on WhatsApp";
      }
      if (floatingWa) {
        floatingWa.href = waUrl;
      }
      if (contactWaNote) {
        const emailPart = isRealUrl(CONFIG.CONTACT_EMAIL)
          ? ` or email us at <a href="mailto:${escapeHtml(CONFIG.CONTACT_EMAIL)}" style="text-decoration:underline;">${escapeHtml(CONFIG.CONTACT_EMAIL)}</a>`
          : "";
        contactWaNote.innerHTML = `Reach Chai Sutta Bar, Keonjhar on WhatsApp (${escapeHtml(
          CONFIG.CONTACT_NUMBER || CONFIG.WHATSAPP_NUMBER
        )})${emailPart}.`;
      }
    }

    // Social links & copyright year
    const ig = document.getElementById("footer-instagram");
    const fb = document.getElementById("footer-facebook");
    if (ig && isRealUrl(CONFIG.INSTAGRAM_URL)) ig.href = CONFIG.INSTAGRAM_URL;
    if (fb && isRealUrl(CONFIG.FACEBOOK_URL)) fb.href = CONFIG.FACEBOOK_URL;

    const yearEl = document.getElementById("footer-year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  /* ========================================================================
     2. VIDEO PRELOADER (SHOWS ON EVERY PAGE LOAD / REFRESH)
     ======================================================================== */
  function initPreloader(onFinish) {
    const preloader = document.getElementById("preloader");
    if (!preloader) {
      if (onFinish) onFinish();
      return;
    }

    document.body.classList.add("is-locked");

    const videoEl = document.getElementById("preloader-video");
    const canvasEl = document.getElementById("preloader-canvas");
    const fillEl = document.getElementById("preloader-progress-fill");
    const percentEl = document.getElementById("preloader-percent");

    const introFrames = Array.isArray(HERO_FRAMES.intro) ? HERO_FRAMES.intro : [];
    const useIntroCanvas = Boolean(canvasEl && introFrames.length > 0 && !PREFERS_REDUCED_MOTION);
    const introImages = useIntroCanvas ? new Array(introFrames.length) : [];
    let lastIntroFrameDrawn = -1;
    let progress = 0;
    let dismissed = false;
    const minDuration = PREFERS_REDUCED_MOTION ? 250 : useIntroCanvas ? 2500 : 2100;
    const maxCapMs = 3800;
    const startTime = performance.now();

    function drawIntroFrame(idx) {
      if (!canvasEl || !introImages.length) return;
      let img = introImages[idx];
      if (!img || !img.complete || !img.naturalWidth) {
        for (let off = 1; off < introImages.length; off++) {
          const p = idx - off;
          if (p >= 0 && introImages[p] && introImages[p].complete && introImages[p].naturalWidth) {
            img = introImages[p];
            break;
          }
        }
      }
      if (!img || !img.complete || !img.naturalWidth) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(1, Math.round(canvasEl.clientWidth * dpr));
      const ch = Math.max(1, Math.round(canvasEl.clientHeight * dpr));
      if (canvasEl.width !== cw || canvasEl.height !== ch) {
        canvasEl.width = cw;
        canvasEl.height = ch;
      }
      const ctx = canvasEl.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, cw, ch);
      const scale = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (cw - dw) * 0.5, (ch - dh) * 0.5, dw, dh);
      lastIntroFrameDrawn = idx;
    }

    if (useIntroCanvas) {
      if (videoEl) videoEl.hidden = true;
      canvasEl.hidden = false;
      preloader.classList.remove("has-fallback");
      canvasEl.classList.add("is-ready");

      const first = new Image();
      first.decoding = "async";
      first.onload = () => drawIntroFrame(0);
      first.src = introFrames[0];
      introImages[0] = first;

      let introCursor = 1;
      const loadNextIntro = () => {
        if (dismissed || introCursor >= introFrames.length) return;
        const i = introCursor++;
        const im = new Image();
        im.decoding = "async";
        im.onload = im.onerror = loadNextIntro;
        im.src = introFrames[i];
        introImages[i] = im;
      };
      for (let c = 0; c < 6; c++) loadNextIntro();
    } else if (videoEl && isRealUrl(CONFIG.PRELOADER_VIDEO_URL)) {
      if (canvasEl) canvasEl.hidden = true;
      videoEl.hidden = false;
      videoEl.src = CONFIG.PRELOADER_VIDEO_URL;
      const showPreloaderVideo = () => {
        preloader.classList.remove("has-fallback");
        videoEl.classList.add("is-ready");
        const playPromise = videoEl.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {});
        }
      };

      videoEl.addEventListener("loadeddata", showPreloaderVideo, { once: true });
      videoEl.addEventListener("canplay", showPreloaderVideo, { once: true });
      videoEl.addEventListener(
        "error",
        () => {
          videoEl.classList.remove("is-ready");
          preloader.classList.add("has-fallback");
        },
        { once: true }
      );
      videoEl.load();
    } else {
      preloader.classList.add("has-fallback");
    }

    function dismissPreloader() {
      if (dismissed) return;
      dismissed = true;
      if (fillEl) fillEl.style.width = "100%";
      if (percentEl) percentEl.textContent = "100%";

      preloader.classList.add("is-done");
      document.body.classList.remove("is-locked");

      window.setTimeout(() => {
        if (videoEl) {
          videoEl.pause();
          videoEl.removeAttribute("src");
        }
        preloader.remove();
        if (onFinish) onFinish();
      }, 750);
    }

    function tick(now) {
      if (dismissed) return;
      const elapsed = Math.max(0, now - startTime);
      const ratio = Math.min(1, elapsed / minDuration);
      progress = Math.round(ratio * 100);

      if (useIntroCanvas) {
        const targetIdx = Math.min(
          introFrames.length - 1,
          Math.floor(ratio * (introFrames.length - 1))
        );
        if (targetIdx !== lastIntroFrameDrawn) {
          drawIntroFrame(targetIdx);
        }
      }

      if (fillEl) fillEl.style.width = `${progress}%`;
      if (percentEl) percentEl.textContent = `${progress}%`;

      if (ratio >= 1) {
        dismissPreloader();
        return;
      }
      window.requestAnimationFrame(tick);
    }

    window.requestAnimationFrame(tick);
    // Hard safety net: never trap visitor on preloader
    window.setTimeout(dismissPreloader, maxCapMs);
  }

  /* ========================================================================
     3. CINEMATIC SCROLL VIDEO (DESKTOP 16:9 / MOBILE 9:16)
     ======================================================================== */
  function getFallbackFrameSequence() {
    return [
      {
        src:
          CONFIG.EXTERIOR_IMAGE_URL ||
          "https://images.unsplash.com/photo-1768345758398-24da9724e090?auto=format&fit=crop&w=1400&q=80",
        alt: "Café exterior at night",
      },
      {
        src:
          CONFIG.INTERIOR_IMAGE_URL ||
          "https://images.unsplash.com/photo-1556742393-d75f468bfcb0?auto=format&fit=crop&w=1400&q=80",
        alt: "Interior seating area",
      },
      {
        src:
          CONFIG.CHAI_WALL_IMAGE_URL ||
          "https://images.unsplash.com/photo-1785482460310-6d4a6dee5a13?auto=format&fit=crop&w=1200&q=80",
        alt: "Chai wall and guitar corner",
      },
      {
        src:
          CONFIG.MENU_COUNTER_IMAGE_URL ||
          "https://images.unsplash.com/photo-1757010055723-fccb3bb5c4ce?auto=format&fit=crop&w=1400&q=80",
        alt: "Service counter and menu boards",
      },
    ];
  }

  function updateBeatsAndOverlay(progress, beats, scrollCue, progressBar, veil, fallbackStage, fallbackImg) {
    if (progressBar) {
      progressBar.style.width = `${Math.min(100, Math.max(0, progress * 100))}%`;
    }

    if (scrollCue) {
      if (progress > 0.04) {
        scrollCue.classList.add("is-hidden");
      } else {
        scrollCue.classList.remove("is-hidden");
      }
    }

    // 3 Minimal Cinematic Text Beats
    const windows = [
      [0.03, 0.30], // "NOT JUST A CUP OF CHAI."
      [0.35, 0.62], // "IT'S A FEELING."
      [0.67, 0.91], // "IT'S A PLACE TO CONNECT."
    ];

    beats.forEach((beatEl, idx) => {
      const [start, end] = windows[idx] || [0, 0];
      let opacity = 0;
      let translateY = 20;

      if (progress >= start && progress <= end) {
        const local = (progress - start) / (end - start);
        if (local < 0.22) {
          opacity = local / 0.22;
        } else if (local > 0.78) {
          opacity = (1 - local) / 0.22;
        } else {
          opacity = 1;
        }
        translateY = (1 - opacity) * 18;
      }

      beatEl.style.opacity = opacity.toFixed(3);
      beatEl.style.transform = `translateY(${translateY.toFixed(1)}px)`;
    });

    // Smooth counter-to-menu light transition at final 8%
    if (veil) {
      const veilAlpha = progress > 0.9 ? Math.min(1, (progress - 0.9) / 0.1) : 0;
      veil.style.opacity = veilAlpha.toFixed(3);
    }

    // Graceful Fallback Frame Sequence if video couldn't stream/seek
    if (state.videoFailed && fallbackStage && fallbackImg) {
      const frames = getFallbackFrameSequence();
      const idx = Math.min(frames.length - 1, Math.floor(progress * frames.length));
      const frame = frames[idx];
      if (fallbackImg.dataset.frameIdx !== String(idx)) {
        fallbackImg.dataset.frameIdx = String(idx);
        fallbackImg.src = frame.src;
        fallbackImg.alt = frame.alt;
      }
      const zoom = 1 + progress * 0.08;
      fallbackImg.style.transform = `scale(${zoom.toFixed(3)})`;
    }
  }

  function startVideoSeekLoop(videoEl) {
    if (state.heroRafId) {
      window.cancelAnimationFrame(state.heroRafId);
      state.heroRafId = null;
    }

    let isSeeking = false;
    let lastSeekStartedAt = 0;

    if (!videoEl.dataset.seekedBound) {
      videoEl.dataset.seekedBound = "1";
      videoEl.addEventListener("seeked", () => {
        isSeeking = false;
      });
    }

    function loop(now) {
      if (state.videoReady && !state.videoFailed && videoEl.duration > 0) {
        // Smooth exponential interpolation toward target scroll time
        state.smoothedVideoTime += (state.targetVideoTime - state.smoothedVideoTime) * 0.28;
        const clamped = Math.max(0, Math.min(videoEl.duration - 0.04, state.smoothedVideoTime));

        // Watchdog: never allow a stalled browser seek to freeze the video
        if (isSeeking && now - lastSeekStartedAt > 280) {
          isSeeking = false;
        }

        const timeDiff = Math.abs(videoEl.currentTime - clamped);
        const minIntervalElapsed = now - lastSeekStartedAt >= 30;

        if (!isSeeking && !videoEl.seeking && minIntervalElapsed && timeDiff > 0.03) {
          isSeeking = true;
          lastSeekStartedAt = now;
          try {
            if (typeof videoEl.fastSeek === "function" && timeDiff > 0.8) {
              videoEl.fastSeek(clamped);
            } else {
              videoEl.currentTime = clamped;
            }
          } catch (e) {
            isSeeking = false;
          }
        }
      }
      state.heroRafId = window.requestAnimationFrame(loop);
    }

    state.heroRafId = window.requestAnimationFrame(loop);
  }

  function drawFrameCover(canvas, img) {
    if (!canvas || !img || !img.complete || !img.naturalWidth) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const ch = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(cw / iw, ch / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (cw - dw) * 0.5;
    const dy = (ch - dh) * 0.5;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function findMonotonicReadyFrameIndex(targetIdx, currentIdx) {
    const ready = state.frameReady;
    const len = ready.length;
    if (!len) return -1;
    if (ready[targetIdx]) return targetIdx;

    if (currentIdx < 0) {
      for (let i = targetIdx; i >= 0; i--) {
        if (ready[i]) return i;
      }
      for (let i = targetIdx + 1; i < len; i++) {
        if (ready[i]) return i;
      }
      return -1;
    }

    if (targetIdx >= currentIdx) {
      for (let i = targetIdx - 1; i >= currentIdx; i--) {
        if (ready[i]) return i;
      }
    } else {
      for (let i = targetIdx + 1; i <= currentIdx; i++) {
        if (ready[i]) return i;
      }
    }
    return currentIdx;
  }

  function startFrameRenderLoop(canvas, modeSnapshot) {
    if (state.heroRafId) {
      window.cancelAnimationFrame(state.heroRafId);
      state.heroRafId = null;
    }

    function loop() {
      if (!state.useFrameSequence || state.currentVideoMode !== modeSnapshot) return;
      state.smoothedFrameIndex += (state.targetFrameIndex - state.smoothedFrameIndex) * 0.18;
      const desiredIdx = Math.max(
        0,
        Math.min(state.frameUrls.length - 1, Math.round(state.smoothedFrameIndex))
      );

      const bestIdx = findMonotonicReadyFrameIndex(desiredIdx, state.drawnFrameIndex);
      if (bestIdx !== -1 && bestIdx !== state.drawnFrameIndex) {
        const img = state.frameImages[bestIdx];
        if (img && img.complete && img.naturalWidth > 0) {
          drawFrameCover(canvas, img);
          state.drawnFrameIndex = bestIdx;
        }
      }
      state.heroRafId = window.requestAnimationFrame(loop);
    }

    state.heroRafId = window.requestAnimationFrame(loop);
  }

  function initFrameSequence(canvas, urls, modeSnapshot) {
    state.useFrameSequence = true;
    state.frameUrls = urls;
    state.frameImages = new Array(urls.length);
    state.frameReady = new Array(urls.length).fill(false);
    state.frameRequested = new Array(urls.length).fill(false);
    state.targetFrameIndex = 0;
    state.smoothedFrameIndex = 0;
    state.drawnFrameIndex = -1;

    function markReady(i, img) {
      if (state.currentVideoMode !== modeSnapshot) return;
      const done = () => {
        if (state.currentVideoMode !== modeSnapshot) return;
        state.frameReady[i] = true;
        if (i === 0 && state.drawnFrameIndex === -1) {
          drawFrameCover(canvas, img);
          state.drawnFrameIndex = 0;
        }
      };
      if (typeof img.decode === "function") {
        img.decode().then(done).catch(done);
      } else {
        done();
      }
    }

    // Load frame 0 immediately for instant first paint
    state.frameRequested[0] = true;
    const firstImg = new Image();
    firstImg.decoding = "async";
    firstImg.onload = () => markReady(0, firstImg);
    firstImg.src = urls[0];
    state.frameImages[0] = firstImg;

    function pickNextIndex() {
      const target = Math.max(0, Math.min(urls.length - 1, Math.round(state.targetFrameIndex)));
      // Prioritize a small window around the user's current scroll position first
      const winStart = Math.max(0, target - 2);
      const winEnd = Math.min(urls.length - 1, target + 10);
      for (let i = winStart; i <= winEnd; i++) {
        if (!state.frameRequested[i]) return i;
      }
      // Otherwise load sequentially from frame 1 to the end
      for (let i = 1; i < urls.length; i++) {
        if (!state.frameRequested[i]) return i;
      }
      return -1;
    }

    const concurrency = 10;
    function loadNext() {
      if (state.currentVideoMode !== modeSnapshot) return;
      const i = pickNextIndex();
      if (i === -1) return;
      state.frameRequested[i] = true;
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        markReady(i, img);
        loadNext();
      };
      img.onerror = loadNext;
      img.src = urls[i];
      state.frameImages[i] = img;
    }
    for (let c = 0; c < concurrency; c++) {
      loadNext();
    }

    startFrameRenderLoop(canvas, modeSnapshot);
  }

  function buildHeroScrollTrigger(videoEl) {
    if (typeof window.gsap === "undefined" || typeof window.ScrollTrigger === "undefined") {
      return;
    }

    if (state.heroTrigger) {
      state.heroTrigger.kill();
      state.heroTrigger = null;
    }

    const heroSection = document.getElementById("home");
    const beats = Array.from(document.querySelectorAll(".hero-beat"));
    const scrollCue = document.getElementById("hero-scroll-cue");
    const progressBar = document.getElementById("hero-progress-bar");
    const veil = document.getElementById("hero-transition-veil");
    const fallbackStage = document.getElementById("hero-fallback-stage");
    const fallbackImg = document.getElementById("hero-fallback-img");

    state.heroTrigger = window.ScrollTrigger.create({
      trigger: heroSection,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        if (state.useFrameSequence && state.frameUrls.length > 1 && !PREFERS_REDUCED_MOTION) {
          state.targetFrameIndex = p * (state.frameUrls.length - 1);
        } else if (state.videoReady && !state.videoFailed && videoEl.duration > 0 && !PREFERS_REDUCED_MOTION) {
          state.targetVideoTime = p * (videoEl.duration - 0.05);
        }
        updateBeatsAndOverlay(p, beats, scrollCue, progressBar, veil, fallbackStage, fallbackImg);
      },
    });

    // Initial state at progress 0
    updateBeatsAndOverlay(0, beats, scrollCue, progressBar, veil, fallbackStage, fallbackImg);
  }

  function loadAppropriateHeroVideo(forceReload) {
    const videoEl = document.getElementById("hero-video");
    const canvasEl = document.getElementById("hero-canvas");
    const fallbackStage = document.getElementById("hero-fallback-stage");
    const fallbackImg = document.getElementById("hero-fallback-img");
    if (!videoEl) return;

    const mobile = isMobileViewport();
    const nextMode = mobile ? "mobile" : "desktop";
    if (!forceReload && state.currentVideoMode === nextMode) return;

    state.currentVideoMode = nextMode;
    state.useFrameSequence = false;
    state.videoReady = false;
    state.videoFailed = false;
    state.targetVideoTime = 0;
    state.smoothedVideoTime = 0;

    if (state.heroRafId) {
      window.cancelAnimationFrame(state.heroRafId);
      state.heroRafId = null;
    }

    const frameList = mobile ? HERO_FRAMES.mobile || [] : HERO_FRAMES.desktop || [];
    if (canvasEl && frameList.length > 0 && !PREFERS_REDUCED_MOTION) {
      videoEl.pause();
      videoEl.removeAttribute("src");
      videoEl.hidden = true;
      canvasEl.hidden = false;
      if (fallbackStage) fallbackStage.classList.remove("is-active");
      initFrameSequence(canvasEl, frameList, nextMode);
      buildHeroScrollTrigger(videoEl);
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      return;
    }

    if (canvasEl) canvasEl.hidden = true;
    videoEl.hidden = false;

    const videoUrl = mobile ? CONFIG.MOBILE_VIDEO_URL : CONFIG.DESKTOP_VIDEO_URL;
    const posterUrl = mobile
      ? CONFIG.VIDEO_POSTER_MOBILE_URL || CONFIG.PRELOADER_FALLBACK_IMAGE_URL
      : CONFIG.VIDEO_POSTER_DESKTOP_URL || CONFIG.EXTERIOR_IMAGE_URL;

    if (posterUrl) {
      videoEl.poster = posterUrl;
      if (fallbackImg) fallbackImg.src = posterUrl;
    }

    if (PREFERS_REDUCED_MOTION || !isRealUrl(videoUrl)) {
      state.videoFailed = true;
      if (fallbackStage) fallbackStage.classList.add("is-active");
      buildHeroScrollTrigger(videoEl);
      return;
    }

    if (fallbackStage) fallbackStage.classList.remove("is-active");

    let metadataResolved = false;

    const onLoadedMetadata = () => {
      if (metadataResolved) return;
      metadataResolved = true;
      state.videoReady = true;
      state.videoFailed = false;
      videoEl.pause();
      try {
        videoEl.currentTime = Math.max(0.01, state.targetVideoTime || 0.01);
      } catch (e) {}
      startVideoSeekLoop(videoEl);
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    };

    const onVideoError = () => {
      if (metadataResolved) return;
      metadataResolved = true;
      state.videoReady = false;
      state.videoFailed = true;
      if (fallbackStage) fallbackStage.classList.add("is-active");
      buildHeroScrollTrigger(videoEl);
    };

    videoEl.onloadedmetadata = onLoadedMetadata;
    videoEl.onerror = onVideoError;

    // Initialize ScrollTrigger once for text beats while video buffers
    buildHeroScrollTrigger(videoEl);

    // Set direct streaming src immediately, then upgrade to in-memory Blob URL
    // so every scroll seek reads from RAM with zero network range-request lag.
    videoEl.src = videoUrl;
    videoEl.load();

    if (window.fetch && window.URL && typeof window.URL.createObjectURL === "function") {
      fetch(videoUrl, { mode: "cors" })
        .then((resp) => {
          if (!resp.ok) throw new Error("Blob fetch failed");
          return resp.blob();
        })
        .then((blob) => {
          if (state.currentVideoMode !== nextMode) return;
          const blobUrl = URL.createObjectURL(blob);
          const resumeTime = state.targetVideoTime || videoEl.currentTime || 0.01;
          metadataResolved = false;
          videoEl.src = blobUrl;
          videoEl.load();
          videoEl.onloadedmetadata = () => {
            metadataResolved = true;
            state.videoReady = true;
            state.videoFailed = false;
            videoEl.pause();
            try {
              videoEl.currentTime = Math.min(videoEl.duration - 0.05, Math.max(0.01, resumeTime));
            } catch (e) {}
            startVideoSeekLoop(videoEl);
          };
        })
        .catch(() => {
          // Direct streaming src remains active if CORS blob preload is unavailable
        });
    }

    // If metadata hasn't arrived within 6s (slow network), keep fallback visuals active
    window.setTimeout(() => {
      if (!metadataResolved && videoEl.readyState < 1) {
        state.videoFailed = true;
        if (fallbackStage) fallbackStage.classList.add("is-active");
      }
    }, 6000);
  }

  function initHeroResponsiveWatcher() {
    loadAppropriateHeroVideo(true);

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const nextMode = isMobileViewport() ? "mobile" : "desktop";
        if (nextMode !== state.currentVideoMode) {
          loadAppropriateHeroVideo(true);
        } else if (window.ScrollTrigger) {
          window.ScrollTrigger.refresh();
        }
      }, 220);
    });
  }

  /* ========================================================================
     4. NAVBAR VISIBILITY (STRICT PHASE 1–4 BEHAVIOR) & NAVIGATION
     ======================================================================== */
  function initNavbar() {
    const navbar = document.getElementById("site-navbar");
    const menuSection = document.getElementById("menu");
    const navToggle = document.getElementById("nav-toggle");
    const mobileDrawer = document.getElementById("mobile-drawer");
    if (!navbar || !menuSection) return;

    function showNavbar() {
      navbar.classList.remove("is-hidden");
      navbar.classList.add("is-visible");
    }

    function hideNavbar() {
      navbar.classList.add("is-hidden");
      navbar.classList.remove("is-visible");
    }

    function syncNavbarToScrollPosition() {
      const menuRect = menuSection.getBoundingClientRect();
      // Reveal when the counter/menu transition enters the top 82% of viewport
      if (menuRect.top <= window.innerHeight * 0.82) {
        showNavbar();
      } else {
        hideNavbar();
      }
    }

    if (typeof window.ScrollTrigger !== "undefined") {
      window.ScrollTrigger.create({
        trigger: menuSection,
        start: "top 82%",
        end: "bottom top",
        onEnter: showNavbar,
        onLeaveBack: hideNavbar,
        onRefresh: syncNavbarToScrollPosition,
      });
    }
    window.addEventListener("scroll", syncNavbarToScrollPosition, { passive: true });

    syncNavbarToScrollPosition();

    // Mobile Drawer
    function openDrawer() {
      if (!mobileDrawer) return;
      mobileDrawer.classList.add("is-open");
      mobileDrawer.setAttribute("aria-hidden", "false");
      if (navToggle) navToggle.setAttribute("aria-expanded", "true");
      document.body.classList.add("is-locked");
    }

    function closeDrawer() {
      if (!mobileDrawer) return;
      mobileDrawer.classList.remove("is-open");
      mobileDrawer.setAttribute("aria-hidden", "true");
      if (navToggle) navToggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("is-locked");
    }

    if (navToggle) {
      navToggle.addEventListener("click", () => {
        const isOpen = mobileDrawer && mobileDrawer.classList.contains("is-open");
        if (isOpen) closeDrawer();
        else openDrawer();
      });
    }

    document.querySelectorAll("[data-close-drawer]").forEach((el) => {
      el.addEventListener("click", closeDrawer);
    });

    // Smooth scroll for anchor navigation without replaying preloader
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const href = anchor.getAttribute("href");
        if (!href || href === "#") return;
        const target = document.querySelector(href);
        if (!target) return;

        e.preventDefault();
        closeDrawer();

        if (href === "#home") {
          window.scrollTo({ top: 0, behavior: PREFERS_REDUCED_MOTION ? "auto" : "smooth" });
          return;
        }

        const navOffset = 68;
        const targetTop = target.getBoundingClientRect().top + window.scrollY - navOffset;
        window.scrollTo({
          top: Math.max(0, targetTop),
          behavior: PREFERS_REDUCED_MOTION ? "auto" : "smooth",
        });
      });
    });

    // Active section indicator
    const trackedIds = ["home", "menu", "about", "experience", "gallery", "reviews", "location", "contact"];
    const allNavLinks = Array.from(document.querySelectorAll(".nav-link, .drawer-link[data-section]"));

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.id;
            allNavLinks.forEach((link) => {
              link.classList.toggle("is-active", link.dataset.section === id);
            });
          });
        },
        { rootMargin: "-35% 0px -50% 0px", threshold: 0.01 }
      );

      trackedIds.forEach((id) => {
        const section = document.getElementById(id);
        if (section) observer.observe(section);
      });
    }
  }

  /* ========================================================================
     5. MENU SECTION (21 CATEGORIES, FLOATING CUTOUT HERO, ADD-ONS)
     ======================================================================== */
  function attachVisualTilt(visualEl) {
    if (!visualEl || PREFERS_REDUCED_MOTION || !window.matchMedia("(pointer: fine)").matches) return;

    visualEl.addEventListener("mousemove", (e) => {
      const rect = visualEl.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const rotateX = (-y * 6).toFixed(2);
      const rotateY = (x * 7).toFixed(2);
      visualEl.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    visualEl.addEventListener("mouseleave", () => {
      visualEl.style.transform = "";
    });
  }

  function swapMenuHeroImage(imgEl, nextSrc, nextAlt) {
    if (!imgEl) return;
    if (state.menuSwapTimer) {
      window.clearTimeout(state.menuSwapTimer);
      state.menuSwapTimer = null;
    }

    const currentAttr = imgEl.getAttribute("src");
    if (currentAttr === nextSrc) {
      imgEl.alt = nextAlt;
      return;
    }

    if (PREFERS_REDUCED_MOTION) {
      imgEl.src = nextSrc;
      imgEl.alt = nextAlt;
      return;
    }

    imgEl.classList.add("is-switching");
    state.menuSwapTimer = window.setTimeout(() => {
      const loader = new Image();
      loader.onload = () => {
        imgEl.src = nextSrc;
        imgEl.alt = nextAlt;
        imgEl.classList.remove("is-switching");
      };
      loader.onerror = () => {
        imgEl.src = nextSrc;
        imgEl.alt = nextAlt;
        imgEl.classList.remove("is-switching");
      };
      loader.src = nextSrc;
    }, 170);
  }

  function renderMenuCategory(categoryObj) {
    if (!categoryObj) return;

    const numEl = document.getElementById("menu-cat-number");
    const colEl = document.getElementById("menu-cat-collection");
    const imgEl = document.getElementById("menu-hero-img");
    const titleEl = document.getElementById("menu-board-title");
    const countEl = document.getElementById("menu-board-count");
    const listEl = document.getElementById("menu-items-list");
    const extrasBox = document.getElementById("menu-extras-box");
    const extrasList = document.getElementById("menu-extras-list");

    if (numEl) numEl.textContent = categoryObj.number;
    if (colEl) colEl.textContent = categoryObj.collection;
    if (titleEl) titleEl.textContent = categoryObj.name;
    if (countEl) {
      const n = categoryObj.items.length;
      countEl.textContent = `${n} ${n === 1 ? "selection" : "selections"}`;
    }

    const resolvedSrc = MENU_IMAGES[categoryObj.imageKey] || "";
    if (imgEl && resolvedSrc) {
      swapMenuHeroImage(imgEl, resolvedSrc, categoryObj.alt || categoryObj.name);
    }

    if (listEl) {
      listEl.innerHTML = categoryObj.items
        .map((item) => {
          let priceHtml = "";
          if (item.sizes && typeof item.sizes === "object") {
            priceHtml = Object.entries(item.sizes)
              .map(
                ([sizeLabel, val]) =>
                  `<span class="csb-size-pill">${escapeHtml(sizeLabel)} <strong>&#8377;${val}</strong></span>`
              )
              .join("");
          } else if (typeof item.price === "number") {
            priceHtml = `<span class="csb-price-single">&#8377;${item.price}</span>`;
          }

          return `
            <li class="csb-menu-item">
              <span class="csb-menu-item__name">${escapeHtml(item.name)}</span>
              <div class="csb-menu-item__prices">${priceHtml}</div>
            </li>
          `;
        })
        .join("");

      if (state.menuItemTween) {
        state.menuItemTween.kill();
        state.menuItemTween = null;
      }

      if (typeof window.gsap !== "undefined" && !PREFERS_REDUCED_MOTION) {
        const rows = listEl.querySelectorAll(".csb-menu-item");
        state.menuItemTween = window.gsap.fromTo(
          rows,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.38,
            stagger: 0.025,
            ease: "power2.out",
            clearProps: "transform,opacity",
          }
        );
      }
    }

    if (extrasBox && extrasList) {
      const extras = categoryObj.extras || [];
      if (extras.length > 0) {
        extrasBox.hidden = false;
        extrasList.innerHTML = extras
          .map(
            (ex) => `
              <li class="csb-extra-item">
                ${escapeHtml(ex.name)} <span>&#8377;${ex.price}</span>
              </li>
            `
          )
          .join("");
      } else {
        extrasBox.hidden = true;
        extrasList.innerHTML = "";
      }
    }
  }

  function initMenu() {
    const collectionsEl = document.getElementById("menu-collections");
    const tabsEl = document.getElementById("menu-filters");
    const visualEl = document.getElementById("menu-visual-tilt");
    const footerCategories = document.getElementById("footer-categories");
    if (!tabsEl || !MENU_DATA.length) return;

    attachVisualTilt(visualEl);

    // Render Collection Filters
    if (collectionsEl && MENU_COLLECTIONS.length) {
      collectionsEl.innerHTML = MENU_COLLECTIONS.map(
        (col) => `
          <button
            type="button"
            class="csb-collection-btn ${col === state.activeCollection ? "is-active" : ""}"
            data-collection="${escapeHtml(col)}"
          >
            ${escapeHtml(col)}
          </button>
        `
      ).join("");
    }

    // Render All 21 Category Tabs
    tabsEl.innerHTML = MENU_DATA.map(
      (cat) => `
        <button
          type="button"
          class="csb-tab ${cat.id === state.activeCategoryId ? "is-active" : ""}"
          role="tab"
          aria-selected="${cat.id === state.activeCategoryId ? "true" : "false"}"
          data-cat-id="${escapeHtml(cat.id)}"
          data-category="${escapeHtml(cat.name)}"
          data-collection="${escapeHtml(cat.collection)}"
        >
          ${escapeHtml(cat.name)}
        </button>
      `
    ).join("");

    function syncCollectionUI() {
      if (collectionsEl) {
        collectionsEl.querySelectorAll(".csb-collection-btn").forEach((btn) => {
          btn.classList.toggle("is-active", btn.dataset.collection === state.activeCollection);
        });
      }
      tabsEl.querySelectorAll(".csb-tab").forEach((tab) => {
        const matches =
          state.activeCollection === "All" || tab.dataset.collection === state.activeCollection;
        tab.classList.toggle("is-dimmed", !matches);
      });
    }

    function selectCategoryById(catId, scrollTabIntoView) {
      const target = MENU_DATA.find((c) => c.id === catId) || MENU_DATA[0];
      if (!target) return;
      state.activeCategoryId = target.id;

      tabsEl.querySelectorAll(".csb-tab").forEach((tab) => {
        const isActive = tab.dataset.catId === target.id;
        tab.classList.toggle("is-active", isActive);
        tab.setAttribute("aria-selected", isActive ? "true" : "false");
        if (isActive && scrollTabIntoView && window.innerWidth <= 980) {
          tab.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
        }
      });

      syncCollectionUI();
      renderMenuCategory(target);
    }

    if (collectionsEl) {
      collectionsEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".csb-collection-btn");
        if (!btn) return;
        const col = btn.dataset.collection;
        state.activeCollection = col;

        const currentCat = MENU_DATA.find((c) => c.id === state.activeCategoryId);
        if (col !== "All" && (!currentCat || currentCat.collection !== col)) {
          const firstInCol = MENU_DATA.find((c) => c.collection === col);
          if (firstInCol) {
            selectCategoryById(firstInCol.id, true);
            return;
          }
        }
        syncCollectionUI();
      });
    }

    tabsEl.addEventListener("click", (e) => {
      const tab = e.target.closest(".csb-tab");
      if (!tab) return;
      const catId = tab.dataset.catId;
      const catObj = MENU_DATA.find((c) => c.id === catId);
      if (catObj && state.activeCollection !== "All" && catObj.collection !== state.activeCollection) {
        state.activeCollection = "All";
      }
      selectCategoryById(catId, true);
    });

    // Populate footer quick-category links
    if (footerCategories) {
      footerCategories.innerHTML = MENU_DATA.slice(0, 10)
        .map(
          (cat) => `
            <li>
              <button type="button" data-footer-cat="${escapeHtml(cat.id)}">${escapeHtml(cat.name)}</button>
            </li>
          `
        )
        .join("");

      footerCategories.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-footer-cat]");
        if (!btn) return;
        state.activeCollection = "All";
        selectCategoryById(btn.dataset.footerCat, true);
        const menuSection = document.getElementById("menu");
        if (menuSection) {
          const top = menuSection.getBoundingClientRect().top + window.scrollY - 68;
          window.scrollTo({ top, behavior: PREFERS_REDUCED_MOTION ? "auto" : "smooth" });
        }
      });
    }

    selectCategoryById(state.activeCategoryId, false);
  }

  /* ========================================================================
     6. GALLERY & FULL-SCREEN LIGHTBOX (WITH MOBILE SWIPE)
     ======================================================================== */
  function initGallery() {
    const grid = document.getElementById("gallery-grid");
    const lightbox = document.getElementById("gallery-lightbox");
    const lbImg = document.getElementById("lightbox-img");
    const lbCat = document.getElementById("lightbox-category");
    const lbTitle = document.getElementById("lightbox-title");
    const lbDesc = document.getElementById("lightbox-desc");
    const lbCounter = document.getElementById("lightbox-counter");
    const lbPrev = document.getElementById("lightbox-prev");
    const lbNext = document.getElementById("lightbox-next");

    const photos = CONFIG.GALLERY_IMAGES || [];
    if (!grid || !photos.length) return;

    grid.innerHTML = photos
      .map(
        (photo, idx) => `
          <figure
            class="gallery-item gallery-item--${escapeHtml(photo.span || "square")}"
            tabindex="0"
            role="button"
            aria-label="Inspect ${escapeHtml(photo.title)}"
            data-gallery-idx="${idx}"
          >
            <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.title)}" loading="lazy" />
            <figcaption class="gallery-item__overlay">
              <span class="gallery-item__cat">${escapeHtml(photo.category)}</span>
              <h3 class="gallery-item__title">${escapeHtml(photo.title)}</h3>
            </figcaption>
          </figure>
        `
      )
      .join("");

    function showPhoto(index) {
      state.lightboxIndex = (index + photos.length) % photos.length;
      const item = photos[state.lightboxIndex];
      if (!item) return;
      if (lbImg) {
        lbImg.src = item.src;
        lbImg.alt = item.title;
      }
      if (lbCat) lbCat.textContent = item.category;
      if (lbTitle) lbTitle.textContent = item.title;
      if (lbDesc) lbDesc.textContent = item.caption;
      if (lbCounter) lbCounter.textContent = `${state.lightboxIndex + 1} / ${photos.length}`;
    }

    function openLightbox(index) {
      if (!lightbox) return;
      showPhoto(index);
      lightbox.hidden = false;
      document.body.classList.add("is-locked");
    }

    function closeLightbox() {
      if (!lightbox || lightbox.hidden) return;
      lightbox.hidden = true;
      if (lbImg) lbImg.removeAttribute("src");
      document.body.classList.remove("is-locked");
    }

    grid.addEventListener("click", (e) => {
      const card = e.target.closest("[data-gallery-idx]");
      if (!card) return;
      openLightbox(Number(card.dataset.galleryIdx));
    });

    grid.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const card = e.target.closest("[data-gallery-idx]");
      if (!card) return;
      e.preventDefault();
      openLightbox(Number(card.dataset.galleryIdx));
    });

    document.querySelectorAll("[data-lightbox-close]").forEach((el) => {
      el.addEventListener("click", closeLightbox);
    });

    if (lbPrev) lbPrev.addEventListener("click", () => showPhoto(state.lightboxIndex - 1));
    if (lbNext) lbNext.addEventListener("click", () => showPhoto(state.lightboxIndex + 1));

    document.addEventListener("keydown", (e) => {
      if (!lightbox || lightbox.hidden) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") showPhoto(state.lightboxIndex - 1);
      else if (e.key === "ArrowRight") showPhoto(state.lightboxIndex + 1);
    });

    // Touch swipe in Lightbox
    if (lightbox) {
      let touchStartX = 0;
      lightbox.addEventListener(
        "touchstart",
        (e) => {
          touchStartX = e.changedTouches[0].clientX;
        },
        { passive: true }
      );
      lightbox.addEventListener(
        "touchend",
        (e) => {
          const dx = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(dx) > 45) {
            showPhoto(dx > 0 ? state.lightboxIndex - 1 : state.lightboxIndex + 1);
          }
        },
        { passive: true }
      );
    }
  }

  /* ========================================================================
     7. CUSTOMER REVIEWS SLIDER
     ======================================================================== */
  function initReviewsSlider() {
    const track = document.getElementById("reviews-track");
    const dotsWrap = document.getElementById("reviews-dots");
    const prevBtn = document.getElementById("reviews-prev");
    const nextBtn = document.getElementById("reviews-next");
    if (!track || !REVIEWS.length) return;

    track.innerHTML = REVIEWS.map((rev) => {
      const starsMarkup =
        typeof rev.rating === "number" && rev.rating > 0
          ? `<div class="review-slide__stars" aria-label="${rev.rating} out of 5 stars">${"&#9733;".repeat(Math.round(rev.rating))}</div>`
          : `<span class="review-slide__badge">Editable Review Placeholder</span>`;

      return `
        <article class="review-slide">
          ${starsMarkup}
          <blockquote class="review-slide__quote">“${escapeHtml(rev.text)}”</blockquote>
          <p class="review-slide__author">${escapeHtml(rev.author)}</p>
          <p class="review-slide__role">${escapeHtml(rev.role)}</p>
        </article>
      `;
    }).join("");

    if (dotsWrap) {
      dotsWrap.innerHTML = REVIEWS.map(
        (_, i) => `
          <button
            type="button"
            class="slider-dot ${i === 0 ? "is-active" : ""}"
            aria-label="Show review ${i + 1}"
            data-slide="${i}"
          ></button>
        `
      ).join("");
    }

    function goToSlide(index) {
      state.reviewIndex = (index + REVIEWS.length) % REVIEWS.length;
      track.style.transform = `translateX(-${state.reviewIndex * 100}%)`;
      if (dotsWrap) {
        dotsWrap.querySelectorAll(".slider-dot").forEach((dot, i) => {
          dot.classList.toggle("is-active", i === state.reviewIndex);
        });
      }
    }

    if (prevBtn) prevBtn.addEventListener("click", () => goToSlide(state.reviewIndex - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => goToSlide(state.reviewIndex + 1));
    if (dotsWrap) {
      dotsWrap.addEventListener("click", (e) => {
        const dot = e.target.closest(".slider-dot");
        if (!dot) return;
        goToSlide(Number(dot.dataset.slide));
      });
    }

    // Touch swipe support
    let startX = 0;
    track.addEventListener(
      "touchstart",
      (e) => {
        startX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );
    track.addEventListener(
      "touchend",
      (e) => {
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 45) {
          goToSlide(dx > 0 ? state.reviewIndex - 1 : state.reviewIndex + 1);
        }
      },
      { passive: true }
    );
  }

  /* ========================================================================
     8. CONTACT FORM VALIDATION & HONEST WHATSAPP FALLBACK
     ======================================================================== */
  function initContactForm() {
    const form = document.getElementById("contact-form");
    const feedback = document.getElementById("form-feedback");
    if (!form) return;

    function setFieldError(fieldId, errId, msg) {
      const input = document.getElementById(fieldId);
      const err = document.getElementById(errId);
      const wrap = input ? input.closest(".form-field") : null;
      if (err) err.textContent = msg || "";
      if (wrap) wrap.classList.toggle("has-error", Boolean(msg));
      return !msg;
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (feedback) {
        feedback.textContent = "";
        feedback.classList.remove("is-warning");
      }

      const name = (document.getElementById("contact-name").value || "").trim();
      const phone = (document.getElementById("contact-phone").value || "").trim();
      const email = (document.getElementById("contact-email").value || "").trim();
      const message = (document.getElementById("contact-message").value || "").trim();

      const phoneDigits = sanitizePhoneDigits(phone);
      const emailValid = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      const v1 = setFieldError(
        "contact-name",
        "err-name",
        name.length < 2 ? "Please enter your name (at least 2 characters)." : ""
      );
      const v2 = setFieldError(
        "contact-phone",
        "err-phone",
        phoneDigits.length < 10 ? "Please enter a valid 10-digit phone number." : ""
      );
      const v3 = setFieldError(
        "contact-email",
        "err-email",
        !emailValid ? "Please enter a valid email address or leave blank." : ""
      );
      const v4 = setFieldError(
        "contact-message",
        "err-message",
        message.length < 8 ? "Please write a brief message (at least 8 characters)." : ""
      );

      if (!(v1 && v2 && v3 && v4)) return;

      // Option A: Real configured backend endpoint
      if (isRealUrl(CONFIG.FORM_ENDPOINT)) {
        try {
          const resp = await fetch(CONFIG.FORM_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({ name, phone, email, message }),
          });
          if (resp.ok) {
            if (feedback) feedback.textContent = "Thank you! Your inquiry has been received.";
            form.reset();
            return;
          }
          throw new Error("Endpoint error");
        } catch (err) {
          if (feedback) {
            feedback.classList.add("is-warning");
            feedback.textContent =
              "Could not reach the form server right now. Please use the WhatsApp option or visit us in Keonjhar.";
          }
          return;
        }
      }

      // Option B: Configured WhatsApp fallback (no fake success message)
      const waText = `Hello Chai Sutta Bar Keonjhar!\nName: ${name}\nPhone: ${phone}${email ? `\nEmail: ${email}` : ""}\nMessage: ${message}`;
      const waUrl = buildWhatsAppUrl(waText);

      if (waUrl && feedback) {
        feedback.innerHTML = `Your details are validated. <a href="${escapeHtml(
          waUrl
        )}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:700;">Continue to WhatsApp &rarr;</a>`;
        window.open(waUrl, "_blank", "noopener,noreferrer");
        return;
      }

      // Option C: Neither FORM_ENDPOINT nor WHATSAPP_NUMBER configured yet
      if (feedback) {
        feedback.classList.add("is-warning");
        feedback.textContent =
          "Form validation passed! Configure WHATSAPP_NUMBER or FORM_ENDPOINT in js/config.js to deliver inquiries directly.";
      }
    });
  }

  /* ========================================================================
     9. GLOBAL SCROLL ANIMATIONS (GSAP + SCROLLTRIGGER)
     ======================================================================== */
  function initGlobalAnimations() {
    if (
      PREFERS_REDUCED_MOTION ||
      typeof window.gsap === "undefined" ||
      typeof window.ScrollTrigger === "undefined"
    ) {
      return;
    }

    const gsap = window.gsap;

    gsap.utils.toArray(".reveal-up").forEach((el) => {
      gsap.from(el, {
        y: 34,
        opacity: 0,
        duration: 0.85,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 87%",
          once: true,
        },
      });
    });

    gsap.utils.toArray(".reveal-image").forEach((el) => {
      gsap.from(el, {
        scale: 0.92,
        y: 24,
        opacity: 0,
        duration: 0.95,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 86%",
          once: true,
        },
      });
    });

    // About Pillars Stagger
    const aboutPillars = document.querySelectorAll(".about-pillar");
    if (aboutPillars.length) {
      gsap.from(aboutPillars, {
        y: 26,
        opacity: 0,
        duration: 0.7,
        stagger: 0.14,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".about-pillars",
          start: "top 88%",
          once: true,
        },
      });
    }

    // Experience Cards Choreographed Stagger
    const expCards = document.querySelectorAll(".experience-grid .exp-card");
    if (expCards.length) {
      gsap.from(expCards, {
        y: 38,
        scale: 0.96,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".experience-grid",
          start: "top 84%",
          once: true,
        },
      });
    }

    // Gallery Mosaic Staggered Reveal
    const galleryItems = document.querySelectorAll("#gallery-grid .gallery-item");
    if (galleryItems.length) {
      gsap.from(galleryItems, {
        y: 36,
        scale: 0.95,
        opacity: 0,
        duration: 0.8,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: "#gallery-grid",
          start: "top 84%",
          once: true,
        },
      });
    }

    // Location & Contact Detail Rows Stagger
    const locDetails = document.querySelectorAll(".location-detail");
    if (locDetails.length) {
      gsap.from(locDetails, {
        x: -22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.09,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".location-details",
          start: "top 86%",
          once: true,
        },
      });
    }

    const contactFields = document.querySelectorAll("#contact-form .form-field");
    if (contactFields.length) {
      gsap.from(contactFields, {
        y: 20,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: "#contact-form",
          start: "top 85%",
          once: true,
        },
      });
    }

    gsap.utils.toArray("[data-parallax]").forEach((el) => {
      const speed = Number(el.dataset.parallax || 0.08);
      gsap.to(el, {
        yPercent: -speed * 100,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    });

    const footer = document.getElementById("site-footer");
    if (footer) {
      gsap.from(".footer__grid > div", {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: footer,
          start: "top 90%",
          once: true,
        },
      });
    }
  }

  /* ========================================================================
     10. BOOTSTRAP
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    if (typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined") {
      window.gsap.registerPlugin(window.ScrollTrigger);
    }

    hydrateBrandAndBusiness();
    initMenu();
    initGallery();
    initReviewsSlider();
    initContactForm();
    initHeroResponsiveWatcher();
    initNavbar();
    initGlobalAnimations();

    initPreloader(() => {
      if (window.ScrollTrigger) {
        window.ScrollTrigger.refresh();
      }
    });
  });
})();
