(function () {
  "use strict";
  var form = document.getElementById("kl-tip-form");
  var receipt = document.getElementById("tip-receipt");
  if (!form) return;
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  try {
    var qs = new URLSearchParams(window.location.search);
    var qApp = (qs.get("app") || "").trim();
    var qPlat = (qs.get("platform") || "").trim().toLowerCase();
    var qMode = (qs.get("mode") || "").trim().toLowerCase();
    var appEl = document.getElementById("tip-app-name");
    var platEl = document.getElementById("tip-platform");
    var descEl = document.getElementById("tip-description");
    if (qApp && appEl && !appEl.value) appEl.value = qApp.slice(0, 160);
    if (qPlat && platEl && !platEl.value && ["ios", "android", "fire", "web", "other"].indexOf(qPlat) >= 0) platEl.value = qPlat;
    if (qMode === "request" && descEl && !descEl.value) {
      descEl.value = "Please add " + (qApp || "this kids' app") + " to the KidAdLens audit queue.";
    }
  } catch (_e) {}
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var app = ((document.getElementById("tip-app-name") || {}).value || "Kids' App").trim();
    var plat = ((document.getElementById("tip-platform") || {}).value || "mobile").trim();
    var adv = ((document.getElementById("tip-advertiser") || {}).value || "").trim();
    var cat = ((document.getElementById("tip-category") || {}).value || "").trim();
    var desc = ((document.getElementById("tip-description") || {}).value || "").trim();
    var email = ((document.getElementById("tip-email") || {}).value || "").trim();
    var fileInput = document.getElementById("tip-screenshot");
    var fname = (fileInput && fileInput.files && fileInput.files[0]) ? fileInput.files[0].name : "";

    var subj = "KidAdLens Parent Tip: " + app + " (" + plat + ")";
    var lines = ["App Name: " + app, "Platform: " + plat];
    if (adv) lines.push("Advertiser / Brand Seen: " + adv);
    if (cat) lines.push("Harm Category: " + cat);
    if (email) lines.push("Parent Reply Email: " + email);
    if (fname) lines.push("Screenshot to Attach: " + fname + " (please attach this file in your email client)");
    lines.push("", "What Happened:", desc || "(add details here)");
    lines.push("", "Reminder: Attach device screenshots ONLY (never photos of children).");
    var body = lines.join("\n");
    var mailHref = "mailto:kidadlens@colorado.edu?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body);
    if (receipt) {
      receipt.hidden = false;
      receipt.innerHTML =
        '<div class="kl-receipt-eyebrow" style="color:var(--accent-green);">Ready to Send · Zero Account Required</div>' +
        '<h2 style="margin:0.25rem 0 0.5rem;">Send Your Report Directly to CU Boulder</h2>' +
        '<p style="color:var(--ink-muted);margin:0 0 0.85rem;">All of your details below have been preserved. Click <strong>Open Pre-Filled Email</strong> (or copy the report text into Gmail/Outlook) and send to <strong>kidadlens@colorado.edu</strong>' +
        (fname ? (' — remember to attach <code>' + esc(fname) + '</code>.') : '.') + '</p>' +
        '<pre id="kl-static-tip-preview" style="white-space:pre-wrap;background:#f7f6f2;border:1px solid #ddd;padding:0.75rem;border-radius:4px;font-size:0.82rem;margin:0 0 0.9rem;">' + esc(body) + '</pre>' +
        '<div style="display:flex;flex-wrap:wrap;gap:0.6rem;">' +
          '<a class="kl-btn-primary" href="' + esc(mailHref) + '">Open Pre-Filled Email to kidadlens@colorado.edu →</a>' +
          '<button type="button" class="kl-btn-secondary" id="kl-copy-static-tip">Copy Report Text</button>' +
        '</div>';
      var copyBtn = document.getElementById("kl-copy-static-tip");
      if (copyBtn) {
        copyBtn.onclick = function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText("To: kidadlens@colorado.edu\nSubject: " + subj + "\n\n" + body).then(function () {
              copyBtn.textContent = "Copied! Paste into your email";
            });
          }
        };
      }
      receipt.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });
})();
