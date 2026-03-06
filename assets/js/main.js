// main.js

document.addEventListener("DOMContentLoaded", () => {

  /* =========================================
     UTILITIES
     ========================================= */

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const isMobile = () => window.matchMedia("(max-width: 768px)").matches;


  /* =========================================
     DYNAMIC YEAR
     ========================================= */

  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();


  /* =========================================
     NAV — SCROLL SHADOW + HAMBURGER
     ========================================= */

  const header = $(".site-header");
  const navToggle = $(".nav-toggle");
  const nav = $(".nav");
  const navOverlay = $(".nav-overlay");

  // Sticky shadow
  if (header) {
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Hamburger open/close
  function toggleNav(force) {
    const open = force !== undefined ? force : !nav?.classList.contains("open");
    nav?.classList.toggle("open", open);
    navOverlay?.classList.toggle("open", open);
    navToggle?.classList.toggle("open", open);
    navToggle?.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  }

  navToggle?.addEventListener("click", () => toggleNav());
  navOverlay?.addEventListener("click", () => toggleNav(false));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") toggleNav(false);
  });


  /* =========================================
     HERO PARALLAX
     ========================================= */

  const heroBg = $(".hero-bg");
  if (heroBg && !isMobile()) {
    window.addEventListener("scroll", () => {
      heroBg.style.transform = `translateY(${window.scrollY * 0.3}px)`;
    }, { passive: true });
  }


  /* =========================================
     ANIMATIONS — FADE UP + REVEAL
     ========================================= */

  // Fade up on load
  window.addEventListener("load", () => {
    $$(".fade-up").forEach(el => el.classList.add("active"));
  });

  // Scroll reveal with IntersectionObserver (better perf than scroll events)
  const revealObserver = new IntersectionObserver(
    entries => entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("active");
        revealObserver.unobserve(e.target); // fire once
      }
    }),
    { threshold: 0.12 }
  );

  $$(".reveal").forEach(el => revealObserver.observe(el));


  /* =========================================
     FAQ ACCORDION
     ========================================= */

  const faqTriggers = $$(".faq-trigger");

  if (faqTriggers.length) {
    faqTriggers.forEach(trigger => {
      const body = $("#" + trigger.getAttribute("aria-controls"));
      if (!body) return;

      // Let CSS max-height handle visibility
      body.removeAttribute("hidden");

      trigger.addEventListener("click", () => {
        const isOpen = trigger.getAttribute("aria-expanded") === "true";

        // Close all
        faqTriggers.forEach(t => {
          const b = $("#" + t.getAttribute("aria-controls"));
          t.setAttribute("aria-expanded", "false");
          b?.classList.remove("is-open");
        });

        // Open clicked if it was closed
        if (!isOpen) {
          trigger.setAttribute("aria-expanded", "true");
          body.classList.add("is-open");
        }
      });
    });

    // Open first by default
    const firstTrigger = faqTriggers[0];
    const firstBody = $("#" + firstTrigger.getAttribute("aria-controls"));
    firstTrigger.setAttribute("aria-expanded", "true");
    firstBody?.classList.add("is-open");
  }


  /* =========================================
     CONTACT FORM
     ========================================= */

  const emailInput = $("#contact-email");
  const emailError = $("#email-error");

  function validateEmail() {
    if (!emailInput) return true;
    const val = emailInput.value.trim();
    if (!val) {
      showFieldError(emailError, emailInput, "Email is required.");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      showFieldError(emailError, emailInput, "Please enter a valid email address.");
      return false;
    }
    clearFieldError(emailError, emailInput);
    return true;
  }

  function showFieldError(errorEl, inputEl, msg) {
    if (errorEl) errorEl.textContent = msg;
    inputEl?.setAttribute("aria-invalid", "true");
    if (inputEl) inputEl.style.borderColor = "var(--red)";
  }

  function clearFieldError(errorEl, inputEl) {
    if (errorEl) errorEl.textContent = "";
    inputEl?.removeAttribute("aria-invalid");
    if (inputEl) inputEl.style.borderColor = "";
  }

  if (emailInput) {
    emailInput.addEventListener("blur", validateEmail);
    emailInput.addEventListener("input", () => {
      if (emailError?.textContent) validateEmail();
    });
  }

  // Hours badge — open/closed
  const hoursBadge = $(".hours-badge");
  if (hoursBadge) {
    const now  = new Date();
    const day  = now.getDay();   // 0=Sun … 6=Sat
    const hour = now.getHours();
    const isOpen = day !== 5 && day !== 6 && hour >= 9 && hour < 17; // Sun–Thu 9:00–17:00, closed Fri & Sat
    hoursBadge.textContent       = isOpen ? "Open Now"   : "Closed Now";
    hoursBadge.style.background  = isOpen ? "#0a8a3f"    : "#555";
  }


  /* =========================================
     SERVICES PAGE
     ========================================= */

  // Subtle image parallax (desktop only)
  const serviceImgs = $$(".service-img");
  if (!isMobile() && serviceImgs.length) {
    window.addEventListener("scroll", () => {
      serviceImgs.forEach(img => {
        const rect   = img.getBoundingClientRect();
        const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * 0.06;
        img.style.transform = `scale(1) translateY(${offset}px)`;
      });
    }, { passive: true });
  }

  // Smooth scroll to hash target on services page
  const hash = window.location.hash;
  if (hash) {
    const target = $(hash);
    if (target) {
      setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 300);
    }
  }

});


/* =========================================
   EMAILJS CONFIG
   ========================================= */

const EMAILJS_PUBLIC_KEY  = "r9dCRPXmVonk4vfYo";
const EMAILJS_SERVICE_ID  = "service_w6bmedz";
const EMAILJS_TEMPLATE_ID = "template_vpbbp5h";


/* =========================================
   CONTACT FORM SUBMIT (called from onclick)
   ========================================= */

function handleFormSubmit() {
  const emailInput  = document.getElementById("contact-email");
  const emailError  = document.getElementById("email-error");
  const sendBtn     = document.getElementById("sendBtn");
  const formSuccess = document.getElementById("formSuccess");
  const btnText     = sendBtn?.querySelector(".btn-text");

  if (!emailInput) return;

  // Validate email
  const val = emailInput.value.trim();
  const setError = msg => {
    if (emailError) emailError.textContent = msg;
    emailInput.setAttribute("aria-invalid", "true");
    emailInput.style.borderColor = "var(--red)";
    emailInput.focus();
  };

  if (!val)                                     return setError("Email is required.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return setError("Please enter a valid email address.");

  // Clear error state
  if (emailError) emailError.textContent = "";
  emailInput.removeAttribute("aria-invalid");
  emailInput.style.borderColor = "";

  // Lock button
  if (sendBtn) {
    sendBtn.disabled = true;
    if (btnText) btnText.textContent = "Sending...";
  }

  // Grab all form fields
  const templateParams = {
    from_name:  document.getElementById("contact-name")?.value.trim()    || "",
    from_email: val,
    company:    document.getElementById("contact-company")?.value.trim() || "",
    service:    document.getElementById("contact-service")?.value        || "",
    message:    document.getElementById("contact-message")?.value.trim() || "",
  };

  // Send via EmailJS
  emailjs
    .send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams, EMAILJS_PUBLIC_KEY)
    .then(() => {
      if (formSuccess) {
        formSuccess.removeAttribute("hidden");
        formSuccess.focus();
      }
    })
    .catch(err => {
      console.error("EmailJS error:", err);
      if (sendBtn) {
        sendBtn.disabled = false;
        if (btnText) btnText.textContent = "Send Message";
      }
      alert("Something went wrong. Please try again or contact us directly.");
    });
}