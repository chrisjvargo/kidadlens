(function () {
  "use strict";
  var form = document.getElementById("kl-tip-form") || document.getElementById("tip-form");
  if (!form) return;
  var fileInput = document.getElementById("tip-screenshot");
  var previewBox = document.getElementById("tip-preview");
  var previewImg = document.getElementById("tip-preview-img");
  var removeBtn = document.getElementById("tip-clear-file") || document.getElementById("tip-remove-img");
  var submitBtn = document.getElementById("tip-submit-btn");
  var receipt = document.getElementById("tip-receipt");
  var scrubbedBlobUrl = "";
  var scrubbedName = "";

  if (previewBox) previewBox.hidden = true;
  if (submitBtn) submitBtn.textContent = "Preview Email & Scrub Screenshot (No Login)";

  // Pre-fill app/platform from query string (e.g., from app drawer or search)
  try {
    var qs = new URLSearchParams(window.location.search || "");
    var qApp = qs.get("app");
    var qPlat = qs.get("platform");
    var appEl = document.getElementById("tip-app-name");
    var platEl = document.getElementById("tip-platform");
    if (qApp && appEl && !appEl.value) appEl.value = qApp;
    if (qPlat && platEl) {
      var opts = Array.prototype.slice.call(platEl.options || []);
      for (var i = 0; i < opts.length; i++) {
        if (opts[i].value.toLowerCase().indexOf(qPlat.toLowerCase()) >= 0) {
          platEl.value = opts[i].value;
          break;
        }
      }
    }
  } catch (_e) {}

  function clearPreview() {
    if (scrubbedBlobUrl) {
      try { URL.revokeObjectURL(scrubbedBlobUrl); } catch (_e) {}
      scrubbedBlobUrl = "";
    }
    scrubbedName = "";
    if (fileInput) fileInput.value = "";
    if (previewImg) previewImg.removeAttribute("src");
    if (previewBox) previewBox.hidden = true;
  }

  if (removeBtn) removeBtn.addEventListener("click", clearPreview);

  // Strip EXIF & GPS locally via HTML5 <canvas> re-encoding to clean PNG pixels
  if (fileInput) {
    fileInput.addEventListener("change", function () {
      var f = fileInput.files && fileInput.files[0];
      if (!f || !/^image\//i.test(f.type || "")) {
        clearPreview();
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var maxDim = 1600;
          var scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          var w = Math.max(1, Math.round((img.width || 1) * scale));
          var h = Math.max(1, Math.round((img.height || 1) * scale));
          var canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          canvas.toBlob(function (blob) {
            if (!blob) return;
            if (scrubbedBlobUrl) try { URL.revokeObjectURL(scrubbedBlobUrl); } catch (_e) {}
            scrubbedBlobUrl = URL.createObjectURL(blob);
            scrubbedName = "kidadlens-scrubbed-screenshot.png";
            if (previewImg) previewImg.src = scrubbedBlobUrl;
            if (previewBox) previewBox.hidden = false;
          }, "image/png");
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(f);
    });
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function selectedLabel(id, fallback) {
    var el = document.getElementById(id);
    if (!el) return fallback || "(unspecified)";
    var val = (el.value || "").trim();
    if (!val) return "";
    if (el.options && el.selectedIndex >= 0) {
      return (el.options[el.selectedIndex].text || val).trim();
    }
    return val;
  }

  var descEl = document.getElementById("tip-description");
  var descCountEl = document.getElementById("tip-desc-count");
  if (descEl && descCountEl) {
    var syncDescCount = function () {
      var n = (descEl.value || "").length;
      descCountEl.textContent = n.toLocaleString("en-US") + " / 3,000 characters (min 10)";
    };
    descEl.addEventListener("input", syncDescCount);
    syncDescCount();
  }
  var SEARCH_CACHE = null;
  fetch("data/app_search_index.json", { cache: "no-store" })
    .then(function (r) { return r.json(); })
    .then(function (j) { SEARCH_CACHE = (j && Array.isArray(j.apps)) ? j.apps : ((j && Array.isArray(j.entries)) ? j.entries : (Array.isArray(j) ? j : [])); })
    .catch(function () {});

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var appName = ((document.getElementById("tip-app-name") || {}).value || "").trim();
    var platformRaw = ((document.getElementById("tip-platform") || {}).value || "").trim();
    var platform = selectedLabel("tip-platform", platformRaw);
    var catEl = document.getElementById("tip-category") || document.getElementById("tip-harm");
    var harmRaw = ((catEl || {}).value || "").trim();
    var harm = catEl && catEl.options && catEl.selectedIndex >= 0 ? (catEl.options[catEl.selectedIndex].text || harmRaw).trim() : harmRaw;
    var adv = ((document.getElementById("tip-advertiser") || {}).value || "").trim();
    var desc = ((document.getElementById("tip-description") || {}).value || "").trim();
    var email = ((document.getElementById("tip-email") || {}).value || "").trim();
    var hasFile = !!(scrubbedBlobUrl || (fileInput && fileInput.files && fileInput.files.length > 0));
    var screenOk = (document.getElementById("tip-screen-only") || {}).checked;
    var errs = [];
    if (!appName) errs.push("enter the app or game name");
    if (!platformRaw) errs.push("choose a device or platform");
    if (!harmRaw) errs.push("pick the type of ad you saw");
    if (desc.length < 10) errs.push("add a short description of what happened");
    if (hasFile && !screenOk) errs.push("check the box confirming your screenshot shows only a device screen and no photos of children");
    if (errs.length) {
      if (receipt) {
        receipt.hidden = false;
        receipt.innerHTML = '<div class="kl-receipt-eyebrow" style="color:#b71c1c;">Almost Ready</div><p style="margin:0.3rem 0 0;">Please ' + esc(errs.join("; ")) + '.</p>';
        receipt.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      return;
    }
    var subj = "KidAdLens Parent Report: " + appName;
    var lines = [
      "App / Game Name: " + appName,
      "Device / Platform: " + (platform || "(unspecified)"),
      "Ad Category: " + (harm || "(unspecified)"),
      "Advertiser / Brand Seen: " + (adv || "(unspecified)"),
      "Reporter Contact (optional): " + (email || "Anonymous (or reply-to from email)"),
    ];
    if (scrubbedName) lines.push("EXIF-Scrubbed Screenshot to Attach: " + scrubbedName);
    lines.push("", "What Happened:", desc);
    lines.push("", "Reminder: Please attach device screenshots ONLY (never photos of children).");
    var body = lines.join("\n");
    var mailHref = "mailto:kidadlens@colorado.edu?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body);
    if (receipt) {
      receipt.hidden = false;
      receipt.innerHTML =
        '<div class="kl-receipt-eyebrow" style="color:var(--accent-green);">Ready to Send · Zero Account Required</div>' +
        '<h2 style="margin:0.25rem 0 0.5rem;">Send Your Pre-Filled Report to CU Boulder</h2>' +
        (function () {
          if (!SEARCH_CACHE || !appName) return '';
          var parts = appName.split(/\s*(?:&|,|\band\b)\s*/i).map(function (s) { return s.trim().toLowerCase(); }).filter(function (s) { return s.length >= 3; });
          if (!parts.length) parts = [appName.toLowerCase()];
          var hits = [];
          parts.forEach(function (qPart) {
            var h = SEARCH_CACHE.find(function (e) {
              var nm = String(e.n || e.title || '').toLowerCase();
              return nm && (nm.indexOf(qPart) >= 0 || qPart.indexOf(nm) >= 0) && (e.bad > 0 || e.sc != null);
            });
            if (h && hits.indexOf(h) < 0) hits.push(h);
          });
          if (!hits.length) return '';
          return '<div style="margin:0 0 0.75rem;padding:0.55rem 0.75rem;background:#fef2f2;border:1px solid #fecaca;border-radius:6px;font-size:0.86rem;color:#991b1b;"><strong>Already audited by CU Boulder:</strong> ' +
            hits.map(function (hit) {
              return '<a href="app-stores.html?app=' + encodeURIComponent((hit.p || 'ios') + ':' + (hit.id || '')) + '" style="color:#991b1b;font-weight:700;">' + esc(hit.n || hit.title) + '</a>' + (hit.bad > 0 ? (' (' + hit.bad + ' verified harmful ads)') : (' (score ' + hit.sc + '/100)'));
            }).join(' · ') + '.</div>';
        })() +
        '<p style="font-size:0.84rem;color:#334155;margin:0 0 0.65rem;"><strong>What happens next:</strong> Click below to open this report in your email app (our CU Boulder lab reviews parent tips within 3–5 business days).' + (scrubbedBlobUrl ? ' Screenshots stay on your device—download and attach the scrubbed PNG below.' : '') + '</p>' +
        '<p style="color:var(--ink-muted);margin:0 0 0.85rem;">' +
        (scrubbedBlobUrl
          ? '<strong>2 quick steps:</strong> (1) Download your privacy-scrubbed PNG below (EXIF &amp; GPS stripped in your browser), then (2) click <em>Open Pre-Filled Email</em> and attach that PNG — email apps do not auto-attach files.'
          : 'Your report is formatted and ready to email directly to <strong>kidadlens@colorado.edu</strong> — no account or login required.') + '</p>' +
        '<pre id="kl-static-tip-preview" style="white-space:pre-wrap;background:#f7f6f2;border:1px solid #ddd;padding:0.75rem;border-radius:4px;font-size:0.82rem;margin:0 0 0.9rem;">' + esc(body) + '</pre>' +
        '<div style="display:flex;flex-wrap:wrap;gap:0.6rem;">' +
          '<a class="kl-btn-primary" href="' + esc(mailHref) + '">Open Pre-Filled Email to kidadlens@colorado.edu →</a>' +
          (scrubbedBlobUrl ? '<a class="kl-btn-gold" href="' + esc(scrubbedBlobUrl) + '" download="' + esc(scrubbedName) + '">Download EXIF-Scrubbed Screenshot (PNG) ↓</a>' : '') +
          '<button type="button" class="kl-btn-secondary" id="kl-copy-static-tip">Copy Report Text</button>' +
          '<button type="button" class="kl-btn-secondary" id="kl-copy-reg-tip">Copy FTC / Colorado AG Complaint</button>' +
          '<button type="button" class="kl-btn-ghost" id="kl-edit-static-tip">Edit / Report Another App</button>' +
        '</div>' +
        '<p style="color:var(--ink-muted);font-size:0.84rem;margin:0.75rem 0 0;">Using Gmail or webmail with no mail app? Click <strong>Copy Report Text</strong> above and paste it into an email to <strong>kidadlens@colorado.edu</strong>. Need immediate protection? Jump back to <a href="#parent-immediate-steps">Remove app / FTC &amp; Colorado AG steps ↑</a>.</p>';
      var copyBtn = document.getElementById("kl-copy-static-tip");
      if (copyBtn) {
        copyBtn.onclick = function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText("To: kidadlens@colorado.edu\nSubject: " + subj + "\n\n" + body).then(function () {
              copyBtn.textContent = "Copied! Paste into Gmail or Outlook";
            });
          }
        };
      }
      var regBtn = document.getElementById("kl-copy-reg-tip");
      if (regBtn) {
        regBtn.onclick = function () {
          var regTxt = "Consumer Complaint — Inappropriate Ad in Child-Rated App\n" +
            "App Name: " + appName + "\nPlatform: " + platform + "\nAd Category: " + (harm || "(unspecified)") + "\n" +
            "Details: " + desc + "\n" +
            "Requested Action: Please investigate COPPA / child-directed advertising compliance and age-gating controls for this app and its ad network.";
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(regTxt).then(function () {
              regBtn.textContent = "Copied FTC / CO AG Complaint!";
            });
          }
        };
      }
      var editBtn = document.getElementById("kl-edit-static-tip");
      if (editBtn) {
        editBtn.onclick = function () {
          receipt.hidden = true;
          form.reset(); clearPreview(); if (descCountEl) descCountEl.textContent = '0 / 3,000 characters (min 10)';
          form.scrollIntoView({ behavior: "smooth", block: "start" });
        };
      }
      receipt.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });
})();
