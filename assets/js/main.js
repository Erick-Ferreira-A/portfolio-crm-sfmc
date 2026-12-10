/* ==========================================================================
   Interações — Tema Claro/Escuro, Menu Mobile, Filtros, Lightbox e Copiar SQL
   ========================================================================== */

(function () {
  "use strict";

  const root = document.documentElement;
  const THEME_KEY = "portfolio-crm-theme";

  /* 1. Tema Claro / Escuro (padrão Cloud Editorial claro) */
  function getInitialTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch (_) {}
    return "light";
  }

  function applyTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      const isDark = theme === "dark";
      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute("title", isDark ? "Mudar para tema claro" : "Mudar para tema escuro");
      const label = btn.querySelector(".theme-label");
      const icon = btn.querySelector(".theme-icon");
      if (label) label.textContent = isDark ? "Claro" : "Escuro";
      if (icon) icon.textContent = isDark ? "☀" : "☾";
    }
  }

  applyTheme(getInitialTheme());

  document.addEventListener("DOMContentLoaded", function () {
    applyTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light");

    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next);
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch (_) {}
      });
    }

    /* 2. Menu mobile acessível */
    const menuBtn = document.getElementById("menu-toggle");
    const mobileNav = document.getElementById("nav-mobile");
    if (menuBtn && mobileNav) {
      menuBtn.addEventListener("click", function () {
        const open = mobileNav.classList.toggle("is-open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
      mobileNav.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
          mobileNav.classList.remove("is-open");
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    /* 3. Filtro de competências na Home (mantém ordem 1->4) */
    const filterBtns = document.querySelectorAll("[data-filter]");
    const caseCards = document.querySelectorAll(".case-card[data-tags]");
    if (filterBtns.length && caseCards.length) {
      filterBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          const target = btn.getAttribute("data-filter");
          filterBtns.forEach(function (b) {
            const active = b === btn;
            b.classList.toggle("is-active", active);
            b.setAttribute("aria-pressed", String(active));
          });
          caseCards.forEach(function (card) {
            const tags = (card.getAttribute("data-tags") || "").split(" ");
            const match = target === "todos" || tags.includes(target);
            card.classList.toggle("is-hidden", !match);
          });
        });
      });
    }

    /* 4. Realce sintático leve local para blocos SQL sanitizados */
    document.querySelectorAll("code.language-sql").forEach(function (el) {
      const raw = el.textContent;
      el.setAttribute("data-raw-sql", raw);
      el.innerHTML = highlightSql(raw);
    });

    /* 5. Botão Copiar SQL */
    document.querySelectorAll("[data-copy-sql]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const container = btn.closest(".code-card");
        const codeEl = container ? container.querySelector("code") : null;
        if (!codeEl) return;
        const text = codeEl.getAttribute("data-raw-sql") || codeEl.textContent;
        copyText(text).then(function () {
          const prev = btn.textContent;
          btn.textContent = "Copiado";
          btn.classList.add("is-copied");
          setTimeout(function () {
            btn.textContent = prev;
            btn.classList.remove("is-copied");
          }, 1800);
        });
      });
    });

    /* 5b. Botão Copiar E-mail */
    document.querySelectorAll("[data-copy-email]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const email = btn.getAttribute("data-copy-email");
        if (!email) return;
        copyText(email).then(function () {
          const prev = btn.textContent;
          btn.textContent = "E-mail copiado";
          setTimeout(function () {
            btn.textContent = prev;
          }, 1800);
        });
      });
    });

    /* 6. Lightbox de evidências visuais */
    setupLightbox();
  });

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        fallbackCopy(text);
      });
    }
    fallbackCopy(text);
    return Promise.resolve();
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(ta);
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function highlightSql(src) {
    const tokenRe = /('(?:[^']|'')*')|(\b(?:SELECT|FROM|LEFT|INNER|FULL|OUTER|JOIN|CROSS|APPLY|WHERE|GROUP|BY|CASE|WHEN|THEN|ELSE|END|AS|AND|OR|ON|IS|NULL|NOT|BETWEEN|DECIMAL|DATE|DATETIME)\b)|(\b(?:COUNT|SUM|MAX|COALESCE|NULLIF|ISNULL|CAST|DATEADD|DATEDIFF|GETDATE)\b)|(\[(?:[^\]]+)\]|\b(?:ENT\.[A-Za-z0-9_]+|DE_[A-Za-z0-9_]+|_[A-Za-z0-9_]+)\b)|(\b\d+(?:\.\d+)?\b)/g;

    let out = "";
    let lastIndex = 0;
    let match;

    while ((match = tokenRe.exec(src)) !== null) {
      if (match.index > lastIndex) {
        out += escapeHtml(src.slice(lastIndex, match.index));
      }
      if (match[1]) {
        out += '<span class="sql-str">' + escapeHtml(match[1]) + "</span>";
      } else if (match[2]) {
        out += '<span class="sql-kw">' + escapeHtml(match[2]) + "</span>";
      } else if (match[3]) {
        out += '<span class="sql-fn">' + escapeHtml(match[3]) + "</span>";
      } else if (match[4]) {
        out += '<span class="sql-tbl">' + escapeHtml(match[4]) + "</span>";
      } else if (match[5]) {
        out += '<span class="sql-num">' + escapeHtml(match[5]) + "</span>";
      }
      lastIndex = tokenRe.lastIndex;
    }

    if (lastIndex < src.length) {
      out += escapeHtml(src.slice(lastIndex));
    }
    return out;
  }

  function setupLightbox() {
    const triggers = document.querySelectorAll("[data-lightbox-src]");
    if (!triggers.length) return;

    const modal = document.createElement("div");
    modal.className = "lightbox";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-hidden", "true");
    modal.innerHTML =
      '<div class="lightbox-dialog">' +
        '<div class="lightbox-header">' +
          '<span class="lightbox-title" id="lb-title"></span>' +
          '<button type="button" class="icon-btn" id="lb-close" aria-label="Fechar visualização ampliada">Fechar ✕</button>' +
        '</div>' +
        '<div class="lightbox-body"><img id="lb-img" alt="" /></div>' +
        '<div class="lightbox-caption" id="lb-caption"></div>' +
      '</div>';
    document.body.appendChild(modal);

    const lbImg = modal.querySelector("#lb-img");
    const lbTitle = modal.querySelector("#lb-title");
    const lbCaption = modal.querySelector("#lb-caption");
    const lbClose = modal.querySelector("#lb-close");
    let lastFocused = null;

    function openLightbox(src, alt, title, caption) {
      lastFocused = document.activeElement;
      lbImg.src = src;
      lbImg.alt = alt || title || "Evidência visual ampliada";
      lbTitle.textContent = title || "Evidência visual sanitizada";
      lbCaption.textContent = caption || "";
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      lbClose.focus();
    }

    function closeLightbox() {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      lbImg.removeAttribute("src");
      document.body.style.overflow = "";
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    triggers.forEach(function (el) {
      el.addEventListener("click", function () {
        openLightbox(
          el.getAttribute("data-lightbox-src"),
          el.getAttribute("data-lightbox-alt"),
          el.getAttribute("data-lightbox-title"),
          el.getAttribute("data-lightbox-caption")
        );
      });
    });

    lbClose.addEventListener("click", closeLightbox);
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && modal.classList.contains("is-open")) {
        closeLightbox();
      }
    });
  }
})();
