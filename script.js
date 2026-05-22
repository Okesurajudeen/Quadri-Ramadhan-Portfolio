/**
 * Portfolio interactions — scroll reveal, magnetic buttons, nav, contact
 */

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* --- Init on load --- */
document.addEventListener("DOMContentLoaded", () => {
  initYear();
  initPageReady();
  initNav();
  initHeaderScroll();
  initReveal();
  initHeroTypewriter();
  initMagneticButtons();
  initContactForm();
  initSmoothAnchors();
});

function initYear() {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

function initPageReady() {
  document.body.classList.add("is-loading");
  requestAnimationFrame(() => {
    document.body.classList.remove("is-loading");
    document.body.classList.add("is-ready");
    document.querySelectorAll(".hero .reveal[data-delay]").forEach((el) => {
      const delay = parseInt(el.getAttribute("data-delay") || "0", 10);
      el.style.setProperty("--delay", delay);
    });
  });
}

/* --- Navigation --- */
function initNav() {
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  if (!navToggle || !navMenu) return;

  navToggle.addEventListener("click", () => {
    const open = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!open));
    navMenu.classList.toggle("is-open", !open);
    document.body.style.overflow = !open ? "hidden" : "";
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navToggle.setAttribute("aria-expanded", "false");
      navMenu.classList.remove("is-open");
      document.body.style.overflow = "";
    });
  });
}

function initHeaderScroll() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const update = () => {
    header.setAttribute("data-scrolled", window.scrollY > 24 ? "true" : "false");
  };

  update();
  window.addEventListener("scroll", update, { passive: true });
}

/* --- Hero typewriter + scroll hide + rewrite on return --- */
function initHeroTypewriter() {
  const wrap = document.getElementById("heroTypewriter");
  const textEl = wrap?.querySelector(".hero-typewriter-text");
  if (!wrap || !textEl) return;

  const segments = [
    { text: "I build ", em: false },
    { text: "digital systems", em: true },
    { text: " that turn brand visibility into measurable growth.", em: false },
  ];

  const chars = segments.flatMap((seg) =>
    [...seg.text].map((ch) => ({ ch, em: seg.em }))
  );

  const TYPE_SPEED = 42;
  let typeGeneration = 0;
  let typingTimer = null;
  let isScrolledAway = false;

  const escapeChar = (ch) => {
    if (ch === "<") return "&lt;";
    if (ch === ">") return "&gt;";
    if (ch === "&") return "&amp;";
    return ch;
  };

  const renderHTML = (count) => {
    let html = "";
    let emOpen = false;

    for (let i = 0; i < count; i++) {
      const { ch, em } = chars[i];
      const isLast = i === count - 1;

      if (em && !emOpen) {
        html += "<em>";
        emOpen = true;
      }
      if (!em && emOpen) {
        html += "</em>";
        emOpen = false;
      }

      const charHtml = escapeChar(ch);
      if (isLast && count > 0 && !prefersReducedMotion) {
        html += `<span class="typewriter-char-bounce">${charHtml}</span>`;
      } else {
        html += charHtml;
      }
    }
    if (emOpen) html += "</em>";
    textEl.innerHTML = html;
  };

  const cancelTyping = () => {
    typeGeneration += 1;
    if (typingTimer) {
      clearTimeout(typingTimer);
      typingTimer = null;
    }
  };

  const triggerBounce = (className, duration = 650) => {
    wrap.classList.remove("is-reveal-bounce", "is-finish-bounce");
    void wrap.offsetWidth;
    wrap.classList.add(className);
    setTimeout(() => wrap.classList.remove(className), duration);
  };

  const showComplete = (gen) => {
    if (gen !== typeGeneration) return;
    renderHTML(chars.length);
    wrap.classList.remove("is-typing");
    wrap.classList.add("is-complete");
    triggerBounce("is-finish-bounce");
  };

  const startTypewriter = () => {
    if (isScrolledAway) return;

    if (prefersReducedMotion) {
      cancelTyping();
      renderHTML(chars.length);
      wrap.classList.remove("is-away", "is-typing");
      wrap.classList.add("is-complete");
      return;
    }

    cancelTyping();
    const gen = typeGeneration;

    wrap.classList.remove("is-away", "is-complete", "is-finish-bounce");
    wrap.classList.add("is-typing");
    textEl.innerHTML = "";
    triggerBounce("is-reveal-bounce", 550);

    let i = 0;

    const tick = () => {
      if (gen !== typeGeneration) return;

      if (i < chars.length) {
        renderHTML(i + 1);
        i += 1;
        typingTimer = setTimeout(tick, TYPE_SPEED);
      } else {
        showComplete(gen);
      }
    };

    typingTimer = setTimeout(tick, 280);
  };

  const updateScrollState = () => {
    const rect = wrap.getBoundingClientRect();
    const headerOffset = 76;
    const scrolledPast = rect.bottom < headerOffset + 20 || rect.top < -rect.height * 0.35;

    if (scrolledPast && !isScrolledAway) {
      isScrolledAway = true;
      cancelTyping();
      wrap.classList.add("is-away");
      wrap.classList.remove("is-typing", "is-complete", "is-reveal-bounce", "is-finish-bounce");
    } else if (!scrolledPast && isScrolledAway) {
      isScrolledAway = false;
      wrap.classList.remove("is-away");
      startTypewriter();
    }
  };

  if (!prefersReducedMotion) {
    setTimeout(() => {
      if (!isScrolledAway) startTypewriter();
    }, 400);
  } else {
    renderHTML(chars.length);
    wrap.classList.add("is-complete");
  }

  updateScrollState();
  window.addEventListener("scroll", updateScrollState, { passive: true });
  window.addEventListener("resize", updateScrollState, { passive: true });
}

/* --- Scroll reveal --- */
function initReveal() {
  const reveals = document.querySelectorAll(".reveal");
  if (!reveals.length) return;

  if (prefersReducedMotion) {
    reveals.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  reveals.forEach((el) => {
    const delay = el.getAttribute("data-delay");
    if (delay) el.style.transitionDelay = `${delay}ms`;
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { root: null, rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
  );

  reveals.forEach((el) => {
    if (!el.closest(".hero")) observer.observe(el);
  });

  document.querySelectorAll(".hero .reveal").forEach((el) => {
    setTimeout(() => el.classList.add("is-visible"), 80);
  });
}

/* --- Magnetic buttons --- */
function initMagneticButtons() {
  if (prefersReducedMotion || window.matchMedia("(pointer: coarse)").matches) return;

  const strength = 12;

  document.querySelectorAll("[data-magnetic]").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.18}px, ${y * 0.18}px)`;
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });
}

/* --- Contact form --- */
function initContactForm() {
  const contactForm = document.getElementById("contactForm");
  const formNote = document.getElementById("formNote");
  if (!contactForm) return;

  const subjectLabels = {
    strategy: "Strategy & brand",
    web: "Web / product build",
    design: "Design & campaigns",
    data: "Data & dashboards",
    realestate: "Real estate package",
  };

  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(contactForm);
    const name = data.get("name");
    const email = data.get("email");
    const subject = data.get("subject");
    const message = data.get("message");

    const subjectLine = `Project Brief: ${subjectLabels[subject] || subject} — ${name}`;
    const body = `Name: ${name}\nEmail: ${email}\nProject type: ${subjectLabels[subject] || subject}\n\n${message}`;
    const mailto = `mailto:khurizah0405@gmail.com?subject=${encodeURIComponent(subjectLine)}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;

    if (formNote) {
      formNote.hidden = false;
    }
  });
}

/* --- Smooth anchor offset --- */
function initSmoothAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      history.pushState(null, "", id);
    });
  });
}
