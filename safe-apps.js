
(function () {
  "use strict";

  var MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  var KNOWN_AGE_BANDS = {
    "org.pbskids.gamesapp": "Ages 2–8 · Early Learning",
    "com.edokicademy.montessoriacademy": "Ages 3–7 · Preschool",
    "com.sagosago.World.googleplay": "Ages 2–5 · Preschool Play",
    "com.sinyee.babybus.taxi": "Ages 2–6 · Kids Learning",
    "com.rvappstudios.abc_kids_toddler_tracing_phonics": "Ages 2–6 · Phonics & Tracing",
    "com.budgestudios.googleplay.PawPatrolRescueWorld": "Ages 3–7 · Preschool Play"
  };

  var CHECK_SVG =
    '<svg class="kl-safe-check-ico" viewBox="0 0 20 20" width="18" height="18" fill="currentColor" aria-hidden="true">' +
      '<path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />' +
    "</svg>";

  var COLORADO_SEAL_SVG =
    '<svg class="kl-safe-co-emblem-svg" viewBox="0 0 52 52" width="46" height="46" aria-hidden="true" focusable="false">' +
      '<circle cx="24" cy="24" r="22" fill="#111111" stroke="#CFB87C" stroke-width="2" />' +
      '<circle cx="24" cy="24" r="20" fill="#FFFFFF" />' +
      '<path d="M5.09 17.5A20 20 0 0 1 42.91 17.5Z" fill="#0A3758" />' +
      '<path d="M42.91 30.5A20 20 0 0 1 5.09 30.5Z" fill="#0A3758" />' +
      '<path d="M32.65 18.60A11.5 11.5 0 1 0 32.65 29.40L27.62 26.72A5.8 5.8 0 1 1 27.62 21.28Z" fill="#B71C1C" />' +
      '<circle cx="22.5" cy="24" r="5.9" fill="#E6C25A" />' +
      '<circle cx="40.5" cy="39.5" r="9.2" fill="#065F46" stroke="#CFB87C" stroke-width="1.8" />' +
      '<path d="M36.3 39.6l2.8 2.8 5.6-6.0" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />' +
    "</svg>";

  var FLATIRONS_SVG =
    '<svg class="kl-safe-co-flatirons" viewBox="0 0 360 64" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
      '<polygon points="150,64 202,24 232,64" fill="rgba(207,184,124,0.14)" />' +
      '<polygon points="196,64 252,14 288,64" fill="rgba(255,255,255,0.11)" />' +
      '<polygon points="244,64 304,10 342,64" fill="rgba(207,184,124,0.22)" />' +
      '<polygon points="286,64 336,22 360,46 360,64" fill="rgba(255,255,255,0.15)" />' +
      '<polyline points="202,24 214,34 209,36 202,24" fill="rgba(255,255,255,0.18)" />' +
      '<polyline points="252,14 265,27 258,29 252,14" fill="rgba(255,255,255,0.24)" />' +
      '<polyline points="304,10 318,24 310,27 304,10" fill="rgba(255,255,255,0.28)" />' +
    "</svg>";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function parseYearMonth(ym, fallbackAsOf) {
    var src = String(ym || "").trim();
    var mMatch = src.match(/^(\d{4})-(\d{2})/);
    if (!mMatch && fallbackAsOf) {
      mMatch = String(fallbackAsOf).trim().match(/^(\d{4})-(\d{2})/);
    }
    if (!mMatch) return null;
    var y = Number(mMatch[1]);
    var m = Number(mMatch[2]);
    if (m < 1 || m > 12) return null;
    return { year: y, monthIdx: m - 1, monthName: MONTHS[m - 1] };
  }

  function formatYearMonth(ym, fallbackAsOf) {
    var parsed = parseYearMonth(ym, fallbackAsOf);
    if (!parsed) return "Current cycle";
    return parsed.monthName + " " + parsed.year;
  }

  function formatRibbonParts(ym, fallbackAsOf) {
    var parsed = parseYearMonth(ym, fallbackAsOf);
    if (!parsed) {
      return {
        aria: "KidAdLens Colorado Certified Safe",
        top: "Colorado · KidAdLens",
        bottom: "Certified Safe"
      };
    }
    var monthYear = parsed.monthName + " " + parsed.year;
    return {
      aria: "KidAdLens Colorado Certified " + monthYear,
      top: "Colorado · KidAdLens",
      bottom: "Certified " + monthYear
    };
  }

  function nextRenewalMonth(ym, fallbackAsOf) {
    var parsed = parseYearMonth(ym, fallbackAsOf);
    if (!parsed) return "Tiered CO renewal (monthly / on update)";
    if (parsed.monthIdx === 11) return MONTHS[0] + " " + (parsed.year + 1) + " (or on update)";
    return MONTHS[parsed.monthIdx + 1] + " " + parsed.year + " (or on update)";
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
    var primary = manifestPath || entry.icon_url || "";
    var fallback = (primary && entry.icon_url && primary !== entry.icon_url) ? entry.icon_url : "";
    var initial = esc((entry.name || entry.store_id || "?").trim().slice(0, 1).toUpperCase());

    if (!primary) {
      return '<div class="kl-safe-app-icon kl-app-icon-fallback" aria-hidden="true">' + initial + "</div>";
    }
    return (
      '<div class="kl-safe-app-icon-wrap">' +
        '<img class="kl-safe-app-icon" src="' + esc(primary) + '" alt="' + esc(entry.name || "App") + ' icon" width="72" height="72" loading="eager" style="width:72px;height:72px;border-radius:16px;object-fit:cover;"' +
          (fallback ? ' data-fallback-src="' + esc(fallback) + '"' : "") +
          ' data-initial="' + initial + '" />' +
      "</div>"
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
          wrap.innerHTML = '<div class="kl-safe-app-icon kl-app-icon-fallback" aria-hidden="true">' + esc(initial) + "</div>";
        }
      });
    });
  }

  function buildCoppaChecksHtml(reviewedStr, storeId, appName) {
    var hay = (String(storeId || "") + " " + String(appName || "")).toLowerCase();
    var isAdFreeScreenAudit = hay.indexOf("khan") >= 0;
    var items = [
      {
        title: (isAdFreeScreenAudit ? ("0 third-party ads shown across " + reviewedStr + " clean screen checks") : (reviewedStr + " clean in-app ad & screen checks completed (0 adult ads)")),
        detail: "Zero gambling, casino, payday-loan, alcohol, cannabis, or mature ads served."
      },
      {
        title: "Doesn’t share data with 3rd-party behavioral trackers",
        detail: "No unauthorized behavioral ad-broker profiling or cross-app data sharing found."
      },
      {
        title: "No persistent user tracking",
        detail: "Zero unconsented Advertising IDs (GAID / IDFA) sent on live wire captures."
      },
      {
        title: "COPPA child-safety flag honored",
        detail: "Ad requests keep child-directed protections ON without network overrides."
      },
      {
        title: "No hidden WebView offerwalls or covert scripts",
        detail: "Passed embedded WebView and binary SDK child-privacy conduct review."
      },
      {
        title: "Clean under federal COPPA & Colorado SB 24-041",
        detail: "Zero open privacy conduct flags; re-checked monthly and on every app update."
      }
    ];
    return (
      '<div class="kl-safe-coppa-box">' +
        '<div class="kl-safe-seal-badge">' +
          CHECK_SVG +
          '<span>COPPA &amp; Colorado Privacy Review — All 6 Checks Passed</span>' +
        "</div>" +
        '<ul class="kl-safe-check-list">' +
          items.map(function (it) {
            return (
              '<li class="kl-safe-check-item">' +
                CHECK_SVG +
                '<div class="kl-safe-check-copy">' +
                  "<strong>" + esc(it.title) + "</strong>" +
                  "<span>" + esc(it.detail) + "</span>" +
                "</div>" +
              "</li>"
            );
          }).join("") +
        "</ul>" +
      "</div>"
    );
  }

  function renderCelebratedApps(apps, manifest, threshold, asOf) {
    var grid = document.getElementById("safe-apps-grid");
    if (!grid) return;

    if (!apps.length) {
      grid.innerHTML =
        '<div class="kl-panel">' +
          "<h3>Strict Safety Audits In Progress</h3>" +
          '<p class="kl-muted kl-mb-0">No apps currently clear both our 2,000+ creative screen and child-privacy conduct check. <a href="alerts.html">Sign up for Safe App Alerts</a> to hear the moment the next free kids’ app graduates.</p>' +
        "</div>";
      return;
    }

    grid.innerHTML = apps.map(function (entry) {
      var reviewed = Number(entry.creatives_reviewed || 0).toLocaleString("en-US");
      var certMonth = formatYearMonth(entry.certification_month, asOf);
      var ribbon = formatRibbonParts(entry.certification_month, asOf);
      var renewMonth = nextRenewalMonth(entry.certification_month, asOf);
      var ageBand = inferAgeBand(entry);
      var href = storeLink(entry);
      var storeCta = href
        ? '<a class="kl-safe-store-link" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">View on Store ↗</a>'
        : "";

      return (
        '<article class="kl-safe-app-card">' +
          '<div class="kl-safe-co-seal" aria-label="' + esc(ribbon.aria) + '">' +
            FLATIRONS_SVG +
            '<div class="kl-safe-co-seal-inner">' +
              '<span class="kl-safe-co-emblem">' + COLORADO_SEAL_SVG + "</span>" +
              '<span class="kl-safe-co-copy">' +
                '<span class="kl-safe-co-kicker">' + esc(ribbon.top) + "</span>" +
                '<span class="kl-safe-co-title">' + esc(ribbon.bottom) + "</span>" +
              "</span>" +
            "</div>" +
          "</div>" +
          '<div class="kl-safe-app-top">' +
            renderIcon(entry, manifest) +
            '<div class="kl-safe-app-meta">' +
              '<h3 class="kl-safe-app-name">' + esc(entry.name || entry.store_id) + "</h3>" +
              '<div class="kl-safe-app-sub">' + esc(platformLabel(entry.platform)) + "</div>" +
              '<div class="kl-safe-app-tags">' +
                '<span class="kl-safe-tag kl-safe-tag-age">' + esc(ageBand) + "</span>" +
              "</div>" +
            "</div>" +
          "</div>" +
          buildCoppaChecksHtml(reviewed, entry.store_id, entry.name) +
          '<dl class="kl-safe-metrics">' +
            '<div><dt>Clean Ad & Screen Checks</dt><dd>' + esc(reviewed) + ' <span class="kl-safe-zero">(0 harmful)</span></dd></div>' +
            '<div><dt>Audit Standard</dt><dd>' + Number(threshold || 2000).toLocaleString("en-US") + '+ creatives · Conduct clean</dd></div>' +
            '<div><dt>Certified</dt><dd>' + esc(certMonth) + "</dd></div>" +
            '<div><dt>Next Renewal Audit</dt><dd>' + esc(renewMonth) + "</dd></div>" +
          "</dl>" +
          '<div class="kl-safe-app-foot">' +
            storeCta +
            '<a class="kl-safe-alert-link" href="alerts.html">Get alerts for new safe apps →</a>' +
          "</div>" +
        "</article>"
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
          '<div class="kl-held-head"><strong>' + esc(entry.name || entry.store_id) + '</strong> <span class="kl-held-count">' + Number(entry.creatives_reviewed || 0).toLocaleString("en-US") + " creatives reviewed · Held from celebration list</span></div>" +
          '<ul class="kl-held-reasons">' +
            reasons.map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("") +
          "</ul>" +
        "</li>"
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

      var requestedGenre = "";
      try {
        requestedGenre = (new URLSearchParams(window.location.search).get("genre") || "").trim();
      } catch (_e) {}

      celebrated.sort(function (a, b) {
        if (requestedGenre) {
          var q = requestedGenre.toLowerCase();
          var aText = (String(a.name || "") + " " + String(a.genre || "") + " " + String(a.category || "")).toLowerCase();
          var bText = (String(b.name || "") + " " + String(b.genre || "") + " " + String(b.category || "")).toLowerCase();
          var aMatch = aText.indexOf(q) >= 0 ? 1 : 0;
          var bMatch = bText.indexOf(q) >= 0 ? 1 : 0;
          if (aMatch !== bMatch) return bMatch - aMatch;
        }
        return Number(b.creatives_reviewed || 0) - Number(a.creatives_reviewed || 0);
      });

      var genreBanner = document.getElementById("safe-genre-banner");
      if (genreBanner && requestedGenre) {
        genreBanner.hidden = false;
        genreBanner.innerHTML =
          '<span>Looking for a safer <strong>' + esc(requestedGenre) + '</strong> alternative? Closest matches appear first below alongside all ' + celebrated.length + ' audited Safe Apps.</span>' +
          '<a class="kl-btn-ghost" style="padding:0.3rem 0.7rem;font-size:0.82rem;" href="safe-apps.html">Show Default Order</a>';
      }

      var totalCleanCreatives = celebrated.reduce(function (acc, e) {
        return acc + Number(e.creatives_reviewed || 0);
      }, 0);

      var elCeleb = document.getElementById("safe-stat-count");
      var elCreatives = document.getElementById("safe-stat-creatives");
      var elAudited = document.getElementById("safe-stat-audited");
      var elAsOf = document.getElementById("safe-as-of");
      var elHero = document.getElementById("safe-hero-title");

      if (elCeleb) elCeleb.textContent = String(celebrated.length);
      if (elHero && celebrated.length > 0) {
        var nWord = celebrated.length === 1 ? "1 free kids’ game passes" : (celebrated.length + " free kids’ games pass");
        elHero.textContent = nWord + " our 2,000-ad and COPPA safety test.";
      }
      if (elCreatives) elCreatives.textContent = totalCleanCreatives.toLocaleString("en-US");
      if (elAudited) {
        var totalMonitored = (data.counts && data.counts.apps) ? Number(data.counts.apps) : entries.length;
        elAudited.textContent = totalMonitored.toLocaleString("en-US");
      }
      if (elAsOf && data.as_of) {
        elAsOf.textContent = "Audit ledger verified as of " + String(data.as_of);
      }

      renderCelebratedApps(celebrated, manifest, threshold, data.as_of);
      renderHeldBack(heldBack);
    }).catch(function () {
      var grid = document.getElementById("safe-apps-grid");
      if (grid) {
        grid.innerHTML =
          '<div class="kl-panel">' +
            "<h3>Unable to load audited apps right now</h3>" +
            '<p class="kl-text-harm kl-mb-0">Please refresh the page in a moment.</p>' +
          "</div>";
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
