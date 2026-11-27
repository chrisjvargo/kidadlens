(function () {
  "use strict";
  var form = document.getElementById("kl-tip-form");
  var receipt = document.getElementById("tip-receipt");
  if (!form) return;
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var app = (document.getElementById("tip-app-name") || {}).value || "Kids' App";
    var plat = (document.getElementById("tip-platform") || {}).value || "mobile";
    var subj = "KidAdLens Parent Tip: " + app + " (" + plat + ")";
    var body = "App Name: " + app + "\nPlatform: " + plat + "\nReminder: Attach device screenshots ONLY (never photos of children).\n\nWhat happened:\n";
    var mailHref = "mailto:kidadlens@colorado.edu?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body);
    if (receipt) {
      receipt.hidden = false;
      receipt.innerHTML =
        '<div class="kl-receipt-eyebrow" style="color:var(--accent-green);">Static Mirror Direct Lab Email</div>' +
        '<h2 style="margin:0.25rem 0 0.5rem;">Send Your Device Screenshot Directly to CU Boulder</h2>' +
        '<p style="color:var(--ink-muted);margin:0 0 1rem;">This public mirror is read-only for maximum security. Click below to email your tip directly to <strong>kidadlens@colorado.edu</strong> (attach device screenshots only — never photos of children).</p>' +
        '<a class="kl-btn-primary" href="' + mailHref + '">Open Pre-Filled Email to kidadlens@colorado.edu →</a>';
      receipt.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });
})();
