
(function () {
  "use strict";

  var MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  var KNOWN_AGE_BANDS = {
    "org.pbskids.gamesapp": "Ages 2–8 · Early Learning",
    "com.edokicademy.montessoriacademy": "Ages 3–7 · Preschool",
    "com.rvappstudios.abc_kids_toddler_tracing_phonics": "Ages 2–6 · Phonics & Tracing",
    "com.budgestudios.googleplay.PawPatrolRescueWorld": "Ages 3–7 · Preschool Play"
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function formatYearMonth(ym) {
    if (!ym || !/^\d{4}-\d{2}$/.test(String(ym))) return "Current cycle";
    var parts = String(ym).split("-");
    var y = Number(parts[0]);
    var m = Number(parts[1]);
    if (m < 1 || m > 12) return String(ym);
    return MONTHS[m - 1] + " " + y;
  }

  function nextRenewalMonth(ym) {
    if (!ym || !/^\d{4}-\d{2}$/.test(String(ym))) return "Tiered CO renewal (monthly / on update)";
    var parts = String(ym).split("-");
    var y = Number(parts[0]);
    var m = Number(parts[1]);
    if (m < 1 || m > 12) return "Tiered CO renewal (monthly / on update)";
    if (m === 12) return MONTHS[0] + " " + (y + 1) + " (or on update)";
    return MONTHS[m] + " " + y + " (or on update)";
  }

  function inferAgeBand(entry) {
    if (entry.age_band) return String(entry.age_band);
    if (KNOWN_AGE_BANDS[entry.store_id]) return KNOWN_AGE_BANDS[entry.store_id];
    var name = String(entry.name || "");
    var match = name.match(/\b(\d+\s*[-–]\s*\d+)\b/);
    if (match) return "Ages " + match[1].replace(/\s+/g, "");
    return "Child-Directed · Free";
  }

  function storeLink(entry) {
    var plat = String(entry.platform || "").toLowerCase();
    var sid = String(entry.store_id || "");
    if (!sid) return "";
    if (plat === "android") {
      return "https://play.google.com/store/apps/details?id=" + encodeURIComponent(sid);
    }
    if (plat === "ios") {
      return "https://apps.apple.com/search?term=" + encodeURIComponent(entry.name || sid);
    }
    return "";
  }

  function platformLabel(platform) {
    var p = String(platform || "").toLowerCase();
    if (p === "android") return "Android · Google Play";
    if (p === "ios") return "iPhone & iPad · App Store";
    return p ? p.toUpperCase() : "Mobile";
  }

  function renderIcon(entry, manifest) {
    var manifestPath = manifest && entry.store_id ? manifest[entry.store_id] : "";
    var primary = entry.icon_url || manifestPath || "";
    var fallback = (primary && manifestPath && primary !== manifestPath) ? manifestPath : "";
    var initial = esc((entry.name || entry.store_id || "?").trim().slice(0, 1).toUpperCase());

    if (!primary) {
      return '<div class="kl-safe-app-icon kl-app-icon-fallback" aria-hidden="true">' + initial + '</div>';
    }
    return (
      '<div class="kl-safe-app-icon-wrap">' +
        '<img class="kl-safe-app-icon" src="' + esc(primary) + '" alt="' + esc(entry.name || "App") + ' logo" loading="lazy"' +
          (fallback ? ' data-fallback-src="' + esc(fallback) + '"' : "") +
          ' data-initial="' + initial + '" />' +
      '</div>'
    );
  }

  function attachIconFallbacks(rootEl) {
    rootEl.querySelectorAll("img.kl-safe-app-icon").forEach(function (img) {
      img.addEventListener("error", function onErr() {
        var fb = img.getAttribute("data-fallback-src");
        if (fb && img.getAttribute("src") !== fb) {
          img.removeAttribute("data-fallback-src");
          img.setAttribute("src", fb);
          return;
        }
        img.removeEventListener("error", onErr);
        var initial = img.getAttribute("data-initial") || "?";
        var wrap = img.parentElement;
        if (wrap) {
          wrap.innerHTML = '<div class="kl-safe-app-icon kl-app-icon-fallback" aria-hidden="true">' + esc(initial) + '</div>';
        }
      });
    });
  }

  function renderCelebratedApps(apps, manifest, threshold) {
    var grid = document.getElementById("safe-apps-grid");
    if (!grid) return;

    if (!apps.length) {
      grid.innerHTML =
        '<div class="kl-panel">' +
          '<h3>Strict Safety Audits In Progress</h3>' +
          '<p style="color:var(--ink-muted);margin-bottom:0;">No apps currently clear both our 2,000+ creative screen and child-privacy conduct check. <a href="alerts.html">Sign up for Safe App Alerts</a> to hear the moment the next free kids’ app graduates.</p>' +
        '</div>';
      return;
    }

    grid.innerHTML = apps.map(function (entry) {
      var reviewed = Number(entry.creatives_reviewed || 0).toLocaleString("en-US");
      var certMonth = formatYearMonth(entry.certification_month);
      var renewMonth = nextRenewalMonth(entry.certification_month);
      var ageBand = inferAgeBand(entry);
      var href = storeLink(entry);
      var storeCta = href
        ? '<a class="kl-safe-store-link" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">View on Store ↗</a>'
        : "";

      return (
        '<article class="kl-safe-app-card">' +
          '<div class="kl-safe-app-top">' +
            renderIcon(entry, manifest) +
            '<div class="kl-safe-app-meta">' +
              '<h3 class="kl-safe-app-name">' + esc(entry.name || entry.store_id) + '</h3>' +
              '<div class="kl-safe-app-sub">' + esc(platformLabel(entry.platform)) + '</div>' +
              '<div class="kl-safe-app-tags">' +
                '<span class="kl-safe-tag kl-safe-tag-age">' + esc(ageBand) + '</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="kl-safe-seal-badge">' +
            '<svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10 1.5l2.35 1.85 2.98-.14 1.02 2.8 2.48 1.66-.78 2.88 1.18 2.74-2.18 2.04-.4 2.95-2.96.46L11.7 20 10 17.55 8.3 20l-1.99-1.26-2.96-.46-.4-2.95-2.18-2.04 1.18-2.74-.78-2.88 2.48-1.66 1.02-2.8 2.98.14L10 1.5zm3.7 6.8a.75.75 0 00-1.06-1.06L9 10.88 7.36 9.24a.75.75 0 00-1.06 1.06l2.17 2.17a.75.75 0 001.06 0l4.17-4.17z" clip-rule="evenodd"/></svg>' +
            '<span>COPPA + Colorado SB 24-041 / CPA Verified</span>' +
          '</div>' +
          '<dl class="kl-safe-metrics">' +
            '<div><dt>Clean Ads Reviewed</dt><dd>' + esc(reviewed) + ' <span class="kl-safe-zero">(0 harmful)</span></dd></div>' +
            '<div><dt>Audit Standard</dt><dd>' + Number(threshold || 2000).toLocaleString("en-US") + '+ creatives · Conduct clean</dd></div>' +
            '<div><dt>Certified</dt><dd>' + esc(certMonth) + '</dd></div>' +
            '<div><dt>Next Renewal Audit</dt><dd>' + esc(renewMonth) + '</dd></div>' +
          '</dl>' +
          '<div class="kl-safe-app-foot">' +
            storeCta +
            '<a class="kl-safe-alert-link" href="alerts.html">Get alerts for new safe apps →</a>' +
          '</div>' +
        '</article>'
      );
    }).join("");

    attachIconFallbacks(grid);
  }

  function renderHeldBack(heldBack) {
    var box = document.getElementById("safe-apps-held-box");
    var list = document.getElementById("safe-apps-held-list");
    if (!box || !list) return;

    if (!heldBack.length) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    list.innerHTML = heldBack.map(function (entry) {
      var reasons = Array.isArray(entry.celebration_exclusion_reasons) && entry.celebration_exclusion_reasons.length
        ? entry.celebration_exclusion_reasons
        : ["Additional child-privacy conduct verification required before public parent recommendation."];
      return (
        '<li class="kl-held-item">' +
          '<div class="kl-held-head"><strong>' + esc(entry.name || entry.store_id) + '</strong> <span class="kl-held-count">' + Number(entry.creatives_reviewed || 0).toLocaleString("en-US") + ' creatives reviewed · Held from celebration list</span></div>' +
          '<ul class="kl-held-reasons">' +
            reasons.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join("") +
          '</ul>' +
        '</li>'
      );
    }).join("");
  }

  function init() {
    Promise.all([
      fetch("data/graduation.json", { cache: "no-store" }).then(function (r) {
        if (!r.ok) throw new Error("Failed to load graduation ledger (" + r.status + ")");
        return r.json();
      }),
      fetch("img/apps/MANIFEST.json", { cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : {}; })
        .catch(function () { return {}; })
    ]).then(function (results) {
      var data = results[0] || {};
      var manifest = results[1] || {};
      var entries = Array.isArray(data.entries) ? data.entries : [];
      var threshold = Number(data.threshold_creatives || 2000);

      var graduated = entries.filter(function (e) { return e && e.status === "graduated"; });
      var hasExplicitFlag = graduated.some(function (e) { return typeof e.celebration_eligible === "boolean"; });

      var celebrated;
      var heldBack;
      if (hasExplicitFlag) {
        celebrated = graduated.filter(function (e) { return e.celebration_eligible === true; });
        heldBack = graduated.filter(function (e) { return e.celebration_eligible !== true; });
      } else {
        celebrated = graduated.filter(function (e) {
          return e.celebration_eligible !== false && !e.conduct && Number(e.bad_creatives || 0) === 0;
        });
        heldBack = graduated.filter(function (e) { return celebrated.indexOf(e) === -1; });
      }

      celebrated.sort(function (a, b) {
        return Number(b.creatives_reviewed || 0) - Number(a.creatives_reviewed || 0);
      });

      var totalCleanCreatives = celebrated.reduce(function (acc, e) {
        return acc + Number(e.creatives_reviewed || 0);
      }, 0);

      var elCeleb = document.getElementById("safe-stat-count");
      var elCreatives = document.getElementById("safe-stat-creatives");
      var elAudited = document.getElementById("safe-stat-audited");
      var elAsOf = document.getElementById("safe-as-of");

      if (elCeleb) elCeleb.textContent = String(celebrated.length);
      if (elCreatives) elCreatives.textContent = totalCleanCreatives.toLocaleString("en-US");
      if (elAudited) {
        var totalMonitored = (data.counts && data.counts.apps) ? Number(data.counts.apps) : entries.length;
        elAudited.textContent = totalMonitored.toLocaleString("en-US");
      }
      if (elAsOf && data.as_of) {
        elAsOf.textContent = "Audit ledger verified as of " + String(data.as_of);
      }

      renderCelebratedApps(celebrated, manifest, threshold);
      renderHeldBack(heldBack);
    }).catch(function () {
      var grid = document.getElementById("safe-apps-grid");
      if (grid) {
        grid.innerHTML =
          '<div class="kl-panel">' +
            '<h3>Unable to load audited apps right now</h3>' +
            '<p style="color:var(--accent-red);margin-bottom:0;">Please refresh the page in a moment.</p>' +
          '</div>';
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
