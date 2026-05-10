(function () {
  var demoFallbackShown = false;

  function showDemoFallback(message) {
    if (demoFallbackShown) return;
    demoFallbackShown = true;
    var el = document.getElementById("sp-toast");
    var msg = document.getElementById("sp-msg");
    var sub = document.getElementById("sp-sub");
    if (!el || !msg || !sub) return;
    msg.textContent = message || "Demo recovered.";
    sub.textContent = "If anything looks off, open Watch and continue the investor walkthrough.";
    el.style.transform = "translateX(0)";
    setTimeout(function () {
      el.style.transform = "translateX(-120%)";
      demoFallbackShown = false;
    }, 5200);
  }

  window.addEventListener("error", function () {
    showDemoFallback("Lightshop caught a demo hiccup.");
  });
  window.addEventListener("unhandledrejection", function () {
    showDemoFallback("Lightshop caught a demo hiccup.");
  });

  function safeParse(raw, fallback) {
    try {
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }
  function safeLocalGet(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw == null ? fallback : raw;
    } catch (err) {
      console.warn("Could not read " + key + ":", err);
      return fallback;
    }
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeEmail(email) {
    return String(email || "").trim().toLowerCase();
  }

  function slugFollowKey(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function handleVariants(h) {
    var raw = String(h || "").trim();
    if (!raw) return { withAt: "", noAt: "", slug: "" };
    var noAt = raw.charAt(0) === "@" ? raw.slice(1) : raw;
    var withAt = raw.charAt(0) === "@" ? raw : "@" + noAt;
    return { withAt: withAt.toLowerCase(), noAt: noAt.toLowerCase(), slug: slugFollowKey(noAt) };
  }

  function followIdMatchesStored(storedId, candidate) {
    var a = String(storedId || "").trim();
    var b = String(candidate || "").trim();
    if (!a || !b) return false;
    if (a === b) return true;
    if (a.toLowerCase() === b.toLowerCase()) return true;
    var va = handleVariants(a);
    var vb = handleVariants(b);
    if (va.withAt && vb.withAt && va.withAt === vb.withAt) return true;
    if (va.noAt && vb.noAt && va.noAt === vb.noAt) return true;
    if (va.slug && vb.slug && va.slug === vb.slug) return true;
    if (va.slug && b.toLowerCase() === va.slug) return true;
    if (vb.slug && a.toLowerCase() === vb.slug) return true;
    return false;
  }

  var cur = null;
  var inited = {};
  var USERS = safeParse(safeLocalGet("dl_users", "{}"), {});
  var SESSION = safeParse(safeLocalGet("dl_session", "null"), null);

  var ALL_HOSTS = [
    { id: "cr", name: "Casey Rivera", handle: "@caseystyle", initials: "CR", color: "#E85D4C", cat: "Footwear · Fashion", bio: "Sneakerhead & streetwear curator. Exclusive drops every Tue & Fri.", followers: "84K", rating: "4.9", live: true, viewers: "1.2K", streamTitle: "Air Trainer Pro — Summer Drop" },
    { id: "mr", name: "Maya R.", handle: "@mayaglows", initials: "MR", color: "#a80000", cat: "Beauty · Skincare", bio: "Beauty editor turned creator. Honest reviews, zero fluff.", followers: "62K", rating: "4.8", live: true, viewers: "890", streamTitle: "Glow Up Kit — Limited Edition" },
    { id: "dl", name: "Dev L.", handle: "@devplays", initials: "DL", color: "#A84338", cat: "Music · Gear", bio: "Guitarist & gear collector. Vintage instruments, modern deals.", followers: "38K", rating: "4.7", live: true, viewers: "567", streamTitle: "Vintage Fender Collection" },
    { id: "sc", name: "Sofia C.", handle: "@sofiacozy", initials: "SC", color: "#A84338", cat: "Home · Decor", bio: "Interior stylist sharing curated home finds.", followers: "51K", rating: "4.9", live: false, viewers: "--", streamTitle: "" },
    { id: "rm", name: "Ryan M.", handle: "@ryanlifts", initials: "RM", color: "#6a0000", cat: "Fitness · Nutrition", bio: "NASM-certified trainer. Real gear, real results.", followers: "29K", rating: "4.8", live: false, viewers: "--", streamTitle: "" },
    { id: "ll", name: "Lena L.", handle: "@lenapaints", initials: "LL", color: "#900007", cat: "Art · Prints", bio: "Artist & printmaker. Watch me create, then buy the original.", followers: "22K", rating: "5.0", live: false, viewers: "--", streamTitle: "" }
  ];

  function persistLocalJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.warn("Could not save " + key + ":", err);
      return false;
    }
  }
  function saveUsers() { return persistLocalJson("dl_users", USERS); }
  function saveSession() { return persistLocalJson("dl_session", SESSION); }
  (function migrateHostIds() {
    var changed = false;
    Object.keys(USERS).forEach(function (email) {
      var u = USERS[email];
      if (!u || !u.following) return;
      var ix = u.following.indexOf("jk");
      if (ix === -1) return;
      u.following.splice(ix, 1);
      if (u.following.indexOf("cr") === -1) u.following.push("cr");
      changed = true;
    });
    if (changed) saveUsers();
  })();
  Object.defineProperty(window, "USERS", {
    get: function () { return USERS; },
    set: function (v) { USERS = v || {}; }
  });
  Object.defineProperty(window, "SESSION", {
    get: function () { return SESSION; },
    set: function (v) { SESSION = v; }
  });
  window.saveUsers = saveUsers;
  window.saveSession = saveSession;
  window.ALL_HOSTS = ALL_HOSTS;

  function setMetaContent(nameOrProp, content, useProperty) {
    if (!content) return;
    var sel = useProperty
      ? 'meta[property="' + nameOrProp.replace(/"/g, "") + '"]'
      : 'meta[name="' + nameOrProp.replace(/"/g, "") + '"]';
    var el = document.head.querySelector(sel);
    if (!el) {
      el = document.createElement("meta");
      if (useProperty) el.setAttribute("property", nameOrProp);
      else el.setAttribute("name", nameOrProp);
      document.head.appendChild(el);
    }
    el.setAttribute("content", content);
  }

  function applyPublishSettings() {
    var P = window.LIGHTSHOP_PUBLISH || window.DROPLIVE_PUBLISH || {};
    var site = String(P.siteUrl || "").replace(/\/$/, "");
    var path = String(P.indexPath || "/lightshop.html");
    if (path.charAt(0) !== "/") path = "/" + path;
    var ogPath = String(P.ogImagePath || "/og-image.svg");
    if (ogPath.charAt(0) !== "/") ogPath = "/" + ogPath;
    var fullPageUrl = site ? site + path : "";
    var fullOgImage = site ? site + ogPath : "";

    if (site) {
      var canon = document.head.querySelector('link[rel="canonical"]');
      if (!canon) {
        canon = document.createElement("link");
        canon.rel = "canonical";
        document.head.appendChild(canon);
      }
      canon.href = fullPageUrl;
      setMetaContent("og:url", fullPageUrl, true);
      if (fullOgImage) {
        setMetaContent("og:image", fullOgImage, true);
        setMetaContent("twitter:image", fullOgImage, false);
      }
    }

    var domain = String(P.plausibleDomain || "").trim();
    if (domain && !document.querySelector('script[data-domain][src*="plausible"]')) {
      var s = document.createElement("script");
      s.defer = true;
      s.setAttribute("data-domain", domain);
      s.src = String(P.plausibleSrc || "https://plausible.io/js/script.js");
      document.head.appendChild(s);
    }

    var mail = String(P.supportEmail || "support@lightshop.com").trim().replace(/^mailto:/i, "");
    var bs = document.getElementById("bar-support");
    if (bs && mail) bs.setAttribute("href", "mailto:" + mail);

    var ban = document.getElementById("publish-demo-banner");
    if (ban) {
      if (P.showDemoBanner === false) {
        ban.style.display = "none";
        document.body.style.paddingBottom = "";
      } else {
        ban.style.display = "flex";
        document.body.style.paddingBottom = "52px";
      }
    }
  }

  var LS_PAGE_SEO = {
    home: {
      title: "Lightshop — live shopping with real people",
      desc: "Browse live. Ask questions, react, and buy from online sellers—the way you would in a real store."
    },
    watch: {
      title: "Watch live — Lightshop",
      desc: "Browse live streams by category, skim tiles, and shop with creators in real time."
    },
    lightning: {
      title: "Lightning Round — Lightshop",
      desc: "100 sellers, 3-minute rounds—a fast grid of live shops. Free to apply; spots are random."
    },
    golden: {
      title: "Golden Round — Lightshop",
      desc: "50 sellers, 2-minute rounds with −20% off at 30 seconds left. Free to apply; spots are random."
    },
    following: {
      title: "Following — Lightshop",
      desc: "Creators you follow and when they go live."
    },
    history: {
      title: "Order history — Lightshop",
      desc: "Purchases you made from live streams (demo data in this browser)."
    },
    sell: {
      title: "Seller dashboard — Lightshop",
      desc: "List products, go live, apply for Lightning and Golden, and manage your shop (demo)."
    },
    creator: {
      title: "Creator — Lightshop",
      desc: "Live shop profile, schedule, and storefront."
    },
    help: {
      title: "Help & FAQ — Lightshop",
      desc: "Watch vs Lightning vs Golden, seller camera tips, Stripe checkout setup, and local file tips."
    },
    about: {
      title: "About — Lightshop",
      desc: "Our story: live shopping with real people."
    },
    privacy: {
      title: "Privacy Policy — Lightshop",
      desc: "How Lightshop handles data in this demo and what production would extend."
    },
    terms: {
      title: "Terms — Lightshop",
      desc: "Terms of use for Lightshop."
    },
    careers: {
      title: "Careers — Lightshop",
      desc: "Jobs at Lightshop."
    }
  };

  function applyPageSeo(pageId) {
    try {
      var m = LS_PAGE_SEO[pageId] || LS_PAGE_SEO.home;
      document.title = m.title;
      setMetaContent("description", m.desc, false);
      setMetaContent("og:title", m.title, true);
      setMetaContent("og:description", m.desc, true);
      setMetaContent("twitter:title", m.title, false);
      setMetaContent("twitter:description", m.desc, false);
      var P = window.LIGHTSHOP_PUBLISH || {};
      var site = String(P.siteUrl || "").replace(/\/$/, "");
      var path = String(P.indexPath || "/lightshop.html");
      if (path.charAt(0) !== "/") path = "/" + path;
      if (site) {
        var slug = pageId === "home" ? "" : "#" + pageId;
        setMetaContent("og:url", site + path + slug, true);
      }
    } catch (_) {}
  }

  var sellerMediaStream = null;

  function stopSellerLiveCamera(skipHudRefresh) {
    var skipHud = skipHudRefresh === true;
    var video = document.getElementById("wt-live-video");
    var bg = document.getElementById("wt-bg");
    var errEl = document.getElementById("wt-camera-err");
    var startBtn = document.getElementById("wt-start-camera-btn");
    var stopBtn = document.getElementById("wt-camera-stop");
    var player = document.querySelector("#p-watch .wt-player");
    if (sellerMediaStream) {
      sellerMediaStream.getTracks().forEach(function (t) { t.stop(); });
      sellerMediaStream = null;
    }
    if (video) {
      video.srcObject = null;
      video.style.display = "none";
    }
    if (bg) bg.style.display = "";
    window.__dropliveCameraOn = false;
    window.__dropliveSellerLive = false;
    if (player) player.classList.remove("wt-seller-live");
    if (errEl) {
      errEl.textContent = "";
      errEl.style.display = "none";
    }
    if (startBtn) {
      startBtn.style.display = "";
      startBtn.disabled = false;
    }
    if (stopBtn) stopBtn.style.display = "none";
    if (!skipHud && typeof window.wtUnregisterSellerLiveStream === "function") {
      window.wtUnregisterSellerLiveStream();
    }
    if (!skipHud && typeof window.wtLoadIdx === "function" && window.wtStreams && window.wtStreams.length) {
      window.wtLoadIdx(typeof window.wtIdx === "number" ? window.wtIdx : 0);
    }
  }

  function sellerNameToInitials(name) {
    var parts = String(name || "You").trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "ME";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function applySellerLiveHud() {
    var player = document.querySelector("#p-watch .wt-player");
    if (player) player.classList.add("wt-seller-live");
    var sess = window.SESSION;
    var users = window.USERS;
    var u = sess && users && users[sess.email];
    var nameEl = document.getElementById("wt-name");
    var av = document.getElementById("wt-av");
    var vw = document.getElementById("wt-viewers");
    var pill = document.getElementById("wt-pill");
    var prodEl = document.getElementById("wt-prod");
    var emEl = document.getElementById("wt-emoji");
    var priceEl = document.getElementById("wt-price");
    if (!u) {
      if (nameEl) nameEl.textContent = "You · Live";
      if (av) {
        av.textContent = "YOU";
        av.style.background = "#E85D4C";
      }
      if (vw) vw.textContent = "Camera preview (sign in to show your shop name)";
      if (pill) pill.textContent = "Your preview";
      if (prodEl) prodEl.textContent = "Your spotlight";
      if (emEl) emEl.textContent = "YOU";
      if (priceEl) priceEl.textContent = "—";
      return;
    }
    ensureSellerForUser(u);
    var lm = u.seller.liveMeta || {};
    var prods = (u.seller && u.seller.products) || [];
    var pinId = lm.productId;
    var p0 = null;
    var j;
    if (pinId != null) {
      for (j = 0; j < prods.length; j++) {
        if (prods[j].id == pinId) {
          p0 = prods[j];
          break;
        }
      }
    }
    if (!p0) p0 = prods[0];
    var titleBit = (lm.streamTitle && String(lm.streamTitle).trim()) ? String(lm.streamTitle).trim() : "Live";
    if (nameEl) nameEl.textContent = u.name + " · " + titleBit;
    if (av) {
      av.textContent = sellerNameToInitials(u.name);
      av.style.background = "#E85D4C";
    }
    if (vw) vw.textContent = "You're on camera — this is your preview (demo viewers below are sample data)";
    if (pill) pill.textContent = "You're live";
    if (p0) {
      if (prodEl) prodEl.textContent = p0.name;
      if (emEl) emEl.textContent = (p0.emoji && String(p0.emoji).trim()) ? String(p0.emoji).trim().slice(0, 3) : sellerNameToInitials(u.name);
      if (priceEl) priceEl.textContent = "$" + Number(p0.price).toFixed(2);
    } else {
      if (prodEl) prodEl.textContent = "No product listed yet";
      if (emEl) emEl.textContent = sellerNameToInitials(u.name);
      if (priceEl) priceEl.textContent = "Add one in Sell";
    }
  }

  function startSellerLiveCamera() {
    var video = document.getElementById("wt-live-video");
    var bg = document.getElementById("wt-bg");
    var errEl = document.getElementById("wt-camera-err");
    var startBtn = document.getElementById("wt-start-camera-btn");
    var stopBtn = document.getElementById("wt-camera-stop");
    if (!video) return;
    var fileProto = typeof location !== "undefined" && location.protocol === "file:";
    var insecure = typeof window !== "undefined" && window.isSecureContext === false;
    if (fileProto || insecure) {
      if (errEl) {
        errEl.innerHTML = "The camera does not work with <code style=\"background:rgba(0,0,0,0.25);padding:2px 6px;border-radius:4px;\">file://</code> URLs. Publish or run a local static server (e.g. <code style=\"background:rgba(0,0,0,0.25);padding:2px 6px;border-radius:4px;\">python3 -m http.server</code> in this folder), open the site over <strong>http://localhost</strong> or <strong>https</strong>, then allow camera access.";
        errEl.style.display = "block";
      }
      window.__dropliveSellerLive = false;
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (errEl) {
        errEl.textContent = "Camera is not available (use https or http://localhost, and a current browser).";
        errEl.style.display = "block";
      }
      window.__dropliveSellerLive = false;
      return;
    }
    if (errEl) errEl.style.display = "none";
    if (startBtn) startBtn.disabled = true;
    var gUM = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    function onStream(stream) {
      if (sellerMediaStream) {
        sellerMediaStream.getTracks().forEach(function (t) { t.stop(); });
      }
      sellerMediaStream = stream;
      video.srcObject = stream;
      video.style.display = "block";
      video.muted = true;
      if (bg) bg.style.display = "none";
      window.__dropliveCameraOn = true;
      if (window.__dropliveSellerLive) applySellerLiveHud();
      if (startBtn) {
        startBtn.style.display = "none";
        startBtn.disabled = false;
      }
      if (stopBtn) stopBtn.style.display = "";
      var playP = video.play();
      if (playP && typeof playP.catch === "function") {
        playP.catch(function () {});
      }
      return playP;
    }
    function onFail(e) {
      if (startBtn) startBtn.disabled = false;
      window.__dropliveSellerLive = false;
      var name = e && e.name;
      var msg = "Could not start camera.";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        msg = "Camera or microphone access was blocked. Click the lock icon in the address bar, allow camera and mic, then try again.";
      } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        msg = "No camera or microphone was found.";
      } else if (name === "NotReadableError" || name === "TrackStartError") {
        msg = "Camera or mic is busy or unavailable. Close other apps using them and try again.";
      } else if (name === "OverconstrainedError") {
        msg = "Could not match camera settings — try an external webcam or update your browser.";
      }
      if (errEl) {
        errEl.textContent = msg;
        errEl.style.display = "block";
      }
    }
    gUM({ video: { facingMode: { ideal: "user" } }, audio: true })
      .catch(function () {
        return gUM({ video: true, audio: true });
      })
      .catch(function () {
        return gUM({ video: true, audio: false });
      })
      .then(function (stream) {
        return onStream(stream);
      })
      .catch(onFail);
  }

  function goLiveWithCamera() {
    if (typeof window.lsPersistBroadcastPrefs === "function") window.lsPersistBroadcastPrefs();
    window.__dropliveSellerLive = true;
    go("watch");
    setTimeout(function () {
      var ix = typeof window.wtRegisterSellerLiveStream === "function" ? window.wtRegisterSellerLiveStream() : -1;
      if (ix >= 0 && typeof window.wtPickStream === "function") window.wtPickStream(ix);
      else if (typeof window.wtPickStream === "function") window.wtPickStream(typeof window.wtIdx === "number" ? window.wtIdx : 0);
      startSellerLiveCamera();
    }, 600);
  }

  function lsPinProductAndGoLive(productId) {
    if (SESSION && USERS[SESSION.email]) {
      var u = USERS[SESSION.email];
      ensureSellerForUser(u);
      if (!u.seller.liveMeta) u.seller.liveMeta = { category: "New & Emerging", streamTitle: "", productId: null };
      u.seller.liveMeta.productId = productId;
      saveUsers();
    }
    goLiveWithCamera();
  }

  function readWatchCategoryFromHash() {
    var raw = (window.location && window.location.hash ? window.location.hash : "").replace(/^#/, "");
    if (!raw) return "";
    var match = raw.match(/(?:^|&)cat=([^&]+)/);
    if (!match || !match[1]) return "";
    try {
      return decodeURIComponent(match[1].replace(/\+/g, " ")).trim();
    } catch (_) {
      return "";
    }
  }

  function readWatchStreamIdFromHash() {
    var raw = (window.location && window.location.hash ? window.location.hash : "").replace(/^#/, "");
    if (!raw) return "";
    var match = raw.match(/(?:^|&)stream=([^&]+)/);
    if (!match || !match[1]) return "";
    try {
      return decodeURIComponent(match[1].replace(/\+/g, " ")).trim();
    } catch (_) {
      return "";
    }
  }

  function applyWatchStreamFromHash(streamId) {
    var id = String(streamId || "").trim();
    if (!id || !window.wtStreams || !window.wtStreams.length) return;
    var idx = -1;
    for (var i = 0; i < window.wtStreams.length; i++) {
      if (window.wtStreams[i].id === id) {
        idx = i;
        break;
      }
    }
    if (idx < 0) {
      var sm = /^s(\d+)$/.exec(id);
      if (sm) {
        var ix = parseInt(sm[1], 10);
        if (window.wtStreams[ix]) idx = ix;
      }
    }
    if (idx >= 0 && typeof window.wtPickStream === "function") {
      window.wtPickStream(idx);
    }
  }

  function openWatchCategory(cat) {
    var c = String(cat || "").trim();
    try {
      var qs = location.search || "";
      var h = c ? "#cat=" + encodeURIComponent(c) : "";
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", location.pathname + qs + h);
      } else if (c) {
        location.hash = "cat=" + encodeURIComponent(c);
      }
    } catch (_) {}
    go("watch");
  }

  function openWatchStreamById(id) {
    var sid = String(id || "").trim();
    try {
      var qs = location.search || "";
      var h = sid ? "#stream=" + encodeURIComponent(sid) : "";
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", location.pathname + qs + h);
      } else if (sid) {
        location.hash = "stream=" + encodeURIComponent(sid);
      }
    } catch (_) {}
    go("watch");
  }

  function readCreatorIdFromHash() {
    var raw = (window.location && window.location.hash ? window.location.hash : "").replace(/^#/, "");
    if (!raw) return "";
    var match = raw.match(/(?:^|&)creator=([^&]+)/);
    if (!match || !match[1]) return "";
    try {
      return decodeURIComponent(match[1].replace(/\+/g, " ")).trim();
    } catch (_) {
      return "";
    }
  }

  function ensureWatchScriptsInjected() {
    if (window.__wtWatchBooted) return;
    var wEl = document.getElementById("p-watch");
    if (!wEl) return;
    var s0 = wEl.querySelector("script");
    if (s0) {
      var ns = document.createElement("script");
      ns.textContent = s0.textContent;
      document.body.appendChild(ns);
    }
    inited.watch = true;
  }

  function go(page) {
    var el = document.getElementById("p-" + page);
    if (!el) {
      console.warn("No page: " + page);
      return;
    }
    var prevPage = cur;
    if (prevPage === "creator" && page !== "creator") {
      try {
        sessionStorage.removeItem("ls_creator_back");
        sessionStorage.removeItem("ls_creator_tile");
      } catch (_) {}
      try {
        var rawH = (location.hash || "").replace(/^#/, "");
        if (rawH.indexOf("creator=") !== -1) {
          var hparts = rawH.split("&").filter(function (p) { return p.trim().indexOf("creator=") !== 0; });
          var newH = hparts.length ? "#" + hparts.join("&") : "";
          if (window.history && window.history.replaceState) {
            window.history.replaceState(null, "", location.pathname + location.search + newH);
          }
        }
      } catch (_) {}
      if (window.__lsDocTitleBase) document.title = window.__lsDocTitleBase;
    }
    if (page === "lightning" || page === "golden" || page === "creator") {
      ensureWatchScriptsInjected();
    }
    if (cur === "lightning" && page !== "lightning" && typeof window.__lrStopPageTimers === "function") {
      window.__lrStopPageTimers();
    }
    if (cur === "golden" && page !== "golden" && typeof window.__grStopPageTimers === "function") {
      window.__grStopPageTimers();
    }
    if (cur === "watch" && page !== "watch") {
      if (typeof window.__wtStopPageTimers === "function") window.__wtStopPageTimers();
      stopSellerLiveCamera();
      if (page !== "creator" && typeof window.miniPipShow === "function") window.miniPipShow();
    }
    if (page === "watch" && typeof window.miniPipHide === "function") {
      window.miniPipHide();
    }
    if (page === "creator" && typeof window.miniPipHide === "function") {
      window.miniPipHide();
    }
    if (cur) {
      var old = document.getElementById("p-" + cur);
      if (old) old.style.display = "none";
      var otb = document.getElementById("tb-" + cur);
      if (otb) otb.classList.remove("on");
    }
    el.style.display = el.getAttribute("data-ls-display") || "";
    cur = page;
    try {
      document.documentElement.setAttribute("data-ls-page", page);
    } catch (_) {}
    if (page === "home") {
      try {
        if (window.history && window.history.replaceState) {
          var qs = location.search || "";
          window.history.replaceState(null, "", location.pathname + qs);
        }
      } catch (_) {}
      try {
        if (typeof window.lsApplyHomePrism === "function") {
          requestAnimationFrame(function () {
            window.lsApplyHomePrism();
          });
        }
      } catch (_) {}
    }
    var tb = document.getElementById("tb-" + page);
    if (tb) tb.classList.add("on");
    window.scrollTo(0, 0);
    if (!inited[page]) {
      inited[page] = true;
      el.querySelectorAll("script").forEach(function (s) {
        var ns = document.createElement("script");
        ns.textContent = s.textContent;
        s.parentNode.replaceChild(ns, s);
      });
    }
    if (page === "following") {
      folShowSkeleton();
      requestAnimationFrame(function () {
        renderFollowing();
      });
    }
    if (page === "sell") renderSell();
    if (page === "history") {
      histShowSkeleton();
      requestAnimationFrame(function () {
        renderHistory();
      });
    }
    if (page === "lightning" && typeof window.__lrResumePageTimers === "function") {
      window.__lrResumePageTimers();
    }
    if (page === "golden" && typeof window.__grResumePageTimers === "function") {
      window.__grResumePageTimers();
    }
    if (page === "watch" && typeof window.__wtResumePageTimers === "function") {
      window.__wtResumePageTimers();
    }
    if (page === "watch") {
      var pendingQS = window.__lsPendingWatchSearch;
      if (pendingQS !== undefined && pendingQS !== null) {
        flushPendingWatchSearch();
      } else if (typeof window.wtSetCategory === "function") {
        var catFromHash2 = readWatchCategoryFromHash();
        if (catFromHash2) window.wtSetCategory(catFromHash2);
        else window.wtSetCategory("All");
        var streamFromHash2 = readWatchStreamIdFromHash();
        if (streamFromHash2) {
          applyWatchStreamFromHash(streamFromHash2);
        }
      }
    }
    if (page === "lightning" && typeof window.lrRefreshPoolNote === "function") {
      window.lrRefreshPoolNote();
    }
    if (page === "creator" && typeof window.__refreshCreatorPage === "function") {
      window.__refreshCreatorPage();
    }
    window.LIGHTSHOP_PAGE = page;
    syncFollowButtons();
    applyPageSeo(page);
  }

  function folShowSkeleton() {
    var fel = document.getElementById("fol-content");
    if (!fel) return;
    var cards = "";
    for (var i = 0; i < 6; i++) cards += '<div class="ls-fol-skel-card"></div>';
    fel.innerHTML = '<div class="ls-fol-skel-grid" aria-busy="true">' + cards + "</div>";
  }

  function histShowSkeleton() {
    var hel = document.getElementById("hist-content");
    if (!hel) return;
    var rows = "";
    for (var j = 0; j < 6; j++) rows += '<div class="ls-hist-skel-row"></div>';
    hel.innerHTML = '<div class="ls-hist-skel-stack" aria-busy="true">' + rows + "</div>";
  }

  var authMode = "login";
  var pendingUpcomingNotify = null;
  function openAuth(mode) {
    authMode = mode || "login";
    switchTab(authMode);
    var ov = document.getElementById("auth-overlay");
    if (!ov) return;
    ov.style.display = "flex";
    setTimeout(function () { var inp = document.getElementById("inp-email"); if (inp) inp.focus(); }, 100);
  }
  function closeAuth() {
    var ov = document.getElementById("auth-overlay");
    if (ov) ov.style.display = "none";
    var err = document.getElementById("auth-error");
    if (err) err.style.display = "none";
    ["inp-email", "inp-pass", "inp-name"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = "";
    });
  }
  function switchTab(mode) {
    authMode = mode;
    var isSignup = mode === "signup";
    var t = document.getElementById("auth-title");
    if (t) t.textContent = isSignup ? "Create your account" : "Welcome back";
    var s = document.getElementById("auth-sub");
    if (s) s.textContent = isSignup ? "Join millions of live shoppers" : "Sign in to see your followed creators";
    var sb = document.getElementById("auth-submit-btn");
    if (sb) sb.textContent = isSignup ? "Create account" : "Sign in";
    var snr = document.getElementById("signup-name-row");
    if (snr) snr.style.display = isSignup ? "block" : "none";
    var st = document.getElementById("signup-terms");
    if (st) st.style.display = isSignup ? "block" : "none";
    var tl = document.getElementById("tab-login");
    if (tl) {
      tl.classList.toggle("is-active", !isSignup);
    }
    var ts = document.getElementById("tab-signup");
    if (ts) {
      ts.classList.toggle("is-active", isSignup);
    }
    var ae = document.getElementById("auth-error");
    if (ae) ae.style.display = "none";
  }
  function submitAuth() {
    var emailEl = document.getElementById("inp-email");
    var passEl = document.getElementById("inp-pass");
    var nameEl = document.getElementById("inp-name");
    if (!emailEl || !passEl || !nameEl) { showErr("Sign-in form is not ready. Refresh and try again."); return; }
    var email = normalizeEmail(emailEl.value);
    var pass = passEl.value;
    var name = nameEl.value.trim();
    if (!email || !pass) { showErr("Please fill in all fields."); return; }
    if (!email.includes("@")) { showErr("Enter a valid email address."); return; }
    if (pass.length < 4) { showErr("Password must be at least 4 characters."); return; }
    if (authMode === "signup") {
      if (!name) { showErr("Please enter your name."); return; }
      if (USERS[email]) { showErr("An account with that email already exists."); return; }
      USERS[email] = { name: name, pass: pass, following: [], createdAt: Date.now() };
      if (!saveUsers()) {
        delete USERS[email];
        showErr("Could not save this account in your browser. Check storage settings and try again.");
        return;
      }
      SESSION = { email: email };
      if (!saveSession()) {
        SESSION = null;
        showErr("Could not save your session in this browser. Check storage settings and try again.");
        return;
      }
      closeAuth();
      onLogin();
      completePendingUpcomingNotify();
    } else {
      var u = USERS[email];
      if (!u || u.pass !== pass) { showErr("Incorrect email or password."); return; }
      SESSION = { email: email };
      if (!saveSession()) {
        SESSION = null;
        showErr("Could not save your session in this browser. Check storage settings and try again.");
        return;
      }
      closeAuth();
      onLogin();
      completePendingUpcomingNotify();
    }
  }
  function showErr(msg) {
    var el = document.getElementById("auth-error");
    if (!el) return;
    el.textContent = msg;
    el.style.display = "block";
  }
  function onLogin(skipNav) {
    if (!SESSION || !USERS[SESSION.email]) return;
    var u = USERS[SESSION.email];
    var nameEl = document.getElementById("bar-user-name");
    var avEl = document.getElementById("bar-user-av");
    if (nameEl) nameEl.textContent = u.name;
    if (avEl) avEl.textContent = sellerNameToInitials(u.name);
    var barUser = document.getElementById("bar-user");
    if (barUser) barUser.style.display = "inline-flex";
    var ba = document.getElementById("bar-auth-btn");
    if (ba) ba.style.display = "none";
    var bl = document.getElementById("bar-logout-btn");
    if (bl) bl.style.display = "inline-block";
    // Following / History tabs are always visible; their pages handle the
    // logged-out state with a sign-in prompt.
    ["tb-dashboard"].forEach(function (id) {
      var el = document.getElementById(id); if (el) el.style.display = "none";
    });
    syncFollowButtons();
    if (typeof window.lrRefreshApplyBtn === "function") window.lrRefreshApplyBtn();
    if (typeof window.grRefreshApplyBtn === "function") window.grRefreshApplyBtn();
    if (!skipNav) {
      if (peekSellRoundFocusKind()) {
        go("sell");
        return;
      }
      go("following");
    }
  }
  function openAccount() {
    if (!SESSION || !USERS[SESSION.email]) {
      if (typeof openAuth === "function") openAuth("login");
      return;
    }
    var u = USERS[SESSION.email];
    var ov = document.getElementById("account-overlay");
    if (!ov) return;
    var av = document.getElementById("acct-av");
    if (av) av.textContent = sellerNameToInitials(u.name);
    var nm = document.getElementById("acct-name");
    if (nm) nm.textContent = u.name || "Your account";
    var em = document.getElementById("acct-email");
    if (em) em.textContent = SESSION.email;
    var pn = document.getElementById("acct-p-name");
    if (pn) pn.textContent = u.name || "—";
    var pe = document.getElementById("acct-p-email");
    if (pe) pe.textContent = SESSION.email;
    var ps = document.getElementById("acct-p-since");
    if (ps) {
      if (u.createdAt) {
        ps.textContent = new Date(u.createdAt).toLocaleDateString();
      } else {
        ps.textContent = "—";
      }
    }
    var followingCount = (u.following || []).length;
    var orders = (u.history || []).filter(function (h) { return h.type === "purchase"; }).length;
    var products = (u.seller && u.seller.products && u.seller.products.length) || 0;
    var catsFollowed = (u.followedCategories || []).length;
    var sf = document.getElementById("acct-stat-following"); if (sf) sf.textContent = followingCount;
    var so = document.getElementById("acct-stat-orders"); if (so) so.textContent = orders;
    var sp = document.getElementById("acct-stat-products"); if (sp) sp.textContent = products;
    var scats = document.getElementById("acct-stat-cats"); if (scats) scats.textContent = catsFollowed;

    var lrWrap = document.getElementById("acct-p-lightning-wrap");
    var lrTxt = document.getElementById("acct-p-lightning");
    var grWrap = document.getElementById("acct-p-golden-wrap");
    var grTxt = document.getElementById("acct-p-golden");
    var appliedLabel = "Applied";
    if (u.seller && u.seller.lightningApplication) {
      if (lrWrap) lrWrap.style.display = "";
      if (lrTxt) lrTxt.textContent = appliedLabel;
    } else if (lrWrap) {
      lrWrap.style.display = "none";
    }
    if (u.seller && u.seller.goldenApplication) {
      if (grWrap) grWrap.style.display = "";
      if (grTxt) grTxt.textContent = appliedLabel;
    } else if (grWrap) {
      grWrap.style.display = "none";
    }

    var sb = document.getElementById("acct-seller-block");
    if (u.seller) {
      if (sb) sb.style.display = "";
      var ss = document.getElementById("acct-s-store");
      if (ss) ss.textContent = u.seller.store || (u.name + "'s live shop");
      var scw = document.getElementById("acct-s-cat-wrap");
      var sc = document.getElementById("acct-s-cat");
      if (u.seller.cat) {
        if (scw) scw.style.display = "";
        if (sc) sc.textContent = u.seller.cat;
      } else if (scw) {
        scw.style.display = "none";
      }
    } else if (sb) {
      sb.style.display = "none";
    }

    ov.style.display = "flex";
  }

  function closeAccount() {
    var ov = document.getElementById("account-overlay");
    if (ov) ov.style.display = "none";
  }

  function logout() {
    SESSION = null;
    try {
      localStorage.removeItem("dl_session");
    } catch (err) {
      console.warn("Could not clear session:", err);
    }
    var bu = document.getElementById("bar-user");
    if (bu) bu.style.display = "none";
    var ba = document.getElementById("bar-auth-btn");
    if (ba) ba.style.display = "inline-block";
    var bl = document.getElementById("bar-logout-btn");
    if (bl) bl.style.display = "none";
    // Following / History tabs stay visible on logout too; their pages will
    // show the signed-out empty state with a sign-in CTA.
    syncFollowButtons();
    if (typeof window.lrRefreshApplyBtn === "function") window.lrRefreshApplyBtn();
    if (typeof window.grRefreshApplyBtn === "function") window.grRefreshApplyBtn();
    go("home");
  }

  var checkoutContext = null;
  var CHECKOUT_SHIP_FEE = 5.99;
  var CHECKOUT_SKU_BY_ITEM = {
    "air-trainer-pro": "air-trainer-pro",
    "glow-up-kit": "glow-up-kit",
    "vintage-fender": "vintage-fender",
    "vintage-fender-collection": "vintage-fender",
    "linen-throw-bundle": "linen-throw-bundle",
    "magsafe-stand-pro": "magsafe-stand-pro",
    "artisan-kitchen-set": "artisan-kitchen-set",
    "limited-linocut": "limited-linocut",
    "home-gym-kit": "home-gym-kit",
    "home-gym-starter-kit": "home-gym-kit",
    "stacking-ring-set": "stacking-ring-set",
    "ultralight-daypack": "ultralight-daypack",
    "eco-toy-set": "eco-toy-set",
    "eco-wooden-toy-set": "eco-toy-set",
    "coffee-bundle": "coffee-bundle",
    "monstera-trio": "monstera-trio",
    "rare-monstera-trio": "monstera-trio",
    "calm-ritual-set": "calm-ritual-set",
    "signed-debut-novel": "signed-debut-novel",
    "signed-debut-north-of-here": "signed-debut-novel",
    "organic-treat-vault": "organic-treat-vault",
    "organic-treat-vault-toy": "organic-treat-vault",
    "carbon-steel-chef-knife": "carbon-steel-chef-knife",
    "rpg-starter-chest": "rpg-starter-chest",
    "rpg-starter-chest-deluxe": "rpg-starter-chest",
    "letterpress-notebook-trio": "letterpress-notebook-trio",
    "candle-trio": "candle-trio",
    "candle-trio-ember-fig": "candle-trio",
    "recovery-ritual-kit": "recovery-ritual-kit",
    "detailing-starter-pack": "detailing-starter-pack",
    "modular-desk-lamp-kit": "modular-desk-lamp-kit"
  };

  function commissionRateForSource(source) {
    if (source === "golden") return 0.10;
    if (source === "lightning") return 0.07;
    return 0.05;
  }

  function channelLabelForSource(source) {
    if (source === "golden") return "Golden Round";
    if (source === "lightning") return "Lightning Round";
    return "Watch";
  }

  function openCheckout(ctx) {
    checkoutContext = ctx;
    var ov = document.getElementById("checkout-overlay");
    if (!ov) return;
    var em = document.getElementById("co-emoji");
    var it = document.getElementById("co-item");
    var ho = document.getElementById("co-host");
    var pr = document.getElementById("co-price");
    var tot = document.getElementById("co-total");
    var gh = document.getElementById("co-guest-hint");
    if (em) em.textContent = (ctx.emoji && String(ctx.emoji).trim()) ? String(ctx.emoji).trim().slice(0, 3) : String(ctx.item || "·").trim().charAt(0).toUpperCase();
    if (it) it.textContent = ctx.item || "Item";
    if (ho) ho.textContent = "Sold by " + (ctx.host || "Host");
    if (pr) pr.textContent = ctx.priceLabel || ("$" + Number(ctx.priceNum).toFixed(2));
    var sub = Number(ctx.priceNum) || 0;
    var total = sub + CHECKOUT_SHIP_FEE;
    if (tot) tot.textContent = "$" + total.toFixed(2);
    var err = document.getElementById("co-err");
    if (err) {
      err.style.display = "none";
      err.textContent = "";
    }
    if (gh) gh.style.display = SESSION ? "none" : "block";
    ov.style.display = "flex";
    ov.style.zIndex = "var(--ls-z-checkout)";
  }

  function closeCheckout() {
    checkoutContext = null;
    var ov = document.getElementById("checkout-overlay");
    if (ov) ov.style.display = "none";
    var err = document.getElementById("co-err");
    if (err) {
      err.style.display = "none";
      err.textContent = "";
    }
  }

  function checkoutApiBase() {
    var P = window.LIGHTSHOP_PUBLISH || window.DROPLIVE_PUBLISH || {};
    return String(P.checkoutApiBase || "http://localhost:4242").replace(/\/$/, "");
  }

  function checkoutSkuForContext(ctx) {
    var raw = slugFollowKey((ctx && ctx.sku) || (ctx && ctx.item) || "");
    return CHECKOUT_SKU_BY_ITEM[raw] || raw || "demo-item";
  }

  function checkoutReturnPath() {
    var path = (typeof location !== "undefined" && location.pathname) || "";
    return path || ((window.LIGHTSHOP_PUBLISH && window.LIGHTSHOP_PUBLISH.indexPath) || "/lightshop.html");
  }

  async function submitCheckout() {
    var ctx = checkoutContext;
    var errEl = document.getElementById("co-err");
    function showCoErr(msg) {
      if (!errEl) return;
      errEl.textContent = msg;
      errEl.style.display = "block";
    }
    if (!ctx) {
      showCoErr("Nothing to checkout.");
      return;
    }
    if (errEl) errEl.style.display = "none";

    var btn = document.querySelector(".ls-co-actions .ls-btn--primary");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Opening Stripe...";
    }
    try {
      var amountCents = Math.round((Number(ctx.priceNum) || 0) * 100);
      var returnPath = checkoutReturnPath();
      var response = await fetch(checkoutApiBase() + "/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sku: checkoutSkuForContext(ctx),
          amountCents: amountCents,
          shippingCents: Math.round(CHECKOUT_SHIP_FEE * 100),
          productName: ctx.item || "Live stream purchase",
          host: ctx.host || "",
          source: ctx.source || "lightshop",
          successPath: returnPath,
          cancelPath: returnPath
        })
      });
      var data = await response.json().catch(function () { return {}; });
      if (!response.ok || !data.url) throw new Error(data.error || "Could not create Stripe Checkout session.");
      window.location.href = data.url;
    } catch (err) {
      showCoErr((err && err.message ? err.message : "Checkout is unavailable.") + " Start the Lightshop Stripe server or configure checkoutApiBase in publish-config.js.");
      if (btn) {
        btn.disabled = false;
        btn.textContent = "Continue to Stripe";
      }
    }
  }

  function handleCheckoutAction(event) {
    var overlay = document.getElementById("checkout-overlay");
    if (overlay && event.target === overlay) {
      closeCheckout();
      return;
    }
    var target = event.target && event.target.closest ? event.target.closest("[data-ls-checkout-action]") : null;
    if (!target || !overlay || !overlay.contains(target)) return;
    var action = target.getAttribute("data-ls-checkout-action");
    if (action === "continue") {
      event.preventDefault();
      submitCheckout();
    } else if (action === "close") {
      event.preventDefault();
      closeCheckout();
    }
  }

  document.addEventListener("click", handleCheckoutAction);

  function canonicalFollowId(hostId) {
    var host = resolveFollowedHost(hostId);
    return String((host && host.id) || hostId || "").trim();
  }
  function followIndex(list, hostId) {
    if (!list || !list.length) return -1;
    var canonical = canonicalFollowId(hostId);
    for (var i = 0; i < list.length; i++) {
      if (followIdMatchesStored(list[i], hostId) || followIdMatchesStored(list[i], canonical)) return i;
    }
    return -1;
  }
  function isFollowing(hostId) {
    if (!SESSION) return false;
    var u = USERS[SESSION.email];
    return !!(u && u.following && followIndex(u.following, hostId) !== -1);
  }
  function toggleFollow(hostId, btn) {
    if (!SESSION) { openAuth("login"); return; }
    var u = USERS[SESSION.email];
    if (!u) { openAuth("login"); return; }
    if (!u.following) u.following = [];
    var id = canonicalFollowId(hostId);
    if (!id) return;
    var idx = followIndex(u.following, id);
    if (idx === -1) {
      u.following.push(id);
      if (btn) { btn.textContent = "Following"; btn.classList.add("following"); }
    } else {
      u.following = u.following.filter(function (stored) {
        return !followIdMatchesStored(stored, id) && !followIdMatchesStored(stored, hostId);
      });
      if (btn) { btn.textContent = "Follow"; btn.classList.remove("following"); }
    }
    if (!saveUsers()) {
      if (idx === -1) {
        u.following = u.following.filter(function (stored) { return !followIdMatchesStored(stored, id); });
        if (btn) { btn.textContent = "Follow"; btn.classList.remove("following"); }
      } else {
        u.following.push(id);
        if (btn) { btn.textContent = "Following"; btn.classList.add("following"); }
      }
      alert("Could not save your follow change in this browser. Check storage settings and try again.");
    }
  }
  function syncFollowButtons() {
    document.querySelectorAll("[data-follow-id]").forEach(function (btn) {
      var id = btn.getAttribute("data-follow-id");
      if (isFollowing(id)) {
        btn.textContent = "Following";
        btn.classList.add("following");
      } else {
        btn.textContent = "Follow";
        btn.classList.remove("following");
      }
    });
  }

  function resolveFollowedHost(id) {
    if (!id) return null;
    var host = ALL_HOSTS.find(function (h) { return followIdMatchesStored(id, h.id); });
    if (host) return host;

    var pools = [];
    if (window.grCurrentLineup && typeof window.grCurrentLineup === "function") pools.push({ source: "golden", arr: window.grCurrentLineup() || [] });
    if (window.lrCurrentLineup && typeof window.lrCurrentLineup === "function") pools.push({ source: "lightning", arr: window.lrCurrentLineup() || [] });
    if (window.wtStreams && Array.isArray(window.wtStreams)) pools.push({ source: "watch", arr: window.wtStreams });
    if (window.LR_APPLICANT_POOL && Array.isArray(window.LR_APPLICANT_POOL)) pools.push({ source: "applicant", arr: window.LR_APPLICANT_POOL });

    for (var p = 0; p < pools.length; p++) {
      var pool = pools[p];
      var arr = pool.arr || [];
      for (var i = 0; i < arr.length; i++) {
        var s = arr[i];
        if (!s) continue;
        var sid = s.id || "";
        var sh = s.handle || "";
        var nameKey = slugFollowKey(s.name || "");
        if (
          followIdMatchesStored(id, sid) ||
          followIdMatchesStored(id, sh) ||
          (nameKey && followIdMatchesStored(id, nameKey))
        ) {
          return {
            id: sid || id,
            name: s.name || "Creator",
            handle: sh || "@creator",
            initials: s.av || ((s.name || "CR").slice(0, 2).toUpperCase()),
            color: s.color || "#E85D4C",
            cat: s.cat || "Live creator",
            bio: s.claim || s.desc || "Live creator",
            followers: "Live",
            rating: "4.8",
            live: true,
            viewers: (typeof s.viewers === "number" ? s.viewers.toLocaleString() : "—"),
            streamTitle: s.prod || "Live stream",
            source: pool.source,
            index: i
          };
        }
      }
    }
    return null;
  }

  function renderFollowing() {
    var el = document.getElementById("fol-content");
    if (!el) return;
    if (!SESSION || !USERS[SESSION.email]) {
      el.innerHTML = "<div class=\"fol-gate\"><h2 class=\"u-mb-10\">Sign in to view Following</h2><p class=\"u-muted-body u-mb-16\">Track your favorite creators and never miss a drop.</p><p class=\"ls-empty-hint\">After you sign in, open <strong>Watch</strong>, choose a stream, and tap <strong>Follow</strong> on the creator row or profile.</p><button onclick=\"openAuth('login')\" class=\"btn-red-md btn-red-shadow\">Sign in</button></div>";
      return;
    }
    var u = USERS[SESSION.email];
    var followed = (u.following || []).map(resolveFollowedHost).filter(Boolean);
    if (followed.length === 0) {
      el.innerHTML = "<div class=\"fol-gate\"><h2 class=\"u-mb-10\">You are not following anyone yet</h2><p class=\"u-muted-body u-mb-16\">Follow creators from <strong>Watch</strong>, a seller profile, or Lightning/Golden tiles — they’ll land here automatically.</p><p class=\"ls-empty-hint\">Browse Watch, tap <strong>Follow</strong>, and creators will show up here.</p><button onclick=\"go('watch')\" class=\"btn-red-md\">Browse creators →</button></div>";
      return;
    }
    var html = "<div class=\"fol-grid\">" + followed.map(function (h) {
      return "<div class=\"host-card host-card-lite\">" +
        "<button type=\"button\" class=\"fol-creator-link\" onclick='window.openFollowedCreator&&window.openFollowedCreator(" + JSON.stringify(String(h.id)) + ")'>" +
          "<span class=\"host-name host-name-strong\">" + escapeHtml(h.name) + "</span>" +
          "<span class=\"host-handle-lite\">" + escapeHtml(h.handle) + "</span>" +
        "</button>" +
        "<button type=\"button\" class=\"fol-unfollow\" onclick='toggleFollow(" + JSON.stringify(String(h.id)) + ",null);window.renderFollowing();'>Stop following</button>" +
      "</div>";
    }).join("") + "</div>";
    el.innerHTML = html;
  }

  function openFollowedCreator(id) {
    var host = resolveFollowedHost(id);
    var targetId = String((host && host.id) || id || "").trim();
    if (!targetId) return;
    var watchIndex = -1;
    if (window.wtStreams && Array.isArray(window.wtStreams)) {
      for (var i = 0; i < window.wtStreams.length; i++) {
        if (followIdMatchesStored(targetId, window.wtStreams[i].id) || followIdMatchesStored(id, window.wtStreams[i].handle)) {
          watchIndex = i;
          break;
        }
      }
    }
    if (watchIndex >= 0 && typeof window.wtOpenSellerPage === "function") {
      window.wtOpenSellerPage(watchIndex);
      return;
    }
    if (host && (host.source === "lightning" || host.source === "golden") && typeof host.index === "number" && typeof window.wtOpenSellerPageFromTile === "function") {
      window.wtOpenSellerPageFromTile(host.source, host.index);
      return;
    }
    window.__creatorProfile = { kind: "followed", data: host || { id: targetId, name: "Creator", handle: targetId, live: false } };
    window.__creatorReturnPage = "following";
    window.__creatorPriorHash = location.hash || "";
    try {
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", location.pathname + location.search + "#creator=" + encodeURIComponent(targetId));
      }
    } catch (_) {}
    go("creator");
  }

  function ensureSellerForUser(u) {
    if (!u.seller) {
      u.seller = { store: u.name + "'s live shop", cat: "", bio: "", products: [] };
      saveUsers();
    }
    if (!u.seller.liveMeta || typeof u.seller.liveMeta !== "object") {
      u.seller.liveMeta = { category: "New & Emerging", streamTitle: "", productId: null };
      saveUsers();
    }
    if (!u.seller.avatar || typeof u.seller.avatar !== "object") {
      u.seller.avatar = defaultAvatarFromUser(u);
      saveUsers();
    }
  }

  function lsWatchCategoryOptionsHtml(selected) {
    var cats = [
      "New & Emerging",
      "Footwear",
      "Beauty",
      "Music",
      "Home",
      "Tech",
      "Food",
      "Art",
      "Fitness",
      "Jewelry",
      "Outdoor",
      "Kids",
      "Books",
      "Pets",
      "Kitchen",
      "Games",
      "Stationery",
      "Candles",
      "Wellness",
      "Auto"
    ];
    selected = selected || "New & Emerging";
    return cats
      .map(function (c) {
        return (
          "<option value=\"" +
          escapeHtml(c) +
          "\"" +
          (c === selected ? " selected" : "") +
          ">" +
          escapeHtml(c) +
          "</option>"
        );
      })
      .join("");
  }

  function lsPersistBroadcastPrefs() {
    if (!SESSION || !USERS[SESSION.email]) return;
    var u = USERS[SESSION.email];
    ensureSellerForUser(u);
    var catEl = document.getElementById("ls-live-cat");
    var titleEl = document.getElementById("ls-live-title");
    var pinEl = document.getElementById("ls-live-product");
    if (!u.seller.liveMeta) u.seller.liveMeta = { category: "New & Emerging", streamTitle: "", productId: null };
    if (catEl) u.seller.liveMeta.category = catEl.value || "New & Emerging";
    if (titleEl) u.seller.liveMeta.streamTitle = String(titleEl.value || "").trim().slice(0, 80);
    if (pinEl) {
      var v = pinEl.value;
      if (!v) u.seller.liveMeta.productId = null;
      else {
        var n = parseInt(v, 10);
        u.seller.liveMeta.productId = isNaN(n) ? null : n;
      }
    }
    saveUsers();
  }

  function lsBuildSellerWatchStream() {
    if (!SESSION || !USERS[SESSION.email]) return null;
    var u = USERS[SESSION.email];
    ensureSellerForUser(u);
    var lm = u.seller.liveMeta || {};
    var cat = lm.category || "New & Emerging";
    var streamTitle = String(lm.streamTitle || "").trim() || "Live now";
    var prods = u.seller.products || [];
    var pinId = lm.productId != null ? lm.productId : null;
    var p0 = null;
    var j;
    if (pinId != null) {
      for (j = 0; j < prods.length; j++) {
        if (prods[j].id == pinId) {
          p0 = prods[j];
          break;
        }
      }
    }
    if (!p0) p0 = prods[0];
    var handle = creatorHandleFromUser(u);
    var priceStr = p0 ? "$" + Number(p0.price).toFixed(2) : "—";
    var prodName = p0 ? p0.name : "Add a product in Your shop";
    var emojiChar = p0 && p0.emoji ? String(p0.emoji).trim().slice(0, 4) : "📹";
    return {
      id: "__ls_me",
      bg: emojiChar,
      av: sellerNameToInitials(u.name),
      color: "#9147ff",
      name: u.name || "You",
      handle: "@" + handle,
      viewers: 24,
      prod: prodName,
      emoji: emojiChar,
      price: priceStr,
      cat: cat,
      streamTitle: streamTitle,
      commerceMode: "buy",
      isSellerSelf: true
    };
  }

  function sanitizeHexColor(c, fallback) {
    if (!c || typeof c !== "string") return fallback;
    var t = c.trim();
    return /^#[0-9A-Fa-f]{6}$/.test(t) ? t : fallback;
  }

  function sanitizePhotoDataUrl(raw) {
    if (!raw || typeof raw !== "string") return "";
    var t = raw.trim().replace(/\s+/g, "");
    if (t.length < 22 || t.length > 720000) return "";
    var low = t.toLowerCase();
    var prefix;
    if (low.indexOf("data:image/jpeg;base64,") === 0) prefix = "data:image/jpeg;base64,";
    else if (low.indexOf("data:image/jpg;base64,") === 0) prefix = "data:image/jpeg;base64,";
    else if (low.indexOf("data:image/png;base64,") === 0) prefix = "data:image/png;base64,";
    else if (low.indexOf("data:image/gif;base64,") === 0) prefix = "data:image/gif;base64,";
    else if (low.indexOf("data:image/webp;base64,") === 0) prefix = "data:image/webp;base64,";
    else return "";
    var rest = t.slice(prefix.length);
    if (!/^[a-zA-Z0-9+/]+=*$/.test(rest) || rest.length < 8) return "";
    return prefix + rest;
  }

  function lsCompressAvatarDataUrl(dataUrl, cb) {
    var maxSide = 400;
    var img = new Image();
    img.onload = function () {
      var w = img.naturalWidth || img.width;
      var h = img.naturalHeight || img.height;
      if (!w || !h) {
        cb("");
        return;
      }
      var scale = Math.min(1, maxSide / Math.max(w, h));
      var cw = Math.max(1, Math.round(w * scale));
      var ch = Math.max(1, Math.round(h * scale));
      var c = document.createElement("canvas");
      c.width = cw;
      c.height = ch;
      var ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0, cw, ch);
      var out;
      try {
        out = c.toDataURL("image/jpeg", 0.85);
      } catch (e) {
        cb(dataUrl);
        return;
      }
      cb(out && out.length < dataUrl.length ? out : dataUrl);
    };
    img.onerror = function () {
      cb("");
    };
    img.src = dataUrl;
  }

  function lsAvatarLabHandlePhoto(fileInput) {
    if (!fileInput || !fileInput.files || !fileInput.files[0]) return;
    var f = fileInput.files[0];
    if (!/^image\/(jpeg|jpg|png|gif|webp)$/i.test(f.type)) {
      alert("Please choose a JPG, PNG, GIF, or WebP photo.");
      return;
    }
    if (f.size > 3 * 1024 * 1024) {
      alert("Photo must be under 3 MB.");
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var raw = reader.result;
      if (typeof raw !== "string" || raw.indexOf("data:image/") !== 0) {
        alert("Could not read that image.");
        return;
      }
      lsCompressAvatarDataUrl(raw, function (comp) {
        var useRaw = comp || raw;
        var cleaned = sanitizePhotoDataUrl(useRaw);
        if (!cleaned) {
          alert("That image could not be used. Try another file.");
          return;
        }
        if (cleaned.length > 450000) {
          alert("Image is still too large. Try a smaller or simpler photo.");
          return;
        }
        var hid = document.getElementById("lab-av-photo-data");
        if (hid) hid.value = cleaned;
        var rPh = document.getElementById("lab-av-mode-photo");
        if (rPh) rPh.checked = true;
        lsSyncAvatarLabPreview();
      });
    };
    reader.onerror = function () {
      alert("Could not read that file.");
    };
    reader.readAsDataURL(f);
  }

  function lsAvatarLabClearPhoto() {
    var hid = document.getElementById("lab-av-photo-data");
    if (hid) hid.value = "";
    var fi = document.getElementById("lab-av-photo-file");
    if (fi) fi.value = "";
    var rPh = document.getElementById("lab-av-mode-photo");
    var rIni = document.getElementById("lab-av-mode-initials");
    if (rPh && rPh.checked) {
      rPh.checked = false;
      if (rIni) rIni.checked = true;
    }
    lsSyncAvatarLabPreview();
  }

  function defaultAvatarFromUser(u) {
    var name = String(u && u.name ? u.name : "Creator").trim();
    var parts = name.split(/\s+/).filter(Boolean);
    var g;
    if (parts.length >= 2) {
      g = ((parts[0][0] || "") + (parts[1][0] || "")).toUpperCase();
    } else {
      g = name.slice(0, 2).toUpperCase();
    }
    g = g.replace(/[^A-Z0-9]/g, "");
    if (!g) g = "CR";
    if (g.length > 2) g = g.slice(0, 2);
    return { mode: "initials", glyph: g, emoji: "\uD83D\uDECD\uFE0F", gradA: "#9147ff", gradB: "#E85D4C", ring: "pulse", photo: "" };
  }

  function normalizeSellerAvatar(av) {
    av = av || {};
    var glyphRaw = String(av.glyph != null ? av.glyph : "CR").replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
    var glyph = glyphRaw.slice(0, 2) || "CR";
    var modeIn = av.mode === "emoji" ? "emoji" : av.mode === "photo" ? "photo" : "initials";
    var emoji = String(av.emoji || "\uD83D\uDECD\uFE0F").trim().slice(0, 8) || "\uD83D\uDECD\uFE0F";
    var ring = ["none", "pulse", "holo"].indexOf(av.ring) >= 0 ? av.ring : "pulse";
    var photo = sanitizePhotoDataUrl(av.photo);
    var mode = modeIn;
    if (mode === "photo" && !photo) mode = "initials";
    return {
      mode: mode,
      glyph: glyph,
      emoji: emoji,
      gradA: sanitizeHexColor(av.gradA, "#9147ff"),
      gradB: sanitizeHexColor(av.gradB, "#E85D4C"),
      ring: ring,
      photo: photo
    };
  }

  function sellerAvatarHtml(av, extraClass) {
    av = normalizeSellerAvatar(av);
    var inner;
    if (av.mode === "photo" && av.photo) {
      inner = "<img class=\"ls-hq-av-photo\" src=\"" + av.photo + "\" alt=\"\" decoding=\"async\" />";
    } else if (av.mode === "emoji") {
      inner = "<span class=\"ls-hq-av-emoji\">" + escapeHtml(av.emoji) + "</span>";
    } else {
      inner = "<span class=\"ls-hq-av-glyph\">" + escapeHtml(av.glyph) + "</span>";
    }
    var cls =
      "ls-hq-avatar ls-hq-avatar--" +
      av.ring +
      (extraClass ? " " + extraClass : "");
    return (
      "<div class=\"" +
      cls +
      "\" style=\"--av-a:" +
      av.gradA +
      ";--av-b:" +
      av.gradB +
      "\">" +
      inner +
      "</div>"
    );
  }

  function creatorHandleFromUser(u) {
    var raw = String(u && u.name ? u.name : "creator")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "")
      .slice(0, 24);
    return raw || "creator";
  }

  function renderSell() {
    var pg = document.getElementById("p-sell");
    var el = document.getElementById("sell-content");
    if (!el) return;
    if (!el.__lsHqApplyBound) {
      el.__lsHqApplyBound = true;
      el.addEventListener("click", lsSellHqApplyClick, true);
    }
    if (!SESSION || !USERS[SESSION.email]) {
      if (pg) pg.classList.remove("ls-sell-studio");
      el.innerHTML =
        "<div class=\"sell-hq-wrap\" style=\"padding-top:48px;padding-bottom:64px;\">" +
        "<div style=\"max-width:560px;margin:0 auto;text-align:center;\">" +
        "<div class=\"sell-hq-kicker\" style=\"color:#E85D4C;justify-content:center;display:flex;\">Creator access</div>" +
        "<h2 class=\"sell-hq-title\" style=\"color:#1a1412;font-size:clamp(26px,4vw,34px);\">Own the live moment</h2>" +
        "<p class=\"sell-hq-tagline\" style=\"color:#6b5e5c;margin-left:auto;margin-right:auto;max-width:460px;\">" +
        "Lightshop is built for creators who sell with cameras, chat, and momentum — not static listings. One login covers shopping and your seller dashboard.</p>" +
        "<button type=\"button\" onclick=\"window.openAuth('login');\" class=\"sell-hq-mega-live\" style=\"max-width:340px;margin:20px auto 0;display:block;\">Sign in to open your shop →</button>" +
        "<p style=\"font-size:12px;color:#9a908b;margin-top:16px;\">New here? <a href=\"#\" onclick=\"window.openAuth('signup');return false;\" style=\"color:#E85D4C;font-weight:800;\">Create an account</a></p>" +
        "</div></div>";
      return;
    }
    if (pg) pg.classList.add("ls-sell-studio");
    ensureSellerForUser(USERS[SESSION.email]);
    renderSellerDash();
    if (peekSellRoundFocusKind()) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          lsConsumeSellRoundFocus();
        });
      });
    }
  }

  function histParsePrice(pr) {
    if (pr == null || pr === "") return 0;
    var n = parseFloat(String(pr).replace(/[^0-9.]/g, ""));
    return isNaN(n) ? 0 : n;
  }

  function renderHistory() {
    var el = document.getElementById("hist-content");
    if (!el) return;
    if (!SESSION || !USERS[SESSION.email]) {
      el.innerHTML =
        "<div class=\"hist-empty\">" +
        "<h2 class=\"u-mb-10\">Sign in to see your history</h2>" +
        "<p class=\"u-muted-body u-mb-16\">See demo orders placed while signed in.</p>" +
        "<p class=\"ls-empty-hint\">History is stored in your browser profile for this site — not a cloud backup yet.</p>" +
        "<button onclick=\"openAuth('login')\" class=\"btn-red-md btn-red-tight\">Sign in</button>" +
        "</div>";
      return;
    }
    var u = USERS[SESSION.email];
    var hist = u.history || [];
    if (hist.length === 0) {
      el.innerHTML =
        "<div class=\"hist-empty\">" +
        "<h2 class=\"u-mb-10\">No purchases yet</h2>" +
        "<p class=\"u-muted-body u-mb-16\">Open <strong>Watch</strong> or a round tile, jump into a stream, and tap <strong>Buy now</strong> to walk through checkout.</p>" +
        "<p class=\"ls-empty-hint\">Checkout opens Stripe when the local API is running. Real order history appears after webhook persistence is connected.</p>" +
        "<button onclick=\"go('watch')\" class=\"btn-red-md\">Watch streams →</button>" +
        "</div>";
      return;
    }
    var total = hist.reduce(function (sum, h) {
      return sum + histParsePrice(h.price);
    }, 0);
    var rows = hist
      .map(function (h) {
        return (
          "<div class=\"hist-row\">" +
          "<div class=\"hist-emoji\">" +
          escapeHtml((String(h.item || "").trim().charAt(0) || "·").toUpperCase()) +
          "</div>" +
          "<div style=\"flex:1;min-width:0;\">" +
          "<div class=\"hist-item\">" +
          escapeHtml(h.item || "") +
          "</div>" +
          "<div class=\"hist-meta\">by " +
          escapeHtml(h.host || "") +
          " · " +
          escapeHtml(h.date || "") +
          (h.shipTo ? " · Ship: " + escapeHtml(h.shipTo) : "") +
          "</div>" +
          "</div>" +
          "<div class=\"hist-price\">" +
          escapeHtml(h.price || "") +
          "</div>" +
          "</div>"
        );
      })
      .join("");
    el.innerHTML =
      "<div style=\"display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:12px;\">" +
      "<div style=\"font-family:var(--font-display);font-size:18px;font-weight:700;color:#1a0000;\">" +
      hist.length +
      " purchase" +
      (hist.length !== 1 ? "s" : "") +
      "</div>" +
      "<div style=\"font-size:16px;font-weight:700;color:#E85D4C;font-family:var(--font-body);\">Total spent: $" +
      total.toFixed(2) +
      "</div>" +
      "</div>" +
      "<div style=\"border:1.5px solid #FFD6D6;border-radius:12px;overflow:hidden;\">" +
      rows +
      "</div>";
  }

  var selectedEmoji = "A";

  function openAddProduct() {
    var ov = document.getElementById("addprod-overlay");
    if (!ov) return;
    var n = document.getElementById("p-name");
    var pr = document.getElementById("p-price");
    var st = document.getElementById("p-stock");
    var em = document.getElementById("p-emoji");
    if (n) n.value = "";
    if (pr) pr.value = "";
    if (st) st.value = "";
    if (em) em.value = "A";
    selectedEmoji = "A";
    document.querySelectorAll(".ep").forEach(function (b) { b.style.background = "none"; b.style.borderColor = "#FFD6D6"; });
    var ae = document.getElementById("addprod-err");
    if (ae) ae.style.display = "none";
    ov.style.display = "flex";
  }
  function closeAddProduct() {
    var ov = document.getElementById("addprod-overlay");
    if (ov) ov.style.display = "none";
  }
  function pickEmoji(btn, key) {
    if (!btn) return;
    var tagLabel = { shoe: "S", bag: "B", beauty: "C", home: "H", tech: "T", music: "M", food: "F", fitness: "X", art: "A", scarf: "R" };
    var label = tagLabel[key] || String(key).charAt(0).toUpperCase();
    selectedEmoji = label;
    var pe = document.getElementById("p-emoji");
    if (pe) pe.value = label;
    document.querySelectorAll(".ep").forEach(function (b) { b.style.background = "none"; b.style.borderColor = "#FFD6D6"; });
    btn.style.background = "#fff5f5";
    btn.style.borderColor = "#E85D4C";
    btn.textContent = label;
  }
  function saveProduct() {
    var nameEl = document.getElementById("p-name");
    var priceEl = document.getElementById("p-price");
    var stockEl = document.getElementById("p-stock");
    var err = document.getElementById("addprod-err");
    if (!nameEl || !priceEl || !stockEl || !err) return;
    var name = nameEl.value.trim();
    var price = parseFloat(priceEl.value);
    var stock = parseInt(stockEl.value, 10);
    err.style.display = "none";
    if (!name) { err.textContent = "Enter a product name."; err.style.display = "block"; return; }
    if (!price || price <= 0) { err.textContent = "Enter a valid price."; err.style.display = "block"; return; }
    if (!stock || stock < 1) { err.textContent = "Enter a valid stock quantity."; err.style.display = "block"; return; }
    if (SESSION && USERS[SESSION.email]) {
      var u = USERS[SESSION.email];
      ensureSellerForUser(u);
      if (!u.seller.products) u.seller.products = [];
      u.seller.products.push({ name: name, price: price, stock: stock, emoji: selectedEmoji, id: Date.now() });
      saveUsers();
      closeAddProduct();
      renderSellerDash();
    }
  }
  function renderSellerDash() {
    if (!SESSION || !USERS[SESSION.email]) return;
    var el = document.getElementById("sell-content");
    if (!el) return;
    var u = USERS[SESSION.email];
    ensureSellerForUser(u);
    var s = u.seller;
    var products = s.products || [];
    var storeTitle = escapeHtml(s.store || u.name);
    var displayName = escapeHtml(u.name || "Creator");
    var handle = escapeHtml(creatorHandleFromUser(u));
    var avHtml = sellerAvatarHtml(s.avatar, "ls-cs-hero-av");
    var la = s.lightningApplication;
    var ga = s.goldenApplication;
    var readiness = Math.min(100, Math.round(22 + products.length * 16 + (la ? 14 : 0) + (ga ? 10 : 0)));
    var signalWord =
      products.length === 0 ? "Add your first product" : products.length < 3 ? "Add a few more to look full" : "Ready to sell live";
    var lm = s.liveMeta || {};
    var liveCat = lm.category || "New & Emerging";
    var liveTitle = escapeHtml(String(lm.streamTitle || ""));
    var pinId = lm.productId;
    var prodPinOptions =
      "<option value=\"\">First in your list</option>" +
      products
        .map(function (p) {
          return (
            "<option value=\"" +
            p.id +
            "\"" +
            (p.id == pinId ? " selected" : "") +
            ">" +
            escapeHtml(p.name) +
            "</option>"
          );
        })
        .join("");
    var broadcastSetup =
      "<div class=\"ls-broadcast-setup\" role=\"group\" aria-labelledby=\"ls-broadcast-prefs-h\">" +
      "<div class=\"ls-broadcast-setup-head\">" +
      "<strong id=\"ls-broadcast-prefs-h\">How you appear on Watch</strong>" +
      "<span>Choose the aisle, your show title, and which product leads the tray — we save it when you go live.</span>" +
      "</div>" +
      "<div class=\"ls-broadcast-setup-grid\">" +
      "<label class=\"ls-broadcast-field\"><span>Category</span>" +
      "<select id=\"ls-live-cat\" class=\"ls-broadcast-select\" onchange=\"window.lsPersistBroadcastPrefs();\">" +
      lsWatchCategoryOptionsHtml(liveCat) +
      "</select></label>" +
      "<label class=\"ls-broadcast-field\"><span>Show title</span>" +
      "<input type=\"text\" id=\"ls-live-title\" class=\"ls-broadcast-input\" maxlength=\"80\" placeholder=\"e.g. Weekend drop · Restock\" value=\"" +
      liveTitle +
      "\" onchange=\"window.lsPersistBroadcastPrefs();\" onblur=\"window.lsPersistBroadcastPrefs();\"/></label>" +
      "<label class=\"ls-broadcast-field ls-broadcast-field-wide\"><span>Spotlight product</span>" +
      "<select id=\"ls-live-product\" class=\"ls-broadcast-select\" onchange=\"window.lsPersistBroadcastPrefs();\">" +
      prodPinOptions +
      "</select></label>" +
      "</div></div>";

    var spotlightLightning = la
      ? "<button type=\"button\" class=\"sell-hq-spotlight-primary\" disabled>Applied</button>" +
        "<button type=\"button\" class=\"sell-hq-spotlight-secondary\" onclick=\"window.go('lightning');\">Open Lightning →</button>"
      : "<button type=\"button\" class=\"sell-hq-spotlight-primary\" data-ls-hq-apply=\"lightning\" onclick=\"if(window.applyForLightningRound)window.applyForLightningRound();return false;\">Apply</button>" +
        "<button type=\"button\" class=\"sell-hq-spotlight-secondary\" onclick=\"window.go('lightning');\">View floor</button>";
    var spotlightGolden = ga
      ? "<button type=\"button\" class=\"sell-hq-spotlight-primary\" disabled>Applied</button>" +
        "<button type=\"button\" class=\"sell-hq-spotlight-secondary\" onclick=\"window.go('golden');\">Open Golden →</button>"
      : "<button type=\"button\" class=\"sell-hq-spotlight-primary\" data-ls-hq-apply=\"golden\" onclick=\"if(window.applyForGoldenRound)window.applyForGoldenRound();return false;\">Apply</button>" +
        "<button type=\"button\" class=\"sell-hq-spotlight-secondary\" onclick=\"window.go('golden');\">View floor</button>";
    var sellSpotlightBar =
      "<div class=\"sell-hq-spotlight-bar\">" +
      "<div class=\"sell-hq-spotlight-rows\">" +
      "<div id=\"ls-spotlight-lightning\" class=\"sell-hq-spotlight-row sell-hq-spotlight-row-lightning\">" +
      "<span class=\"sell-hq-spotlight-tag\">Lightning</span>" +
      "<div class=\"sell-hq-spotlight-btns\">" +
      spotlightLightning +
      "</div></div>" +
      "<div id=\"ls-spotlight-golden\" class=\"sell-hq-spotlight-row\">" +
      "<span class=\"sell-hq-spotlight-tag sell-hq-spotlight-tag-alt\">Golden</span>" +
      "<div class=\"sell-hq-spotlight-btns\">" +
      spotlightGolden +
      "</div></div>" +
      "</div></div>";

    var metricsRow =
      "<div class=\"ls-cs-metrics-simple\" aria-label=\"Quick status\">" +
      "<span><strong>" +
      readiness +
      "%</strong> setup</span>" +
      "<span><strong>" +
      products.length +
      "</strong> " +
      (products.length === 1 ? "product" : "products") +
      "</span>" +
      "<span>Lightning <strong>" +
      (la ? "in" : "open") +
      "</strong></span>" +
      "<span>Golden <strong>" +
      (ga ? "in" : "open") +
      "</strong></span>" +
      "</div>" +
      "<p class=\"ls-cs-metrics-hint\">" +
      escapeHtml(signalWord) +
      "</p>";

    var rail =
      "<aside class=\"ls-cs-rail\" aria-label=\"Creator dashboard\">" +
      "<div class=\"ls-cs-rail-brand\"><span class=\"ls-cs-rail-mark\" aria-hidden=\"true\">LS</span><div><strong>Your shop</strong><span>Creator dashboard</span></div></div>" +
      "<nav class=\"ls-cs-rail-nav\">" +
      "<button type=\"button\" class=\"ls-cs-nav is-active\" data-panel=\"broadcast\" onclick=\"window.lsHqNav('broadcast')\">Go live</button>" +
      "<button type=\"button\" class=\"ls-cs-nav\" data-panel=\"showcase\" onclick=\"window.lsHqNav('showcase')\">Products</button>" +
      "<button type=\"button\" class=\"ls-cs-nav\" data-panel=\"spotlight\" onclick=\"window.lsHqNav('spotlight')\">Get featured</button>" +
      "<button type=\"button\" class=\"ls-cs-nav\" data-panel=\"studio\" onclick=\"window.lsHqNav('studio')\">Home &amp; fees</button>" +
      "</nav>" +
      "<div class=\"ls-cs-rail-foot\">" +
      "<span class=\"ls-cs-rail-foot-k\">At a glance</span>" +
      "<span class=\"ls-cs-rail-foot-v\">" + products.length + " products · " + readiness + "%</span>" +
      "</div></aside>";

    var topbar =
      "<header class=\"ls-cs-topbar\">" +
      "<div class=\"ls-cs-channel\">" +
      avHtml +
      "<div class=\"ls-cs-channel-meta\">" +
      "<strong>@" + handle + "</strong>" +
      "<span>" + displayName + " · " + storeTitle + "</span>" +
      "</div>" +
      "<button type=\"button\" class=\"ls-cs-btn-sheen\" onclick=\"window.openAvatarLab();\">Avatar</button>" +
      "</div>" +
      "<div class=\"ls-cs-top-actions\">" +
      "<button type=\"button\" class=\"ls-cs-btn-ghost\" onclick=\"window.go('watch');\">Viewer mode</button>" +
      "<button type=\"button\" class=\"ls-cs-btn-primary ls-cs-top-home\" onclick=\"window.go('home');\" title=\"Opens Lightshop’s main Home tab — your hero banner appears at the top when publishing is on.\">Home</button>" +
      "</div>" +
      "</header>";

    var avatarStrip =
      "<div class=\"ls-cs-avatar-strip\" role=\"region\" aria-labelledby=\"ls-cs-av-h\">" +
      "<div class=\"ls-cs-avatar-strip-text\">" +
      "<strong id=\"ls-cs-av-h\">Channel avatar</strong>" +
      "<span>Add a profile photo, or use colors with two letters or an emoji.</span>" +
      "</div>" +
      "<button type=\"button\" class=\"ls-cs-avatar-strip-btn\" onclick=\"window.openAvatarLab();\">Create or edit avatar</button>" +
      "</div>";

    var panelBroadcast =
      "<section id=\"ls-hq-panel-broadcast\" class=\"ls-cs-panel\" aria-labelledby=\"ls-cs-broadcast-h\">" +
      "<h2 id=\"ls-cs-broadcast-h\" class=\"ls-cs-panel-title\">Go live</h2>" +
      "<p class=\"ls-cs-panel-desc\">Start your camera and show products while people buy in the same screen — like streaming, but for shopping.</p>" +
      broadcastSetup +
      "<div class=\"ls-cs-broadcast-grid\">" +
      "<div class=\"ls-cs-stream-shell\">" +
      "<div class=\"ls-cs-stream-video\" role=\"img\" aria-label=\"Offline stream preview\">" +
      "<div class=\"ls-cs-stream-scan\"></div>" +
      "<div class=\"ls-cs-stream-vignette\"></div>" +
      "<div class=\"ls-cs-stream-ui\">" +
      "<span class=\"ls-cs-badge\">Not live</span>" +
      "<p>Preview area · Go live turns on your camera and checkout together.</p>" +
      "<button type=\"button\" class=\"ls-cs-pill\" onclick=\"window.goLiveWithCamera();\">Go live with camera</button>" +
      "</div></div>" +
      "<div class=\"ls-cs-stream-toolbar\">" +
      "<span>Products ready <strong>" +
      products.length +
      "</strong></span>" +
      "<span>Setup <strong>" +
      readiness +
      "%</strong></span>" +
      "<button type=\"button\" class=\"ls-cs-link\" onclick=\"window.lsHqNav('showcase');\">View products</button>" +
      "</div></div>" +
      "<aside class=\"ls-cs-aside\">" +
      "<div class=\"ls-cs-aside-card\">" +
      "<h3>Shortcuts</h3>" +
      "<button type=\"button\" class=\"ls-cs-stack-btn\" onclick=\"window.openAddProduct();\">Add a product</button>" +
      "<button type=\"button\" class=\"ls-cs-stack-btn\" onclick=\"window.openAvatarLab();\">Channel avatar</button>" +
      "<button type=\"button\" class=\"ls-cs-stack-btn\" onclick=\"window.openHomePrismStudio();\">Edit Home hero</button>" +
      "<button type=\"button\" class=\"ls-cs-stack-btn\" onclick=\"window.lsHqNav('spotlight');\">Get featured</button>" +
      "</div></aside></div>" +
      metricsRow +
      "</section>";

    var invHead =
      "<div class=\"sell-hq-inv-head ls-cs-inv-head\">" +
      "<div><h2>Your products</h2><p>These show up when you go live so viewers can tap to buy.</p></div>" +
      "<button type=\"button\" class=\"ls-cs-sku-btn\" onclick=\"window.openAddProduct();\">＋ Add product</button>" +
      "</div>";

    var productsBlock;
    if (products.length === 0) {
      productsBlock =
        "<div class=\"ls-cs-inv-empty\">" +
        "<div class=\"ls-cs-inv-empty-k\">No products yet</div>" +
        "<p>Add what you want to show on camera — one item is enough to go live and try checkout.</p>" +
        "<button type=\"button\" onclick=\"window.openAddProduct();\" class=\"sell-hq-card-cta ls-cs-inv-empty-cta\">Add your first product</button>" +
        "</div>";
    } else {
      productsBlock = products
        .map(function (p) {
          var pid = Number(p.id);
          if (!isFinite(pid)) pid = 0;
          return (
            "<div class=\"sell-prod-row sell-hq-prod ls-cs-prod\">" +
            "<div class=\"sell-prod-emoji\">" +
            escapeHtml(p.emoji) +
            "</div>" +
            "<div style=\"flex:1;\"><div class=\"sell-prod-name\">" +
            escapeHtml(p.name) +
            "</div><div class=\"sell-prod-price\">$" +
            Number(p.price || 0).toFixed(2) +
            " · " +
            p.stock +
            " in stock</div></div>" +
            "<button type=\"button\" class=\"ls-cs-prod-live\" onclick=\"window.lsPinProductAndGoLive(" + JSON.stringify(pid) + ");\">Send live</button>" +
            "<button type=\"button\" class=\"ls-cs-prod-retire\" onclick=\"window.removeProduct(" +
            JSON.stringify(pid) +
            ")\">Retire</button>" +
            "</div>"
          );
        })
        .join("");
    }

    var panelShowcase =
      "<section id=\"ls-hq-panel-showcase\" class=\"ls-cs-panel\" aria-labelledby=\"ls-cs-show-h\">" +
      "<h2 id=\"ls-cs-show-h\" class=\"ls-cs-panel-title\">Products</h2>" +
      "<p class=\"ls-cs-panel-desc\">Everything you list here can appear in your live show for buyers to add to cart.</p>" +
      invHead +
      productsBlock +
      "</section>";

    var panelSpotlight =
      "<section id=\"ls-hq-panel-spotlight\" class=\"ls-cs-panel\" aria-labelledby=\"ls-cs-spot-h\">" +
      "<h2 id=\"ls-cs-spot-h\" class=\"ls-cs-panel-title\">Get featured</h2>" +
      "<p class=\"ls-cs-panel-desc\">Optional programs that can put your live show in front of more shoppers. Tap apply — if you need a product first, we’ll remind you.</p>" +
      sellSpotlightBar +
      "</section>";

    var runway =
      "<div class=\"ls-cs-runway\">" +
      "<div class=\"sell-hq-runway\">" +
      "<div class=\"sell-hq-run-step\"><div class=\"sell-hq-run-num\">01</div><strong>List what you sell</strong><span>Add products with price and stock so buyers can check out while you’re on camera.</span></div>" +
      "<div class=\"sell-hq-run-step\"><div class=\"sell-hq-run-num\">02</div><strong>Go live</strong><span>Camera plus shopping stay in one place so people don’t leave the moment.</span></div>" +
      "<div class=\"sell-hq-run-step\"><div class=\"sell-hq-run-num\">03</div><strong>Sell in the moment</strong><span>Answer questions live and close while attention is high.</span></div>" +
      "</div></div>";

    var payout =
      "<details class=\"sell-hq-details ls-cs-payout-details\">" +
      "<summary>Payouts &amp; take-rate sheet</summary>" +
      "<div class=\"sell-hq-details-body\">" +
      "<p>We align our success with yours: the share depends on which stage closes the sale.</p>" +
      "<table class=\"sell-hq-payout-table\">" +
      "<thead><tr><th>Where you sell</th><th>Platform fee</th><th>Notes</th></tr></thead><tbody>" +
      "<tr><td>Your own live show</td><td>5%</td><td>You control the stream; buyers check out beside video.</td></tr>" +
      "<tr><td>Lightning Round</td><td>7%</td><td>More shoppers see you in rotation.</td></tr>" +
      "<tr><td>Golden Round</td><td>10%</td><td>Premium featured placement.</td></tr>" +
      "</tbody></table>" +
      "<p style=\"margin-top:12px;font-size:12px;color:#8a7f7a;\">Demo mode: statements &amp; payouts would appear here in production.</p>" +
      "</div></details>";

    var panelStudio =
      "<section id=\"ls-hq-panel-studio\" class=\"ls-cs-panel\" aria-labelledby=\"ls-cs-studio-h\">" +
      "<h2 id=\"ls-cs-studio-h\" class=\"ls-cs-panel-title\">Home hero, fees &amp; checklist</h2>" +
      "<p class=\"ls-cs-panel-desc\">This block is <strong>not</strong> your Watch shop page — it’s the big banner on Lightshop’s <strong>Home</strong> tab (this browser), plus payout info and your live-selling steps.</p>" +
      "<div class=\"sell-hq-card ls-cs-prism-card\">" +
      "<div class=\"sell-hq-card-ic\">HOME</div>" +
      "<h3>Home tab hero</h3>" +
      "<p>Open <strong>Customize</strong> to edit colors, text, and motion. Use <strong>View Home tab</strong> to see it on the main Home page (same as the Home button above).</p>" +
      "<button type=\"button\" class=\"sell-hq-card-cta\" onclick=\"window.openHomePrismStudio();\">Customize hero</button>" +
      "<button type=\"button\" class=\"sell-hq-card-cta ghost\" onclick=\"window.go('home');\" title=\"Switches to Lightshop Home so you can see your published hero\">View Home tab</button>" +
      "</div>" +
      runway +
      payout +
      "</section>";

    el.innerHTML =
      "<div class=\"ls-creator-studio\" role=\"main\" aria-label=\"Creator dashboard, your shop\">" +
      rail +
      "<div class=\"ls-cs-main\">" +
      topbar +
      "<div class=\"ls-cs-scroll\">" +
      avatarStrip +
      panelBroadcast +
      panelShowcase +
      panelSpotlight +
      panelStudio +
      "</div></div></div>";
  }

  function lsHqNav(id) {
    document.querySelectorAll(".ls-cs-nav").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-panel") === id);
    });
    var panel = document.getElementById("ls-hq-panel-" + id);
    if (panel) {
      panel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  var LS_SELL_FOCUS_KEY = "ls_sell_focus_round";

  function queueSellRoundFocus(kind) {
    kind = kind === "golden" ? "golden" : "lightning";
    try {
      sessionStorage.setItem(LS_SELL_FOCUS_KEY, kind);
    } catch (_) {}
  }

  function peekSellRoundFocusKind() {
    try {
      var s = sessionStorage.getItem(LS_SELL_FOCUS_KEY);
      if (s === "lightning" || s === "golden") return s;
    } catch (_) {}
    return null;
  }

  function clearSellRoundFocusQueue() {
    try {
      sessionStorage.removeItem(LS_SELL_FOCUS_KEY);
    } catch (_) {}
  }

  function lsConsumeSellRoundFocus() {
    var kind = peekSellRoundFocusKind();
    if (!kind) return;
    clearSellRoundFocusQueue();
    if (!SESSION || !USERS[SESSION.email]) return;
    var u = USERS[SESSION.email];
    ensureSellerForUser(u);
    var prods = (u.seller && u.seller.products) || [];
    if (prods.length === 0) {
      lsHqNav("showcase");
      setTimeout(function () {
        if (typeof openAddProduct === "function") openAddProduct();
      }, 320);
      return;
    }
    lsHqNav("spotlight");
    setTimeout(function () {
      var id = kind === "golden" ? "ls-spotlight-golden" : "ls-spotlight-lightning";
      var row = document.getElementById(id);
      var accent = kind === "golden" ? "#c9a227" : "#E85D4C";
      if (row) {
        row.scrollIntoView({ behavior: "smooth", block: "center" });
        row.style.outline = "2px solid " + accent;
        row.style.outlineOffset = "6px";
        setTimeout(function () {
          row.style.outline = "";
          row.style.outlineOffset = "";
        }, 4000);
      }
      var btn = row && row.querySelector('[data-ls-hq-apply="' + kind + '"]');
      if (btn && !btn.disabled) {
        try {
          btn.focus({ preventScroll: true });
        } catch (_) {
          btn.focus();
        }
      }
    }, 260);
  }

  function openCreatorRoundApply(kind) {
    kind = kind === "golden" ? "golden" : "lightning";
    if (!SESSION || !USERS[SESSION.email]) {
      queueSellRoundFocus(kind);
      openAuth("login");
      return;
    }
    queueSellRoundFocus(kind);
    go("sell");
  }

  window.lsConsumeSellRoundFocus = lsConsumeSellRoundFocus;
  window.openCreatorRoundApply = openCreatorRoundApply;

  function lsSyncAvatarLabPreview() {
    var prev = document.getElementById("lab-av-preview");
    if (!prev) return;
    var mode = "initials";
    if (document.getElementById("lab-av-mode-photo") && document.getElementById("lab-av-mode-photo").checked) mode = "photo";
    else if (document.getElementById("lab-av-mode-emoji") && document.getElementById("lab-av-mode-emoji").checked) mode = "emoji";
    var glyphEl = document.getElementById("lab-av-glyph");
    var emojiEl = document.getElementById("lab-av-emoji");
    var ringEl = document.getElementById("lab-av-ring");
    var aEl = document.getElementById("lab-av-a");
    var bEl = document.getElementById("lab-av-b");
    var phEl = document.getElementById("lab-av-photo-data");
    var draft = normalizeSellerAvatar({
      mode: mode,
      photo: phEl ? phEl.value : "",
      glyph: glyphEl ? glyphEl.value : "CR",
      emoji: emojiEl ? emojiEl.value : "\uD83D\uDECD\uFE0F",
      ring: ringEl ? ringEl.value : "pulse",
      gradA: aEl ? aEl.value : "#9147ff",
      gradB: bEl ? bEl.value : "#E85D4C"
    });
    prev.innerHTML = sellerAvatarHtml(draft, "ls-lab-preview-av");
  }

  function openAvatarLab() {
    if (!SESSION || !USERS[SESSION.email]) {
      openAuth("login");
      return;
    }
    var u = USERS[SESSION.email];
    ensureSellerForUser(u);
    var ov = document.getElementById("avlab-overlay");
    if (!ov) {
      alert("Channel avatar could not load. Refresh and try again.");
      return;
    }
    var g = document.getElementById("lab-av-glyph");
    var em = document.getElementById("lab-av-emoji");
    var ca = document.getElementById("lab-av-a");
    var cb = document.getElementById("lab-av-b");
    var ring = document.getElementById("lab-av-ring");
    var rPh = document.getElementById("lab-av-mode-photo");
    var rIni = document.getElementById("lab-av-mode-initials");
    var rEmo = document.getElementById("lab-av-mode-emoji");
    var phData = document.getElementById("lab-av-photo-data");
    var fi = document.getElementById("lab-av-photo-file");
    if (fi) fi.value = "";
    var rawAv = u.seller.avatar || {};
    if (phData) phData.value = sanitizePhotoDataUrl(rawAv.photo || "");
    var norm = normalizeSellerAvatar({
      mode: rawAv.mode,
      photo: phData ? phData.value : "",
      glyph: rawAv.glyph,
      emoji: rawAv.emoji,
      ring: rawAv.ring,
      gradA: rawAv.gradA,
      gradB: rawAv.gradB
    });
    if (g) g.value = norm.glyph;
    if (em) em.value = norm.emoji;
    if (ca) ca.value = norm.gradA;
    if (cb) cb.value = norm.gradB;
    if (ring) ring.value = norm.ring;
    if (rPh && rIni && rEmo) {
      rPh.checked = false;
      rIni.checked = false;
      rEmo.checked = false;
      if (norm.mode === "photo" && norm.photo) rPh.checked = true;
      else if (norm.mode === "emoji") rEmo.checked = true;
      else rIni.checked = true;
    }
    lsSyncAvatarLabPreview();
    ov.style.display = "flex";
  }

  function closeAvatarLab() {
    var ov = document.getElementById("avlab-overlay");
    if (ov) ov.style.display = "none";
  }

  function saveSellerAvatarFromLab() {
    if (!SESSION || !USERS[SESSION.email]) return;
    var u = USERS[SESSION.email];
    ensureSellerForUser(u);
    var mode = "initials";
    if (document.getElementById("lab-av-mode-photo") && document.getElementById("lab-av-mode-photo").checked) mode = "photo";
    else if (document.getElementById("lab-av-mode-emoji") && document.getElementById("lab-av-mode-emoji").checked) mode = "emoji";
    var glyphEl = document.getElementById("lab-av-glyph");
    var emojiEl = document.getElementById("lab-av-emoji");
    var ringEl = document.getElementById("lab-av-ring");
    var aEl = document.getElementById("lab-av-a");
    var bEl = document.getElementById("lab-av-b");
    var phEl = document.getElementById("lab-av-photo-data");
    u.seller.avatar = normalizeSellerAvatar({
      mode: mode,
      photo: phEl ? phEl.value : "",
      glyph: glyphEl ? glyphEl.value : "CR",
      emoji: emojiEl ? emojiEl.value : "\uD83D\uDECD\uFE0F",
      ring: ringEl ? ringEl.value : "pulse",
      gradA: aEl ? aEl.value : "#9147ff",
      gradB: bEl ? bEl.value : "#E85D4C"
    });
    saveUsers();
    closeAvatarLab();
    renderSellerDash();
  }

  function lsPickLabEmoji(ch) {
    var emojiEl = document.getElementById("lab-av-emoji");
    var rEmo = document.getElementById("lab-av-mode-emoji");
    var rPh = document.getElementById("lab-av-mode-photo");
    if (rPh) rPh.checked = false;
    if (emojiEl) emojiEl.value = ch || "\uD83D\uDECD\uFE0F";
    if (rEmo) rEmo.checked = true;
    lsSyncAvatarLabPreview();
  }

  function openHomePrismStudio() {
    if (!SESSION || !USERS[SESSION.email]) {
      openAuth("login");
      return;
    }
    var u = USERS[SESSION.email];
    ensureSellerForUser(u);
    var s = u.seller || {};
    var prods = s.products || [];
    var hint = {
      storeName: s.store || u.name || "Your shop",
      productName: prods[0] ? String(prods[0].name || "") : "",
      productPrice: prods[0] != null ? String(prods[0].price != null ? prods[0].price : "") : ""
    };
    if (typeof window.lsOpenPrismStudio === "function") {
      window.lsOpenPrismStudio(hint);
    } else {
      alert("Light Field Studio could not load. Refresh the page and try again.");
    }
  }

  function syncRoundApplyUi() {
    if (typeof window.lrRefreshApplyBtn === "function") window.lrRefreshApplyBtn();
    if (typeof window.grRefreshApplyBtn === "function") window.grRefreshApplyBtn();
  }

  /** One path for Lightning + Golden: no alerts; UI updates via syncRoundApplyUi. */
  function applyForRound(kind) {
    if (!SESSION || !USERS[SESSION.email]) {
      openAuth("login");
      return;
    }
    var u = USERS[SESSION.email];
    ensureSellerForUser(u);
    var prods = (u.seller && u.seller.products) || [];
    if (prods.length === 0) {
      queueSellRoundFocus(kind);
      go("sell");
      syncRoundApplyUi();
      return;
    }
    var key = kind === "golden" ? "goldenApplication" : "lightningApplication";
    if (u.seller[key]) {
      syncRoundApplyUi();
      return;
    }
    u.seller[key] = {
      appliedAt: new Date().toISOString(),
      status: "in_pool",
      spotlightProductId: prods[0].id
    };
    saveUsers();
    renderSellerDash();
    syncRoundApplyUi();
  }

  function applyForGoldenRound() {
    applyForRound("golden");
  }

  function applyForLightningRound() {
    applyForRound("lightning");
  }

  /** Delegated clicks on #sell-content (capture) + onclick fallback on buttons. */
  function lsSellHqApplyClick(ev) {
    var t = ev.target;
    if (!t) return;
    if (t.nodeType === 3 && t.parentElement) t = t.parentElement;
    if (!t || typeof t.closest !== "function") return;
    var btn = t.closest("[data-ls-hq-apply]");
    if (!btn || btn.disabled) return;
    var kind = btn.getAttribute("data-ls-hq-apply");
    if (kind === "lightning") {
      ev.preventDefault();
      if (typeof applyForLightningRound === "function") applyForLightningRound();
    } else if (kind === "golden") {
      ev.preventDefault();
      if (typeof applyForGoldenRound === "function") applyForGoldenRound();
    }
  }

  function notifyUpcoming(btn) {
    var row = btn && btn.closest ? btn.closest(".upcoming-row") : null;
    var titleEl = row ? row.querySelector(".upcoming-info-title") : null;
    var timeEl = row ? row.querySelector(".upcoming-time") : null;
    var title = titleEl ? titleEl.textContent.trim() : "this stream";
    var time = timeEl ? timeEl.textContent.replace(/\s+/g, " ").trim() : "";
    if (!SESSION || !USERS[SESSION.email]) {
      pendingUpcomingNotify = { btn: btn, title: title, time: time };
      openAuth("signup");
      var sub = document.getElementById("auth-sub");
      if (sub) sub.textContent = "Create an account to get notified before " + title + ".";
      return;
    }
    saveUpcomingNotification(title, time, btn);
  }

  function saveUpcomingNotification(title, time, btn) {
    var u = USERS[SESSION.email];
    if (!u.notifications) u.notifications = [];
    var key = title + "|" + time;
    if (!u.notifications.some(function (n) { return n.key === key; })) {
      u.notifications.push({ key: key, title: title, time: time, createdAt: Date.now() });
      saveUsers();
    }
    if (btn) {
      btn.classList.add("is-on");
      btn.disabled = true;
      btn.textContent = "Notifying";
      btn.setAttribute("aria-label", "Notifications enabled for " + title);
    }
  }

  function completePendingUpcomingNotify() {
    if (!pendingUpcomingNotify || !SESSION || !USERS[SESSION.email]) return;
    saveUpcomingNotification(pendingUpcomingNotify.title, pendingUpcomingNotify.time, pendingUpcomingNotify.btn);
    pendingUpcomingNotify = null;
  }

  function selectActionCard(card) {
    if (!card) return;
    var key = card.getAttribute("data-action-card") || "poll";
    var content = {
      poll: {
        label: "Live decision poll",
        meta: "1,284 watching · 42 voting now",
        text: "Which sneaker color should Casey discount next?",
        sub: "Every vote captures buyer intent and gives shoppers a reason to come back.",
        options: [
          ["Cherry Red", "48%"],
          ["Bone White", "32%"],
          ["Midnight Black", "20%"]
        ],
        meter: "68%",
        reward: "Reward: voters get a 5% comeback code after the stream.",
        signals: ["42", "68%", "+19%"],
        chips: ["Vote captured", "Segment tagged", "Discount queued"],
        cta: "Try polls in Watch →"
      },
      quiz: {
        label: "Shoppable brand quiz",
        meta: "890 watching · 216 quiz streaks",
        text: "What makes this serum launch limited edition?",
        sub: "Fast questions teach product value while making the brand story memorable.",
        options: [
          ["Small-batch formula", "Correct"],
          ["Random packaging", "Nope"],
          ["Older stock", "Nope"]
        ],
        meter: "82%",
        reward: "Reward: correct answers earn $8 buyer credit for checkout.",
        signals: ["216", "82%", "+24%"],
        chips: ["Education moment", "Credit earned", "Checkout nudged"],
        cta: "Launch quiz flow →"
      },
      mission: {
        label: "Loyalty mission chain",
        meta: "567 watching · 91 missions active",
        text: "Complete 3 actions to unlock next-drop savings.",
        sub: "Action-based rewards turn follows, shares, and return visits into loyalty loops.",
        options: [
          ["Follow seller", "Done"],
          ["Answer chat prompt", "Live"],
          ["Return tomorrow", "Queued"]
        ],
        meter: "54%",
        reward: "Reward: finish the chain to unlock 10% off the seller's next live.",
        signals: ["91", "54%", "+31%"],
        chips: ["Follow verified", "Reminder set", "Next drop saved"],
        cta: "Create a mission →"
      }
    };
    document.querySelectorAll(".action-card").forEach(function (el) {
      el.classList.toggle("active", el === card);
    });
    var item = content[key] || content.poll;
    var labelEl = document.getElementById("action-preview-label");
    var metaEl = document.getElementById("action-room-meta");
    var textEl = document.getElementById("action-preview-text");
    var subEl = document.getElementById("action-preview-sub");
    var optionsEl = document.getElementById("action-preview-options");
    var meterEl = document.getElementById("action-meter-fill");
    var rewardEl = document.getElementById("action-preview-reward");
    var sigOne = document.getElementById("action-signal-one");
    var sigTwo = document.getElementById("action-signal-two");
    var sigThree = document.getElementById("action-signal-three");
    var timelineEl = document.getElementById("action-timeline");
    var ctaEl = document.getElementById("action-preview-cta");
    if (labelEl) labelEl.textContent = item.label;
    if (metaEl) metaEl.textContent = item.meta;
    if (textEl) textEl.textContent = item.text;
    if (subEl) subEl.textContent = item.sub;
    if (optionsEl) {
      optionsEl.innerHTML = item.options.map(function (opt) {
        return "<div class=\"action-option\"><span>" + opt[0] + "</span><span>" + opt[1] + "</span></div>";
      }).join("");
    }
    if (meterEl) meterEl.style.width = item.meter;
    if (rewardEl) rewardEl.textContent = item.reward;
    if (sigOne) sigOne.textContent = item.signals[0];
    if (sigTwo) sigTwo.textContent = item.signals[1];
    if (sigThree) sigThree.textContent = item.signals[2];
    if (timelineEl) {
      timelineEl.innerHTML = item.chips.map(function (chip) {
        return "<span class=\"action-chip\">" + chip + "</span>";
      }).join("");
    }
    if (ctaEl) ctaEl.textContent = item.cta;
  }

  function syncLightshopSearchInputs(val) {
    ["wt-search-input", "global-search-input", "home-search-input"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = val;
    });
  }

  function flushPendingWatchSearch() {
    var pendingQS = window.__lsPendingWatchSearch;
    if (pendingQS === undefined || pendingQS === null) return false;
    if (typeof window.wtSearch !== "function") return false;
    window.__lsPendingWatchSearch = undefined;
    syncLightshopSearchInputs(pendingQS);
    window.wtSearch(pendingQS);
    return true;
  }

  function retryPendingWatchSearch() {
    var tries = 0;
    function tick() {
      if (flushPendingWatchSearch()) return;
      if (window.__lsPendingWatchSearch === undefined || window.__lsPendingWatchSearch === null) return;
      tries += 1;
      if (tries <= 20) window.setTimeout(tick, 25);
    }
    tick();
  }

  function lightshopSearch(query) {
    var q = String(query || "").trim().replace(/\s+/g, " ");
    if (typeof window.go !== "function") return;
    window.__lsPendingWatchSearch = q;
    syncLightshopSearchInputs(q);
    go("watch");
    retryPendingWatchSearch();
  }

  function bindLightshopSearchForms() {
    [
      ["global-search", "global-search-input"],
      ["home-search-input", "home-search-input"],
      ["wt-search-input", "wt-search-input"]
    ].forEach(function (pair) {
      var form = document.getElementById(pair[0]);
      var inputId = pair[1];
      if (form && form.tagName !== "FORM") form = form.form;
      if (!form && pair[0] === inputId) {
        var input = document.getElementById(inputId);
        form = input && input.form;
      }
      if (!form || form.__lsSearchBound) return;
      form.__lsSearchBound = true;
      form.addEventListener("submit", function (event) {
        var input = document.getElementById(inputId);
        event.preventDefault();
        event.stopImmediatePropagation();
        lightshopSearch(input ? input.value : "");
      }, true);
    });
  }

  function removeProduct(id) {
    if (!SESSION || !USERS[SESSION.email]) return;
    var u = USERS[SESSION.email];
    ensureSellerForUser(u);
    u.seller.products = (u.seller.products || []).filter(function (p) { return p.id !== id; });
    saveUsers();
    renderSellerDash();
  }

  var authOv = document.getElementById("auth-overlay");
  if (authOv) authOv.addEventListener("click", function (e) { if (e.target === this) closeAuth(); });
  var addOv = document.getElementById("addprod-overlay");
  if (addOv) addOv.addEventListener("click", function (e) { if (e.target === this) closeAddProduct(); });

  var spToasts = [
    { msg: "Alex M. just bought Air Trainer Pro", sub: "2 seconds ago · Casey Rivera's stream" },
    { msg: "Sarah bought Glow Up Kit — 35% off!", sub: "just now · Maya R.'s stream" },
    { msg: "Mike grabbed the MagSafe Stand deal", sub: "12 seconds ago · Flash Drop" },
    { msg: "Jamie just bought Vintage Fender Bundle", sub: "28 seconds ago · Dev L.'s stream" },
    { msg: "Emma bought the Linen Throw Bundle", sub: "1 minute ago · Sofia C.'s stream" },
    { msg: "Tyler just grabbed the Gym Starter Kit", sub: "just now · Ryan M.'s stream" },
    { msg: "Nina bought a Monstera Trio", sub: "45 seconds ago · Nina G.'s stream" }
  ];
  var spIdx = 0;
  function showToast() {
    var t = spToasts[spIdx % spToasts.length]; spIdx++;
    var el = document.getElementById("sp-toast");
    if (!el) return;
    var msg = document.getElementById("sp-msg");
    var sub = document.getElementById("sp-sub");
    if (!msg || !sub) return;
    msg.textContent = t.msg;
    sub.textContent = t.sub;
    el.style.transform = "translateX(0)";
    setTimeout(function () { el.style.transform = "translateX(-120%)"; }, 4000);
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".follow-btn");
    if (!btn) return;
    var fid = btn.getAttribute("data-follow-id");
    if (fid) {
      e.preventDefault();
      e.stopPropagation();
      toggleFollow(fid, btn);
      return;
    }
    var card = btn.closest(".host-card");
    if (!card) return;
    var nameEl = card.querySelector(".host-name");
    if (!nameEl) return;
    var host = ALL_HOSTS.find(function (h) { return h.name === nameEl.textContent.trim(); });
    if (!host) return;
    e.preventDefault();
    e.stopPropagation();
    toggleFollow(host.id, btn);
  });

  if (SESSION && USERS[SESSION.email]) onLogin(true);
  setTimeout(showToast, 3000);
  setInterval(showToast, 12000);
  setTimeout(function () {
    var b = document.getElementById("notify-banner");
    if (b) b.style.display = "flex";
  }, 20000);

  window.openAuth = openAuth;
  window.toggleFollow = toggleFollow;
  window.isFollowing = isFollowing;
  window.openSellerSignup = function () { go("sell"); };
  window.closeSellerSignup = function () {};
  window.openAddProduct = openAddProduct;
  window.closeAddProduct = closeAddProduct;
  window.pickEmoji = pickEmoji;
  window.saveProduct = saveProduct;
  window.removeProduct = removeProduct;
  window.submitAuth = submitAuth;
  window.switchTab = switchTab;
  window.closeAuth = closeAuth;
  window.logout = logout;
  window.go = go;
  window.startSellerLiveCamera = startSellerLiveCamera;
  window.stopSellerLiveCamera = stopSellerLiveCamera;
  window.goLiveWithCamera = goLiveWithCamera;
  window.lsPinProductAndGoLive = lsPinProductAndGoLive;
  window.lsPersistBroadcastPrefs = lsPersistBroadcastPrefs;
  window.lsBuildSellerWatchStream = lsBuildSellerWatchStream;
  window.openHomePrismStudio = openHomePrismStudio;
  window.renderFollowing = renderFollowing;
  window.openFollowedCreator = openFollowedCreator;
  window.syncFollowButtons = syncFollowButtons;
  window.openCheckout = openCheckout;
  window.closeCheckout = closeCheckout;
  window.submitCheckout = submitCheckout;
  window.applyForLightningRound = applyForLightningRound;
  window.applyForGoldenRound = applyForGoldenRound;
  window.notifyUpcoming = notifyUpcoming;
  window.selectActionCard = selectActionCard;
  window.lightshopSearch = lightshopSearch;
  window.openAccount = openAccount;
  window.closeAccount = closeAccount;
  window.openAvatarLab = openAvatarLab;
  window.closeAvatarLab = closeAvatarLab;
  window.saveSellerAvatarFromLab = saveSellerAvatarFromLab;
  window.lsHqNav = lsHqNav;
  window.lsPickLabEmoji = lsPickLabEmoji;
  window.lsSyncAvatarLabPreview = lsSyncAvatarLabPreview;
  window.lsAvatarLabHandlePhoto = lsAvatarLabHandlePhoto;
  window.lsAvatarLabClearPhoto = lsAvatarLabClearPhoto;

  bindLightshopSearchForms();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindLightshopSearchForms);
  }

  try {
    localStorage.removeItem("lightshop-theme");
  } catch (_) {}
  try {
    document.documentElement.removeAttribute("data-theme");
  } catch (_) {}

  applyPublishSettings();
  try {
    document.documentElement.classList.add("ls-ui-ready");
  } catch (_) {}

  var bootCreatorId = readCreatorIdFromHash();
  if (bootCreatorId) {
    ensureWatchScriptsInjected();
    if (typeof window.lsApplyCreatorFromUrl === "function") {
      window.lsApplyCreatorFromUrl(bootCreatorId);
    }
    if (window.__creatorProfile) go("creator");
    else {
      var bootCat2 = readWatchCategoryFromHash();
      var bootStream2 = readWatchStreamIdFromHash();
      if (bootCat2 || bootStream2) go("watch");
      else go("home");
    }
  } else {
    var bootCat = readWatchCategoryFromHash();
    var bootStream = readWatchStreamIdFromHash();
    if (bootCat || bootStream) go("watch");
    else go("home");
  }

  window.openWatchCategory = openWatchCategory;
  window.openWatchStreamById = openWatchStreamById;
})();
