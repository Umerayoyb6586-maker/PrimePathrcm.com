/* ==========================================================================
   PrimePath RCM — behavior
   ========================================================================== */
(function () {
  "use strict";

  /* ---------------------------------------------------------------- */
  /* Footer year                                                       */
  /* ---------------------------------------------------------------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------------------------------------------------------- */
  /* Header: scrolled state                                            */
  /* ---------------------------------------------------------------- */
  var header = document.getElementById("siteHeader");
  function updateHeaderState() {
    if (!header) return;
    if (window.scrollY > 12) header.classList.add("is-scrolled");
    else header.classList.remove("is-scrolled");
  }
  updateHeaderState();
  window.addEventListener("scroll", updateHeaderState, { passive: true });

  /* ---------------------------------------------------------------- */
  /* Claim path — signature scroll progress bar                        */
  /* ---------------------------------------------------------------- */
  var claimFill = document.getElementById("claimPathFill");
  function updateClaimPath() {
    if (!claimFill) return;
    var doc = document.documentElement;
    var scrollTop = window.scrollY || doc.scrollTop;
    var scrollHeight = doc.scrollHeight - doc.clientHeight;
    var pct = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    claimFill.style.width = Math.min(100, Math.max(0, pct)) + "%";
  }
  updateClaimPath();
  window.addEventListener("scroll", updateClaimPath, { passive: true });
  window.addEventListener("resize", updateClaimPath);

  /* ---------------------------------------------------------------- */
  /* Mobile nav toggle                                                 */
  /* ---------------------------------------------------------------- */
  var navToggle = document.getElementById("navToggle");
  var mainNav = document.getElementById("mainNav");

  function closeNav() {
    if (!header || !navToggle) return;
    header.classList.remove("nav-open");
    navToggle.setAttribute("aria-expanded", "false");
  }
  function toggleNav() {
    if (!header || !navToggle) return;
    var isOpen = header.classList.toggle("nav-open");
    navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  }
  if (navToggle) {
    navToggle.addEventListener("click", toggleNav);
  }
  if (mainNav) {
    mainNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });
  }

  /* ---------------------------------------------------------------- */
  /* Smooth in-page scrolling with header offset                       */
  /* ---------------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = link.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var headerH = header ? header.offsetHeight : 0;
      var top = target.getBoundingClientRect().top + window.scrollY - headerH + 1;
      window.scrollTo({ top: top, behavior: "smooth" });
    });
  });

  /* ---------------------------------------------------------------- */
  /* Schedule-a-demo modal                                             */
  /* ---------------------------------------------------------------- */
  var demoModal = document.getElementById("demoModal");
  var demoFormView = document.getElementById("demoFormView");
  var demoSuccessView = document.getElementById("demoSuccessView");
  var demoForm = document.getElementById("demoForm");
  var demoFormError = document.getElementById("demoFormError");
  var lastFocusedEl = null;

  function openDemoModal() {
    if (!demoModal) return;
    lastFocusedEl = document.activeElement;
    demoModal.classList.add("is-open");
    demoModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    var firstField = demoModal.querySelector("input, textarea, button");
    if (firstField) firstField.focus();
    document.addEventListener("keydown", handleModalKeydown);
  }

  function closeDemoModal() {
    if (!demoModal) return;
    demoModal.classList.remove("is-open");
    demoModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    document.removeEventListener("keydown", handleModalKeydown);
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") lastFocusedEl.focus();
    // reset to form view after the close transition
    window.setTimeout(function () {
      if (demoFormView) demoFormView.hidden = false;
      if (demoSuccessView) demoSuccessView.hidden = true;
      if (demoForm) demoForm.reset();
      if (demoFormError) demoFormError.classList.remove("is-visible");
    }, 250);
  }

  function handleModalKeydown(e) {
    if (e.key === "Escape") closeDemoModal();
  }

  document.querySelectorAll("[data-open-demo]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      openDemoModal();
    });
  });
  document.querySelectorAll("[data-close-demo]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      closeDemoModal();
    });
  });

  if (demoForm) {
    demoForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (demoFormError) demoFormError.classList.remove("is-visible");

      var data = new FormData(demoForm);
      var name = (data.get("name") || "").toString().trim();
      var practice = (data.get("practice") || "").toString().trim();
      var email = (data.get("email") || "").toString().trim();

      if (!name || !practice || !email) {
        if (demoFormError) {
          demoFormError.textContent = "Please fill in your name, practice, and email.";
          demoFormError.classList.add("is-visible");
        }
        return;
      }

      var submitBtn = demoForm.querySelector(".demo-form__submit");
      var submitLabel = demoForm.querySelector(".demo-form__submit-label");
      var originalLabel = submitLabel ? submitLabel.textContent : null;
      if (submitBtn) submitBtn.setAttribute("disabled", "true");
      if (submitLabel) submitLabel.textContent = "Sending...";

      /* Sends the request straight to your inbox via FormSubmit
         (https://formsubmit.co) — no backend needed. The very first
         submission after this goes live will land as an "Activate
         Form" confirmation email; click the link in it once, and every
         submission after that arrives normally. */
      fetch(demoForm.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data
      })
        .then(function (response) {
          if (!response.ok) throw new Error("Request failed");
          return response.json().catch(function () { return {}; });
        })
        .then(function () {
          if (demoFormView) demoFormView.hidden = true;
          if (demoSuccessView) demoSuccessView.hidden = false;
          var successHeading = demoSuccessView ? demoSuccessView.querySelector("h3") : null;
          if (successHeading) successHeading.focus();
        })
        .catch(function () {
          if (demoFormError) {
            demoFormError.textContent = "Something went wrong sending your request — please try again, or reach us directly by phone, email, or WhatsApp.";
            demoFormError.classList.add("is-visible");
          }
        })
        .finally(function () {
          if (submitBtn) submitBtn.removeAttribute("disabled");
          if (submitLabel && originalLabel) submitLabel.textContent = originalLabel;
        });
    });
  }

  /* ---------------------------------------------------------------- */
  /* Hero claim network — canvas particle/connection animation          */
  /* ---------------------------------------------------------------- */
  (function initHeroNetwork() {
    var canvas = document.getElementById("heroNetwork");
    if (!canvas || !canvas.getContext) return;

    var heroSection = canvas.closest(".hero");
    var ctx = canvas.getContext("2d");
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var DPR = Math.min(window.devicePixelRatio || 1, 2);
    var width = 0, height = 0;
    var nodes = [];
    var rafId = null;
    var running = false;

    // Brand palette for nodes/links — warm gold as the lead tone, a cooler
    // slate-blue as a quiet secondary, both pulled from the CSS tokens.
    var COLORS = {
      link: "217, 180, 99",     // gold-light
      linkAlt: "76, 127, 176",  // info blue
      node: "217, 180, 99",
      nodeHub: "244, 239, 224"  // cream, for the larger "hub" nodes
    };

    var LINK_DIST = 150;       // max distance to draw a connecting line
    var LINK_DIST_SQ = LINK_DIST * LINK_DIST;

    function nodeCountFor(w, h) {
      var area = w * h;
      var count = Math.round(area / 15000);
      return Math.max(28, Math.min(count, 95));
    }

    function makeNode(w, h) {
      var isHub = Math.random() < 0.12;
      var speed = isHub ? 0.055 : 0.11;
      var angle = Math.random() * Math.PI * 2;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: Math.cos(angle) * speed * (0.5 + Math.random()),
        vy: Math.sin(angle) * speed * (0.5 + Math.random()),
        size: isHub ? 5 + Math.random() * 4 : 1.6 + Math.random() * 2.2,
        hub: isHub,
        twinkleOffset: Math.random() * Math.PI * 2
      };
    }

    function resize() {
      var rect = heroSection.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * DPR);
      canvas.height = Math.round(height * DPR);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

      var target = nodeCountFor(width, height);
      if (nodes.length === 0) {
        nodes = [];
        for (var i = 0; i < target; i++) nodes.push(makeNode(width, height));
      } else if (nodes.length < target) {
        while (nodes.length < target) nodes.push(makeNode(width, height));
      } else if (nodes.length > target) {
        nodes.length = target;
      }
    }

    function step(t) {
      ctx.clearRect(0, 0, width, height);

      // update + draw nodes
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < -20) n.x = width + 20;
        if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        if (n.y > height + 20) n.y = -20;
      }

      // draw links (only check forward pairs to avoid double work)
      for (var a = 0; a < nodes.length; a++) {
        var na = nodes[a];
        for (var b = a + 1; b < nodes.length; b++) {
          var nb = nodes[b];
          var dx = na.x - nb.x;
          var dy = na.y - nb.y;
          var distSq = dx * dx + dy * dy;
          if (distSq > LINK_DIST_SQ) continue;
          var proximity = 1 - distSq / LINK_DIST_SQ;
          var opacity = proximity * 0.32;
          var useAlt = (a + b) % 7 === 0;
          ctx.strokeStyle = "rgba(" + (useAlt ? COLORS.linkAlt : COLORS.link) + ", " + opacity.toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(na.x, na.y);
          ctx.lineTo(nb.x, nb.y);
          ctx.stroke();
        }
      }

      // draw nodes as small squares (hubs slightly larger + brighter),
      // matching the "network of claims" motif
      for (var j = 0; j < nodes.length; j++) {
        var node = nodes[j];
        var twinkle = 0.75 + 0.25 * Math.sin(t / 1400 + node.twinkleOffset);
        var s = node.size;
        ctx.fillStyle = node.hub
          ? "rgba(" + COLORS.nodeHub + ", " + (0.55 * twinkle).toFixed(3) + ")"
          : "rgba(" + COLORS.node + ", " + (0.7 * twinkle).toFixed(3) + ")";
        if (node.hub) {
          ctx.shadowColor = "rgba(217, 180, 99, 0.55)";
          ctx.shadowBlur = 10;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.fillRect(node.x - s / 2, node.y - s / 2, s, s);
      }
      ctx.shadowBlur = 0;

      if (running) rafId = window.requestAnimationFrame(step);
    }

    function start() {
      if (running) return;
      running = true;
      rafId = window.requestAnimationFrame(step);
    }
    function stop() {
      running = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = null;
    }

    resize();

    if (reduceMotion) {
      // Draw a single static frame — no continuous animation.
      step(0);
    } else {
      start();
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) stop();
        else start();
      });
    }

    var resizeTimer;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        resize();
        if (reduceMotion) step(0);
      }, 150);
    });
  })();

  /* ---------------------------------------------------------------- */
  /* Scroll reveal for section headers / cards                         */
  /* ---------------------------------------------------------------- */
  var revealTargets = document.querySelectorAll(
    ".section-head, .about-fact, .offer-card, .process-step, .platform-feature, " +
    ".software-chip, .contact__card, .founder__photo-wrap, .founder__content, " +
    ".rate-badge, .whyus__table"
  );

  if ("IntersectionObserver" in window) {
    revealTargets.forEach(function (el) { el.setAttribute("data-reveal", ""); });
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealTargets.forEach(function (el) { observer.observe(el); });
  }
})();