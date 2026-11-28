
(function (root) {
  "use strict";

  var DEFAULT_PUBLIC_BASE = "https://chrisjvargo.com/kidadlens";
  var toastTimer = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function showToast(message) {
    if (typeof document === "undefined") return;
    var toast = document.getElementById("kl-global-toast") || document.querySelector(".kl-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "kl-global-toast";
      toast.className = "kl-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = String(message || "");
    toast.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2800);
  }

  function resolveShareUrl(rawUrl) {
    if (rawUrl && /^https?:\/\//i.test(rawUrl)) return rawUrl;
    if (typeof window !== "undefined" && window.location) {
      try {
        if (rawUrl) return new URL(rawUrl, window.location.href).href;
        return window.location.href;
      } catch (_) {}
    }
    return rawUrl ? (DEFAULT_PUBLIC_BASE + "/" + String(rawUrl).replace(/^\/+/, "")) : DEFAULT_PUBLIC_BASE;
  }

  function copyText(text) {
    if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) resolve();
        else reject(new Error("Copy failed"));
      } catch (err) {
        reject(err);
      }
    });
  }

  var ICONS = {
    x: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
    bluesky: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M5.2 3.8C7.7 5.7 10.4 9.5 12 12.1c1.6-2.6 4.3-6.4 6.8-8.3 1.7-1.3 4.2-2.2 4.2.9 0 .6-.3 5.2-.5 6-.7 2.5-3.1 3.1-5.2 2.8 3.8.6 4.7 2.8 2.7 4.9-3.9 4-5.6-1-6.2-2.8-.1-.3-.2-.5-.2-.5s-.1.2-.2.5c-.6 1.8-2.3 6.8-6.2 2.8-2-2.1-1.1-4.3 2.7-4.9-2.1.3-4.5-.3-5.2-2.8-.2-.8-.5-5.4-.5-6 0-3.1 2.5-2.2 4.2-.9z"/></svg>',
    threads: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12a7 7 0 1 0-2.6 5.45"/><path d="M15 11.5c0-2.2-1.3-3.5-3.2-3.5-1.7 0-2.8.9-3.1 2.1"/><path d="M9.5 13.5c0 1.3 1 2.2 2.4 2.2 1.8 0 3.1-1.3 3.1-3.7 0-3.2-1.5-5.5-4-5.5"/><path d="M15 12c2.5.4 4 1.8 4 4"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002M7 8.48H3V21h4zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91z"/></svg>',
    reddit: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M22 12a2.5 2.5 0 0 0-4.2-1.84c-1.58-1.06-3.7-1.74-6.06-1.82l1.04-4.88 3.38.72a1.75 1.75 0 1 0 .25-1.18l-3.95-.84a.6.6 0 0 0-.71.46l-1.18 5.58c-2.4.07-4.56.75-6.17 1.82a2.5 2.5 0 1 0-2.78 4.08c-.05.31-.08.62-.08.94 0 3.84 4.48 6.96 10 6.96s10-3.12 10-6.96c0-.32-.03-.63-.08-.94A2.5 2.5 0 0 0 22 12M8.5 13.75a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0m7.18 3.74c-.98.98-2.85 1.06-3.68 1.06s-2.7-.08-3.68-1.06a.6.6 0 1 1 .85-.85c.62.62 1.93.84 2.83.84s2.21-.22 2.83-.84a.6.6 0 1 1 .85.85m-.18-2.24a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.2h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 12.04 2m5.81 14.07c-.24.68-1.43 1.3-1.97 1.38-.51.07-1.15.1-1.85-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.29-5.06-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.66 2.06 1.14 1.02 2.1 1.33 2.4 1.48.3.15.47.12.64-.07.18-.2.74-.87.94-1.17.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.34.07.12.07.72-.17 1.4"/></svg>',
    sms: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    email: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    native: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>'
  };

  function buildShareLinks(opts) {
    var url = resolveShareUrl(opts.url);
    var title = String(opts.title || (typeof document !== "undefined" ? document.title : "KidAdLens")).trim();
    var text = String(opts.text || title).trim();
    var hashtagsRaw = Array.isArray(opts.hashtags)
      ? opts.hashtags.join(",")
      : String(opts.hashtags || "");
    var hashtags = hashtagsRaw.replace(/#/g, "").replace(/\s+/g, "");
    var combined = text + " " + url;

    var xUrl = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(text) + "&url=" + encodeURIComponent(url);
    if (hashtags) xUrl += "&hashtags=" + encodeURIComponent(hashtags);

    return {
      url: url,
      title: title,
      text: text,
      items: [
        { key: "x", label: "X", title: "Share on X", href: xUrl, external: true },
        { key: "bluesky", label: "Bluesky", title: "Share on Bluesky", href: "https://bsky.app/intent/compose?text=" + encodeURIComponent(combined), external: true },
        { key: "threads", label: "Threads", title: "Share on Threads", href: "https://www.threads.net/intent/post?text=" + encodeURIComponent(combined), external: true },
        { key: "facebook", label: "Facebook", title: "Share on Facebook", href: "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url), external: true },
        { key: "linkedin", label: "LinkedIn", title: "Share on LinkedIn", href: "https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(url), external: true },
        { key: "reddit", label: "Reddit", title: "Share on Reddit", href: "https://www.reddit.com/submit?url=" + encodeURIComponent(url) + "&title=" + encodeURIComponent(title), external: true },
        { key: "whatsapp", label: "WhatsApp", title: "Share via WhatsApp", href: "https://wa.me/?text=" + encodeURIComponent(combined), external: true },
        { key: "sms", label: "SMS", title: "Share via SMS text message", href: "sms:?&body=" + encodeURIComponent(combined), external: false },
        { key: "email", label: "Email", title: "Share via email", href: "mailto:?subject=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(text + "\n\n" + url), external: false }
      ]
    };
  }

  function render(container, opts) {
    if (!container) return null;
    var options = opts || {};
    var data = buildShareLinks(options);
    var compact = !!options.compact;
    var label = options.label !== undefined ? String(options.label) : "Share with parents & educators";
    var canNative = typeof navigator !== "undefined" && typeof navigator.share === "function";

    var buttonsHtml = "";
    if (canNative) {
      buttonsHtml +=
        '<button type="button" class="kl-share-btn kl-share-native" data-share-action="native" aria-label="Share using device share sheet">' +
          ICONS.native +
          '<span>Share…</span>' +
        '</button>';
    }

    buttonsHtml += data.items.map(function (it) {
      var targetAttr = it.external ? ' target="_blank" rel="noopener noreferrer"' : "";
      return (
        '<a class="kl-share-btn" data-share-net="' + esc(it.key) + '" href="' + esc(it.href) + '"' + targetAttr + ' aria-label="' + esc(it.title) + '" title="' + esc(it.title) + '">' +
          (ICONS[it.key] || "") +
          '<span>' + esc(it.label) + '</span>' +
        '</a>'
      );
    }).join("");

    buttonsHtml +=
      '<button type="button" class="kl-share-btn kl-share-copy" data-share-action="copy" aria-label="Copy link to clipboard">' +
        ICONS.copy +
        '<span class="kl-share-copy-label">Copy Link</span>' +
      '</button>';

    container.innerHTML =
      '<div class="kl-share-bar' + (compact ? " is-compact" : "") + '" role="region" aria-label="' + esc(label || "Share") + '">' +
        (label ? '<div class="kl-share-head"><span class="kl-share-label">' + esc(label) + '</span><span class="kl-share-privacy">Zero tracking · no third-party scripts</span></div>' : "") +
        '<div class="kl-share-buttons">' + buttonsHtml + '</div>' +
      '</div>';

    var copyBtn = container.querySelector('[data-share-action="copy"]');
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var labelSpan = copyBtn.querySelector(".kl-share-copy-label");
        copyText(data.url).then(function () {
          copyBtn.classList.add("is-copied");
          if (labelSpan) labelSpan.textContent = "Copied!";
          showToast("Link copied to clipboard");
          setTimeout(function () {
            copyBtn.classList.remove("is-copied");
            if (labelSpan) labelSpan.textContent = "Copy Link";
          }, 2200);
        }).catch(function () {
          showToast("Copy unavailable — please copy from your address bar");
        });
      });
    }

    var nativeBtn = container.querySelector('[data-share-action="native"]');
    if (nativeBtn && canNative) {
      nativeBtn.addEventListener("click", function () {
        navigator.share({
          title: data.title,
          text: data.text,
          url: data.url
        }).catch(function () {});
      });
    }

    return container;
  }

  function hydrateDeclarative() {
    if (typeof document === "undefined") return;
    var nodes = document.querySelectorAll("[data-kl-share]");
    nodes.forEach(function (el) {
      if (el.getAttribute("data-kl-share-mounted") === "1") return;
      el.setAttribute("data-kl-share-mounted", "1");
      render(el, {
        url: el.getAttribute("data-share-url") || "",
        title: el.getAttribute("data-share-title") || document.title,
        text: el.getAttribute("data-share-text") || "",
        hashtags: el.getAttribute("data-share-hashtags") || "",
        label: el.getAttribute("data-share-label") !== null ? el.getAttribute("data-share-label") : "Share with parents & educators",
        compact: el.getAttribute("data-share-compact") === "1"
      });
    });
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", hydrateDeclarative);
    } else {
      hydrateDeclarative();
    }
  }

  var api = {
    render: render,
    showToast: showToast,
    buildShareLinks: buildShareLinks,
    copyText: copyText
  };

  root.KidAdLensShare = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
