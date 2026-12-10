// Boot splash lifecycle, theme toggle, sticky header, active nav tracking, and mobile navigation

"use strict";

(function () {
  const THEME_KEY = "portfolio-theme";
  const root = document.documentElement;

  function readSavedTheme() {
    try {
      return localStorage.getItem(THEME_KEY) || "light";
    } catch (_) {
      return "light";
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (_) {
      // Ignore storage errors in restricted browsing contexts
    }
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    if (isDark) {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }

    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(isDark));
      themeBtn.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
    }
  }

  function initBootLoader() {
    const boot = document.getElementById("boot-loader");
    const reducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let completed = false;

    const finishBoot = () => {
      if (completed) return;
      completed = true;
      root.classList.add("is-ready");

      if (boot) {
        boot.classList.add("is-done");
        setTimeout(() => {
          boot.remove();
        }, 500);
      }
    };

    if (reducedMotion || !boot) {
      finishBoot();
      return;
    }

    if (document.readyState === "complete") {
      setTimeout(finishBoot, 1600);
    } else {
      window.addEventListener(
        "load",
        () => {
          setTimeout(finishBoot, 1600);
        },
        { once: true }
      );
    }

    // Hard fallback so the boot overlay can never block the page
    setTimeout(finishBoot, 3200);
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme(readSavedTheme());
    initBootLoader();

    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        saveTheme(nextTheme);
        applyTheme(nextTheme);
      });
    }

    const header = document.getElementById("site-header");
    if (header) {
      const updateScrollState = () => {
        header.classList.toggle("is-scrolled", window.scrollY > 8);
      };
      updateScrollState();
      window.addEventListener("scroll", updateScrollState, { passive: true });
    }

    const navToggle = document.getElementById("nav-toggle");
    const primaryNav = document.getElementById("primary-nav");

    if (navToggle && primaryNav) {
      const closeNav = () => {
        primaryNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      };

      navToggle.addEventListener("click", () => {
        const isOpen = primaryNav.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", String(isOpen));
      });

      primaryNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeNav);
      });

      document.addEventListener("click", (event) => {
        if (
          primaryNav.classList.contains("is-open") &&
          !primaryNav.contains(event.target) &&
          !navToggle.contains(event.target)
        ) {
          closeNav();
        }
      });

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
          closeNav();
          navToggle.focus();
        }
      });
    }

    // Highlight active section in primary navigation
    const navLinks = Array.from(document.querySelectorAll(".site-nav__link"));
    const sectionMap = new Map();

    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      if (href && href.startsWith("#")) {
        const target = document.getElementById(href.slice(1));
        if (target) {
          sectionMap.set(target, link);
        }
      }
    });

    if ("IntersectionObserver" in window && sectionMap.size > 0) {
      const setActiveLink = (activeLink) => {
        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link === activeLink);
        });
      };

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveLink(sectionMap.get(entry.target));
            }
          });
        },
        {
          rootMargin: "-25% 0px -60% 0px",
          threshold: 0,
        }
      );

      sectionMap.forEach((_, section) => observer.observe(section));
    }

    initVisitorCounter();
  });

  function initVisitorCounter() {
    const pill = document.getElementById("visitor-pill");
    const countEl = document.getElementById("visitor-count");
    if (!pill || !countEl || typeof window.fetch !== "function") return;

    const namespace = "amol-pingale-portfolio";
    const key = "visits";
    const sessionKey = "ap-visited";
    let seen = false;

    try {
      seen = sessionStorage.getItem(sessionKey) === "1";
    } catch (_) {
      seen = false;
    }

    const endpoint = seen ? "get" : "hit";
    fetch(`https://abacus.jasoncameron.dev/${endpoint}/${namespace}/${key}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        const count = Number(data && data.value);
        if (!Number.isNaN(count)) {
          countEl.textContent = count.toLocaleString();
          pill.hidden = false;
          try {
            sessionStorage.setItem(sessionKey, "1");
          } catch (_) {
            // Ignore storage errors in restricted browsing contexts
          }
        }
      })
      .catch(() => {
        // Counter service unavailable — keep pill hidden
      });
  }
})();
