/**
 * Main site behaviors:
 * - Bilingual switcher (ES / EN) backed by js/i18n.js
 * - Hydrates external links from SITE_LINKS
 * - Pointer-following illumination glow + tap-to-reveal on .dither-frame
 * - Optional 1-bit dither preview toggle on case study pages
 */
(function () {
  var STORAGE_KEY = "pato_portfolio_lang";

  function getSavedLang() {
    try {
      var stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === "es" || stored === "en") return stored;
    } catch (e) {
      // Ignore storage restrictions
    }
    return "es";
  }

  function saveLang(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      // Ignore storage restrictions
    }
  }

  function applyLanguage(lang) {
    var translations = window.I18N && window.I18N[lang];
    if (!translations) return;

    document.documentElement.lang = lang;

    var textNodes = document.querySelectorAll("[data-i18n]");
    textNodes.forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (Object.prototype.hasOwnProperty.call(translations, key)) {
        el.textContent = translations[key];
      }
    });

    var htmlNodes = document.querySelectorAll("[data-i18n-html]");
    htmlNodes.forEach(function (el) {
      var key = el.getAttribute("data-i18n-html");
      if (Object.prototype.hasOwnProperty.call(translations, key)) {
        el.innerHTML = translations[key];
      }
    });

    var ariaNodes = document.querySelectorAll("[data-i18n-aria]");
    ariaNodes.forEach(function (el) {
      var key = el.getAttribute("data-i18n-aria");
      if (Object.prototype.hasOwnProperty.call(translations, key)) {
        el.setAttribute("aria-label", translations[key]);
      }
    });

    var titleEl = document.querySelector("title[data-i18n]");
    if (titleEl) {
      var titleKey = titleEl.getAttribute("data-i18n");
      if (Object.prototype.hasOwnProperty.call(translations, titleKey)) {
        document.title = translations[titleKey];
      }
    }

    var toggleBtns = document.querySelectorAll("[data-lang-toggle]");
    toggleBtns.forEach(function (btn) {
      var esSpan = btn.querySelector('[data-lang-opt="es"]');
      var enSpan = btn.querySelector('[data-lang-opt="en"]');
      if (esSpan) esSpan.classList.toggle("is-active", lang === "es");
      if (enSpan) enSpan.classList.toggle("is-active", lang === "en");
      btn.setAttribute(
        "aria-label",
        lang === "es" ? "Switch language to English" : "Cambiar idioma a español"
      );
    });

    saveLang(lang);
  }

  function hydrateLinks() {
    var links = window.SITE_LINKS;
    if (!links) return;
    var hasLocalContact = Boolean(document.getElementById("contacto"));

    document.querySelectorAll("[data-site-link]").forEach(function (el) {
      var key = el.getAttribute("data-site-link");
      var href = links[key];
      if (!href) return;
      if (href === "#contacto" && !hasLocalContact) {
        href = "../index.html#contacto";
      }
      el.setAttribute("href", href);
      if (href.indexOf("http") === 0) {
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      }
    });
  }

  function setupDitherFrames() {
    var frames = document.querySelectorAll(".dither-frame");
    frames.forEach(function (frame) {
      frame.addEventListener("pointermove", function (e) {
        var rect = frame.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var x = ((e.clientX - rect.left) / rect.width) * 100;
        var y = ((e.clientY - rect.top) / rect.height) * 100;
        frame.style.setProperty("--mx", x.toFixed(1) + "%");
        frame.style.setProperty("--my", y.toFixed(1) + "%");
      });

      // Allow touch users to toggle color reveal without interfering with navigation links
      if (!frame.closest("a") && !frame.classList.contains("is-clean")) {
        frame.addEventListener("click", function () {
          frame.classList.toggle("is-revealed");
        });
      }
    });
  }

  function setupCaseFilterToggles() {
    document.querySelectorAll("[data-toggle-dither]").forEach(function (btn) {
      var targetId = btn.getAttribute("data-toggle-dither");
      var target = document.getElementById(targetId);
      if (!target) return;

      btn.addEventListener("click", function () {
        var isClean = target.classList.contains("is-clean");
        target.classList.toggle("is-clean", !isClean);
        btn.setAttribute("aria-pressed", isClean ? "true" : "false");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    hydrateLinks();

    var currentLang = getSavedLang();
    applyLanguage(currentLang);

    document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        currentLang = currentLang === "es" ? "en" : "es";
        applyLanguage(currentLang);
      });
    });

    setupDitherFrames();
    setupCaseFilterToggles();
  });
})();
