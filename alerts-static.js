(function () {
  "use strict";
  var loading = document.getElementById("alerts-loading");
  var signedOut = document.getElementById("alerts-signed-out");
  var form = document.getElementById("alerts-login-form");
  var sentPanel = document.getElementById("login-sent-panel");
  if (loading) loading.hidden = true;
  if (signedOut) signedOut.hidden = false;
  if (!form) return;

  // Disclose static-mirror 1-click email subscription upfront before form submit
  var submitBtn = form.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.textContent = "Open Pre-Filled Alert Email (No Account Needed)";
  var alH2 = signedOut ? signedOut.querySelector("h2") : null;
  if (alH2) alH2.textContent = "Subscribe to Parent Email Alerts (No Account Needed)";
  document.querySelectorAll(".kl-check-list li").forEach(function (li) {
    if (li.textContent && li.textContent.indexOf("15-minute") >= 0) {
      li.innerHTML = "<strong>No accounts or passwords:</strong> Subscribe and unsubscribe anytime by email to kidadlens@colorado.edu.";
    }
  });
  if (!document.getElementById("kl-static-alerts-note")) {
    var note = document.createElement("p");
    note.id = "kl-static-alerts-note";
    note.className = "kl-device-note";
    note.textContent = "No account needed: Choose your topics and watched games below to open a pre-filled email to kidadlens@colorado.edu (or copy the text for Gmail/webmail).";
    form.insertBefore(note, form.firstChild);
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var email = ((document.getElementById("login-email") || {}).value || "").trim();
    var topics = [];
    form.querySelectorAll('input[type="checkbox"]:checked').forEach(function (cb) {
      var lbl = (cb.closest("label") && cb.closest("label").innerText) || cb.name || cb.id || "Selected topic";
      topics.push(lbl.replace(/\s+/g, " ").trim());
    });
    var watched = "";
    var wEl = form.querySelector('input[name*="watch"], input[id*="watch"], textarea[id*="watch"]');
    if (wEl) watched = (wEl.value || "").trim();
    var pace = "";
    var paceEl = form.querySelector('#login-cadence, select[name="cadence"], input[type="radio"]:checked, select[id*="pace"], select[name*="pace"], select[id*="freq"]');
    if (paceEl) pace = (paceEl.value || (paceEl.closest("label") && paceEl.closest("label").innerText) || "").trim();

    var nameEl = form.querySelector('#login-name, input[name="name"], input[name="first_name"]');
    var firstName = nameEl ? (nameEl.value || "").trim() : "";
    if (!email || email.indexOf("@") < 1) {
      if (sentPanel) {
        sentPanel.hidden = false;
        sentPanel.innerHTML = '<p style="color:#b71c1c;font-weight:700;margin:0;">Please enter a valid email address before opening your pre-filled alert email.</p>';
      }
      return;
    }
    var lines = [
      "Please subscribe me to KidAdLens Parent Alerts:",
      "Email: " + email,
      (firstName ? "Name: " + firstName : ""),
      "Selected Topics: " + (topics.length ? topics.join("; ") : "New Investigations & Verified Safe Kids' Games"),
      "Watched Games: " + (watched || "(none specified)"),
      "Preferred Pace: " + (pace || "Weekly Digest"),
    ].filter(Boolean);
    var body = lines.join("\n");
    var subj = "KidAdLens Parent Alerts Subscription";
    var mailHref = "mailto:kidadlens@colorado.edu?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body);
    if (sentPanel) {
      sentPanel.hidden = false;
      sentPanel.innerHTML =
        '<div class="kl-receipt-eyebrow" style="color:var(--accent-green);">Ready to Send · Zero Account Needed</div>' +
        '<h3 style="margin:0.25rem 0 0.5rem;">Open or Copy Your Pre-Filled Alert Email</h3>' +
        '<p class="kl-muted" style="margin:0 0 0.75rem;">Send your preferences to <strong>kidadlens@colorado.edu</strong>, or copy into Gmail/webmail. Reply “unsubscribe” anytime.</p>' +
        '<pre style="white-space:pre-wrap;background:#f7f6f2;border:1px solid #ddd;padding:0.7rem;border-radius:4px;font-size:0.82rem;margin:0 0 0.8rem;">' + body.replace(/&/g,"&amp;").replace(/</g,"&lt;") + '</pre>' +
        '<div style="display:flex;flex-wrap:wrap;gap:0.6rem;">' +
          '<a class="kl-btn-primary" href="' + mailHref + '">Open Pre-Filled Subscription Email →</a>' +
          '<button type="button" class="kl-btn-secondary" id="kl-copy-static-alert">Copy Subscription Email Text</button>' +
          '<button type="button" class="kl-btn-ghost" id="login-sent-reset">Use a Different Email</button>' +
        '</div>';
      var cpBtn = document.getElementById("kl-copy-static-alert");
      if (cpBtn) {
        cpBtn.onclick = function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText("To: kidadlens@colorado.edu\nSubject: " + subj + "\n\n" + body).then(function () {
              cpBtn.textContent = "Copied! Paste into Gmail or Outlook";
            });
          }
        };
      }
      var rstBtn = document.getElementById("login-sent-reset");
      if (rstBtn) {
        rstBtn.onclick = function () {
          sentPanel.hidden = true;
          form.scrollIntoView({ behavior: "smooth", block: "start" });
        };
      }
    }
  });
})();
