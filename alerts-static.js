(function () {
  "use strict";
  var loading = document.getElementById("alerts-loading");
  var signedOut = document.getElementById("alerts-signed-out");
  var form = document.getElementById("alerts-login-form");
  var sentPanel = document.getElementById("login-sent-panel");
  if (loading) loading.hidden = true;
  if (signedOut) signedOut.hidden = false;
  if (!form) return;
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var email = (document.getElementById("login-email") || {}).value || "";
    var mailHref = "mailto:kidadlens@colorado.edu?subject=" + encodeURIComponent("KidAdLens Parent Alerts Subscription") +
      "&body=" + encodeURIComponent("Please add " + (email || "[my email]") + " to KidAdLens Parent Alerts (new investigations & graduated safe kids' apps).");
    if (sentPanel) {
      sentPanel.hidden = false;
      var msg = document.getElementById("login-sent-msg");
      if (msg) msg.innerHTML = 'This public mirror is read-only — <a href="' + mailHref + '" style="color:#175cd3;text-decoration:underline;">click here to subscribe via email to kidadlens@colorado.edu</a>.';
    }
  });
})();
