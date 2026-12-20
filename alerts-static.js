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
  if (submitBtn) submitBtn.textContent = "Prepare 1-Click Alert Email (No Account Needed)";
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
    note.textContent = "Public mirror signup: Selecting your alert topics, watched games, and cadence below prepares a pre-filled subscription email directly to kidadlens@colorado.edu — no account or password required.";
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

    var lines = [
      "Please subscribe me to KidAdLens Parent Alerts:",
      "Email: " + (email || "[sender email]"),
      "Selected Topics: " + (topics.length ? topics.join("; ") : "New Investigations & Verified Safe Kids' Games"),
      "Watched Games: " + (watched || "(none specified)"),
      "Preferred Pace: " + (pace || "Weekly Digest"),
    ];
    var body = lines.join("\n");
    var mailHref = "mailto:kidadlens@colorado.edu?subject=" + encodeURIComponent("KidAdLens Parent Alerts Subscription") +
      "&body=" + encodeURIComponent(body);
    if (sentPanel) {
      sentPanel.hidden = false;
      var msg = document.getElementById("login-sent-msg");
      if (msg) {
        msg.innerHTML = 'Your exact preferences have been pre-filled below. <a class="kl-btn-primary" style="display:inline-block;margin-top:0.5rem;" href="' + mailHref + '">Open Pre-Filled Subscription Email →</a>';
      }
    }
  });
})();
