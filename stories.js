
(function () {
  "use strict";

  var cachedStoriesDoc = null;
  var cachedIssuesDoc = null;
  var activeStorySlug = "";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function copyWithFeedback(text, btn, defaultLabel, toastMsg) {
    var copyPromise;
    if (window.KidAdLensShare && typeof window.KidAdLensShare.copyText === "function") {
      copyPromise = window.KidAdLensShare.copyText(text);
    } else if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      copyPromise = navigator.clipboard.writeText(text);
    } else {
      copyPromise = new Promise(function (resolve, reject) {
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
          else reject(new Error("copy failed"));
        } catch (err) {
          reject(err);
        }
      });
    }

    copyPromise.then(function () {
      if (btn) {
        btn.textContent = "Copied!";
        setTimeout(function () {
          btn.textContent = defaultLabel;
        }, 2200);
      }
      if (window.KidAdLensShare && typeof window.KidAdLensShare.showToast === "function") {
        window.KidAdLensShare.showToast(toastMsg || "Copied to clipboard");
      }
    }).catch(function () {
      if (window.KidAdLensShare && typeof window.KidAdLensShare.showToast === "function") {
        window.KidAdLensShare.showToast("Copy unavailable — please select and copy the text manually");
      }
    });
  }

  function mountShareBar(el, opts) {
    if (!el) return;
    if (window.KidAdLensShare && typeof window.KidAdLensShare.render === "function") {
      window.KidAdLensShare.render(el, opts);
      return;
    }
    var url = opts.url || window.location.href;
    var text = opts.text || opts.title || document.title;
    el.innerHTML =
      '<div class="kl-share-bar" role="region" aria-label="Share this story">' +
        '<div class="kl-share-head"><span class="kl-share-label">' + esc(opts.label || "Share this investigation") + '</span></div>' +
        '<div class="kl-share-buttons">' +
          '<a class="kl-share-btn" href="mailto:?subject=' + encodeURIComponent(opts.title || "") + '&amp;body=' + encodeURIComponent(text + "\n\n" + url) + '">Email</a>' +
          '<button type="button" class="kl-share-btn kl-share-copy">Copy Link</button>' +
        '</div>' +
      '</div>';
    var copyBtn = el.querySelector(".kl-share-copy");
    if (copyBtn) {
      copyBtn.onclick = function () {
        copyWithFeedback(url, copyBtn, "Copy Link", "Story link copied to clipboard");
      };
    }
  }

  function renderLeadIllustration(story) {
    var fig = document.getElementById("story-lead-figure");
    var img = document.getElementById("story-lead-img");
    var cap = document.getElementById("story-lead-caption");
    var cred = document.getElementById("story-lead-credit");
    var lead = (story.visuals && story.visuals.lead_illustration) || null;
    if (!fig || !img || !lead || !lead.src) {
      if (fig) fig.hidden = true;
      return;
    }
    fig.hidden = false;
    img.src = lead.src;
    img.alt = lead.alt || (story.headline || "Investigation editorial illustration");
    if (lead.width) img.width = lead.width;
    if (lead.height) img.height = lead.height;
    if (cap) cap.innerHTML = '<span class="kl-parent-only">' + esc(plainParentAd(lead.caption || "")) + '</span><span class="kl-parent-hide">' + esc(lead.caption || "") + '</span>';
    if (cred) cred.textContent = lead.credit || "Editorial illustration · KidAdLens / CU Boulder CMDI";
  }

  function plainParentAd(txt) {
    var s = String(txt || "");
    s = s.replace(/\s+via\s+[a-z0-9._-]+/gi, "");
    s = s.replace(/\s*\(\$[0-9.,]+(?:[–-]\$[0-9.,]+)?\s*CPM[^)]*\)/gi, "");
    s = s.replace(/\s*at\s+\$[0-9.,]+\s*CPM/gi, "");
    s = s.replace(/\s*\(including under iOS ATT-denied\)/gi, " (even with tracking off)");
    s = s.replace(/\s*\(SDK v13[^)]*\)/gi, "");
    s = s.replace(/\s*\(Verified Scale Match[^)]*\)/gi, "");
    s = s.replace(/\bopen-exchange adult demand\b/gi, "unvetted adult advertisers");
    s = s.replace(/\bopen-exchange retail and direct AppLovin Exchange fills\b/gi, "unvetted retail and adult ads from AppLovin’s network");
    s = s.replace(/\bopen-exchange\b/gi, "unvetted");
    s = s.replace(/\bApple ATT tracking\b/gi, "iPhone’s Ask App Not to Track");
    s = s.replace(/\bApple ATT\b/gi, "iPhone’s Ask App Not to Track");
    s = s.replace(/\bATT-denied\b/gi, "tracking off");
    s = s.replace(/\bdeveloper API\b/gi, "app safety setting");
    s = s.replace(/\bbyte-identical\b/gi, "exact");
    s = s.replace(/\bSHA-256\s*receipt\b/gi, "tamper-evident lab timestamp");
    s = s.replace(/\bSHA-256\b/gi, "verified");
    s = s.replace(/\bDSP buyers?\b/gi, "ad buyers");
    s = s.replace(/\bByte-verified\b/gi, "Lab-verified");
    s = s.replace(/\bCOPPA-reachable\b/gi, "under-13 reachable");
    s = s.replace(/;?\s*(?:iOS\s+\d+\+\s*)?SDK\s*v[0-9.]+/gi, "");
    s = s.replace(/\s+Exchange\b/g, "");
    return s.replace(/\s{2,}/g, " ").replace(/\s+\)/g, ")").trim();
  }

  function buildFairUseExhibitsHtml(exhibits) {
    if (!exhibits || !Array.isArray(exhibits.items) || !exhibits.items.length) return "";
    var cardsHtml = exhibits.items.map(function (it) {
      var icoHtml = it.app_icon
        ? '<img class="kl-exhibit-app-ico" src="' + esc(it.app_icon) + '" alt="" width="40" height="40" loading="eager" />'
        : "";
      return (
        '<div class="kl-exhibit-card">' +
          '<div class="kl-exhibit-head">' +
            icoHtml +
            '<div class="kl-exhibit-head-copy">' +
              '<span class="kl-exhibit-kicker">' + esc(it.label || "Fair-Use Exhibit") + "</span>" +
              '<strong class="kl-exhibit-app">' + esc(it.app_title || "") + "</strong>" +
            "</div>" +
            '<span class="kl-exhibit-age">' + esc(it.age_rating || "Kids") + "</span>" +
          "</div>" +
          '<div class="kl-exhibit-stage">' +
            '<img class="kl-exhibit-img" src="' + esc(it.image_path) + '" alt="' + esc((it.brand || "Ad") + " captured inside " + (it.app_title || "kids’ game")) + '" loading="eager" />' +
          "</div>" +
          '<div class="kl-exhibit-foot">' +
            '<div class="kl-exhibit-badges">' +
              '<span class="kl-exhibit-harm">' + esc(it.harm_badge || "Adult Ad") + "</span>" +
              (it.meta_badge ? '<span class="kl-exhibit-meta kl-parent-hide">' + esc(it.meta_badge) + "</span>" : "") +
            "</div>" +
            '<p class="kl-exhibit-cap"><span class="kl-parent-only">' + esc(plainParentAd(it.caption || "")) + '</span><span class="kl-parent-hide">' + esc(it.caption || "") + "</span></p>" +
            '<a class="kl-exhibit-trace kl-parent-hide" href="' + esc(it.trace_href || "network.html") + '">Trace exact wire chain →</a>' +
          "</div>" +
        "</div>"
      );
    }).join("");
    return (
      '<figure class="kl-story-figure kl-story-exhibits" aria-label="' + esc(exhibits.title || "Fair-use evidence exhibits") + '">' +
        '<div class="kl-story-fig-head">' +
          '<span class="kl-story-fig-kicker">' + esc(exhibits.figure_num || "Exhibit A") + " · Fair-Use Evidence</span>" +
          "<h3>" + esc(exhibits.title || "") + "</h3>" +
          (exhibits.subtitle ? '<p class="kl-story-fig-sub"><span class="kl-parent-only">' + esc(plainParentAd(exhibits.subtitle)) + '</span><span class="kl-parent-hide">' + esc(exhibits.subtitle) + "</span></p>" : "") +
        "</div>" +
        '<div class="kl-exhibit-grid">' + cardsHtml + "</div>" +
        '<figcaption class="kl-story-fig-source"><span class="kl-parent-only">Fair-use journalistic exhibits · Every ad example carries a tamper-evident lab timestamp in our public record.</span><span class="kl-parent-hide">' + esc(exhibits.fair_use_note || "Fair-use journalistic exhibits · CU Boulder KidAdLens Lab") + "</span></figcaption>" +
      "</figure>"
    );
  }

  function buildDataFigureHtml(fig, storyNum) {
    if (!fig || !Array.isArray(fig.bars) || !fig.bars.length) return "";
    var toneColors = {
      crimson: "#b71c1c",
      amber: "#9a3412",
      green: "#065f46",
      gold: "#8d7334"
    };
    var rowH = 66;
    var padTop = 14;
    var padBot = 14;
    var svgW = 760;
    var svgH = padTop + fig.bars.length * rowH + padBot;
    var trackX = 24;
    var trackW = 540;
    var titleId = "story-" + (storyNum || 1) + "-fig1-title";
    var descId = "story-" + (storyNum || 1) + "-fig1-desc";

    var rowsSvg = fig.bars.map(function (b, idx) {
      var y = padTop + idx * rowH;
      var pct = Math.max(0, Math.min(100, Number(b.pct || 0)));
      var barW = pct > 0 ? Math.max(10, Math.round((pct / 100) * trackW)) : 6;
      var fill = toneColors[b.tone] || "#565a5c";
      var valX = trackX + trackW + 14;
      return (
        '<g transform="translate(0,' + y + ')">' +
          '<text x="' + trackX + '" y="15" font-family="Roboto, Helvetica, Arial, sans-serif" font-size="13.5" font-weight="700" fill="#111111">' + esc(b.label || "") + "</text>" +
          '<text x="' + trackX + '" y="56" font-family="Roboto, Helvetica, Arial, sans-serif" font-size="11.5" fill="#565a5c">' + esc(b.sub || "") + "</text>" +
          '<rect x="' + trackX + '" y="22" width="' + trackW + '" height="20" rx="3" fill="#e9e6de" />' +
          '<rect x="' + trackX + '" y="22" width="' + barW + '" height="20" rx="3" fill="' + fill + '" />' +
          '<text x="' + valX + '" y="37" font-family="Roboto Condensed, Helvetica, Arial, sans-serif" font-size="15" font-weight="700" fill="' + fill + '">' + esc(b.value_label || (pct + "%")) + "</text>" +
        "</g>"
      );
    }).join("");

    return (
      '<figure class="kl-story-figure kl-story-chart-fig">' +
        '<div class="kl-story-fig-head">' +
          '<span class="kl-story-fig-kicker">' + esc(fig.figure_num || "Figure 1") + " · Controlled Lab Data</span>" +
          "<h3>" + esc(fig.title || "") + "</h3>" +
          (fig.subtitle ? '<p class="kl-story-fig-sub">' + esc(fig.subtitle) + "</p>" : "") +
        "</div>" +
        '<div class="kl-story-svg-wrap">' +
          '<svg viewBox="0 0 ' + svgW + " " + svgH + '" width="' + svgW + '" height="' + svgH + '" role="img" aria-labelledby="' + titleId + " " + descId + '">' +
            '<title id="' + titleId + '">' + esc(fig.title || "Investigation data chart") + "</title>" +
            '<desc id="' + descId + '">' + esc((fig.subtitle || "") + " " + (fig.source || "")) + "</desc>" +
            rowsSvg +
          "</svg>" +
        "</div>" +
        '<figcaption class="kl-story-fig-source">' + esc(fig.source || "Source: CU Boulder KidAdLens Lab") + "</figcaption>" +
      "</figure>"
    );
  }

  function buildWireDiagramHtml(diag) {
    if (!diag || !Array.isArray(diag.nodes) || !diag.nodes.length) return "";
    var statusLabels = {
      intact: "Listed Kids’ App",
      broken: "Broken Here",
      fault: "Server Bypass",
      harm: "Adult Ad Served"
    };
    var nodesHtml = diag.nodes.map(function (n, idx) {
      var st = n.status || "fault";
      var badge = statusLabels[st] || "Wire Hop";
      var iconHtml = n.icon
        ? '<img class="kl-wire-hop-ico" src="' + esc(n.icon) + '" alt="" width="40" height="40" loading="eager" />'
        : "";
      var arrow = idx < diag.nodes.length - 1
        ? '<div class="kl-wire-arrow" aria-hidden="true">→</div>'
        : "";
      return (
        '<div class="kl-wire-hop-card is-' + esc(st) + '">' +
          '<div class="kl-wire-hop-top">' +
            '<span class="kl-wire-step">Step ' + esc(n.step || (idx + 1)) + "</span>" +
            '<span class="kl-wire-status is-' + esc(st) + '">' + esc(badge) + "</span>" +
          "</div>" +
          '<div class="kl-wire-hop-id">' +
            iconHtml +
            '<div>' +
              '<span class="kl-wire-role">' + esc(n.role || "") + "</span>" +
              '<strong class="kl-wire-name">' + esc(n.name || "") + "</strong>" +
            "</div>" +
          "</div>" +
          '<p class="kl-wire-note">' + esc(n.note || "") + "</p>" +
        "</div>" +
        arrow
      );
    }).join("");
    return (
      '<figure class="kl-story-figure kl-story-diagram-fig">' +
        '<div class="kl-story-fig-head">' +
          '<span class="kl-story-fig-kicker">' + esc(diag.figure_num || "Figure 2") + " · Supply-Chain Schematic</span>" +
          "<h3>" + esc(diag.title || "") + "</h3>" +
          (diag.subtitle ? '<p class="kl-story-fig-sub">' + esc(diag.subtitle) + "</p>" : "") +
        "</div>" +
        '<div class="kl-wire-flow-grid">' + nodesHtml + "</div>" +
        '<figcaption class="kl-story-fig-source">' + esc(diag.caption || "CU Boulder KidAdLens Lab forensic wire trace") + "</figcaption>" +
      "</figure>"
    );
  }

  function renderAppLineupMosaic(story) {
    var host = document.getElementById("story-app-mosaic");
    if (!host) return;
    var apps = story.affected_apps || [];
    if (!apps.length) {
      host.hidden = true;
      return;
    }
    host.hidden = false;
    var cards = apps.map(function (app) {
      var ratingText = app.age_rating_display
        ? app.age_rating_display
        : ((app.platform === "android" ? "Play " : "Apple ") + (app.apple_age_rating || "Kids"));
      var isChild = app.age_pill_tone === "4plus" || app.apple_age_rating === "4+" || app.apple_age_rating === "Everyone";
      var iconHtml = app.icon
        ? '<img class="kl-mosaic-ico" src="' + esc(app.icon) + '" alt="' + esc(app.title || "App") + ' icon" width="56" height="56" loading="eager" />'
        : '<span class="kl-mosaic-ico kl-app-icon-fallback" aria-hidden="true">' + esc((app.title || "?").charAt(0).toUpperCase()) + "</span>";
      return (
        '<div class="kl-mosaic-tile">' +
          iconHtml +
          '<div class="kl-mosaic-copy">' +
            '<strong class="kl-mosaic-name">' + esc(app.title || app.bundle_id) + "</strong>" +
            '<span class="kl-mosaic-pub">' + esc(app.publisher || "") + "</span>" +
            '<span class="kl-age-pill ' + (isChild ? "kl-age-4plus" : "kl-age-12plus") + '">' + esc(ratingText) + "</span>" +
          "</div>" +
        "</div>"
      );
    }).join("");
    host.innerHTML =
      '<div class="kl-mosaic-head">' +
        '<span class="kl-story-fig-kicker">Figure 3 · Audited Kids’ Games (' + esc(apps.length) + ")</span>" +
        '<span class="kl-mosaic-sub">Store icons &amp; verified age ratings from this investigation</span>' +
      "</div>" +
      '<div class="kl-mosaic-grid">' + cards + "</div>";
  }

  function renderNarrativeSections(story) {
    var host = document.getElementById("story-narrative-sections");
    if (!host) return;
    var sections = story.sections || [];
    var visuals = story.visuals || {};
    var inlineAfter = {
      0: buildFairUseExhibitsHtml(visuals.fair_use_exhibits),
      1: buildDataFigureHtml(visuals.data_figure, story.story_number),
      2: buildWireDiagramHtml(visuals.wire_diagram)
    };
    host.innerHTML = sections.map(function (sec, idx) {
      var sid = sec.id || ("story-sec-" + (idx + 1));
      var paras = (sec.paragraphs || []).map(function (p) {
        return "<p>" + esc(p) + "</p>";
      }).join("");
      var figHtml = inlineAfter[idx] || "";
      return (
        '<section class="kl-story-section" id="' + esc(sid) + '">' +
          '<h2>' + esc(sec.heading || "") + "</h2>" +
          '<div class="kl-story-sec-copy">' + paras + "</div>" +
          figHtml +
        "</section>"
      );
    }).join("");
  }

  var PARENT_TAKEAWAYS = {
    1: {
      what: "AppLovin’s ad system returned real 21+ gambling, crypto, and loan ads to our lab replays of popular 4+ kids’ games—even with iPhone tracking turned off (reproduced in our lab, not captured on a child’s screen).",
      why: "AppLovin has a working child-safety switch on its servers, but version 13 of its ad software removed the setting game makers needed to turn it on.",
      act: "Check the games table below, pause flagged titles, or swap in a Verified Safe game."
    },
    2: {
      what: "Top family games using Unity LevelPlay routed sportsbook and social-casino ads into kids’ screens.",
      why: "Even when child flags were expected, mediation overrides routed ad slots to open-market bidders without child age gates.",
      act: "Check your child’s device against the audited games below and report bad ads you see."
    },
    3: {
      what: "Toddler and preschool apps served adult and 13+ ads through Google AdMob.",
      why: "The apps left Google’s required child-directed privacy switch turned off in live ad requests.",
      act: "Check the audited toddler games below and switch to Verified Safe preschool apps."
    },
    4: {
      what: "Just three ad-buying brokers accounted for 78% of all verified inappropriate ads caught in kids’ games.",
      why: "Open-auction ad buyers bid on child-rated app slots without blocking adult campaigns.",
      act: "Use the two-minute FTC or Colorado AG reporting links below to push platform-level blocks."
    },
    5: {
      what: "Sweepstakes casinos, sportsbooks, crypto apps, and cannabis/THC brands slipped past app-store age ratings.",
      why: "Advertisers used loophole categories and unreviewed ad networks to reach 4+ kids’ games.",
      act: "Browse the verified examples below so you recognize disguised cash-lure and gambling ads."
    },
    6: {
      what: "Kids’ games and companion sites used hidden tracking IDs, ignored Colorado opt-out signals, and showed hard-to-close ads.",
      why: "Ad SDKs and deceptive layouts kept click shields, tiny close buttons, and tracking active on child sessions.",
      act: "Turn on iPhone/Android parental limits on the Report an Ad page and pick Verified Safe games."
    }
  };
  function renderParentTakeaway(story) {
    var box = document.getElementById("story-parent-takeaway");
    var fig = document.getElementById("story-lead-figure");
    if (!fig || !fig.parentNode) return;
    if (!box) {
      box = document.createElement("section");
      box.id = "story-parent-takeaway";
      box.className = "kl-parent-only kl-parent-takeaway kl-mt-2";
      box.setAttribute("aria-label", "Plain-English parent summary");
      fig.parentNode.insertBefore(box, fig);
    }
    var pt = PARENT_TAKEAWAYS[story.story_number] || PARENT_TAKEAWAYS[1];
    box.innerHTML =
      '<div class="kl-parent-takeaway-kicker">Plain-English Parent Summary</div>' +
      '<ul class="kl-parent-takeaway-list">' +
        '<li><strong>What happened:</strong> ' + esc(pt.what) + '</li>' +
        '<li><strong>Why it happened:</strong> ' + esc(pt.why) + '</li>' +
        '<li><strong>What to do now:</strong> ' + esc(pt.act) + '</li>' +
      '</ul>';
  }

  function renderKeyFindings(story) {
    var host = document.getElementById("story-key-findings");
    if (!host || !Array.isArray(story.key_finding_cards)) return;
    host.innerHTML = story.key_finding_cards.map(function (card) {
      var tone = card.tone ? (" tone-" + esc(card.tone)) : "";
      return (
        '<div class="kl-finding-card' + tone + '">' +
          '<span class="kl-finding-num">' + esc(card.value) + "</span>" +
          '<span class="kl-finding-lbl">' + esc(card.label) + "</span>" +
          '<span class="kl-finding-sub">' + esc(card.sub) + "</span>" +
        "</div>"
      );
    }).join("");
  }

  function renderAffectedAppsTable(story) {
    var tbody = document.getElementById("story-apps-tbody");
    var thead = document.getElementById("story-apps-thead");
    var heading = document.getElementById("story-apps-heading");
    var intro = document.getElementById("story-apps-intro");
    if (!tbody) return;
    var apps = story.affected_apps || [];

    if (story.apps_table_kind === "unity_levelplay") {
      if (heading) heading.textContent = "Audited Games on Unity LevelPlay & Verified Store Ratings";
      if (intro) {
        intro.innerHTML =
          "Verified Google Play &amp; Apple App Store ratings, PRIVO COPPA Safe Harbor status, LevelPlay SDK versions, and decoded wire posture across <strong>" +
          esc(apps.length) + "</strong> audited apps.";
      }
      if (thead) {
        thead.innerHTML =
          "<tr>" +
            "<th>App &amp; Publisher</th>" +
            "<th>Store Rating &amp; Reach</th>" +
            "<th>Unity LevelPlay SDK &amp; Safe Harbor</th>" +
            "<th>Decoded Wire COPPA Posture</th>" +
            "<th>Verified Ads / Residual Leaks</th>" +
          "</tr>";
      }
      tbody.innerHTML = apps.map(function (app) {
        var ratingClass = app.age_pill_tone === "4plus" ? "kl-age-4plus" : "kl-age-12plus";
        var iconHtml = app.icon
          ? '<img class="kl-app-icon" src="' + esc(app.icon) + '" alt="" width="34" height="34" />'
          : '<span class="kl-app-icon kl-app-icon-fallback" aria-hidden="true">' + esc((app.title || "?").charAt(0).toUpperCase()) + "</span>";
        var adsHtml = (app.verified_high_risk_ads || []).slice(0, 3).map(function (ad) {
          return '<li><span class="kl-parent-only">' + esc(plainParentAd(ad)) + '</span><span class="kl-parent-hide">' + esc(ad) + "</span></li>";
        }).join("");
        return (
          "<tr>" +
            '<td><div class="kl-app-chip">' +
              iconHtml +
              '<div class="kl-app-chip-text">' +
                '<span class="kl-app-chip-name">' + esc(app.title) + "</span>" +
                '<span class="kl-app-chip-pub">' + esc(app.publisher) + '<span class="kl-parent-hide"> · <code>' + esc(app.bundle_id) + "</code></span></span>" +
              "</div>" +
            "</div></td>" +
            '<td><span class="kl-age-pill ' + ratingClass + '">' + esc(app.age_rating_display || "") + "</span>" +
              (app.installs ? '<div style="font-size:0.74rem;color:var(--ink-subtle);margin-top:0.2rem;">' + esc(app.installs) + " installs</div>" : "") +
            "</td>" +
            '<td><span class="kl-num">' + esc(app.sdk_display || "LevelPlay") + "</span>" +
              (app.privo_badge ? '<div style="font-size:0.74rem;color:var(--accent-red);font-weight:650;margin-top:0.15rem;">PRIVO Safe Harbor</div>' : "") +
            "</td>" +
            '<td style="font-size:0.81rem;color:var(--ink-muted);">' + esc(app.wire_posture || "—") + "</td>" +
            '<td><ul style="margin:0;padding-left:1.05rem;font-size:0.82rem;color:var(--ink-muted);display:grid;gap:0.22rem;">' + adsHtml + "</ul></td>" +
          "</tr>"
        );
      }).join("");
      return;
    }

    if (story.apps_table_kind === "google_admob") {
      if (heading) heading.textContent = "Audited Toddler & Kids’ Apps on Google AdMob & Verified Play Ratings";
      if (intro) {
        intro.innerHTML =
          "Verified Google Play listings, Teacher Approved &amp; Families badges, APK SDK checks, and measured child-flag &amp; identifier posture across <strong>" +
          esc(apps.length) + "</strong> audited apps.";
      }
      if (thead) {
        thead.innerHTML =
          "<tr>" +
            "<th>App &amp; Publisher</th>" +
            "<th>Google Play Rating &amp; Reach</th>" +
            "<th>SDK &amp; Binary Proof</th>" +
            "<th>Measured Child-Flag &amp; ID Posture</th>" +
            "<th>Verified Findings &amp; Captures</th>" +
          "</tr>";
      }
      tbody.innerHTML = apps.map(function (app) {
        var ratingClass = app.age_pill_tone === "4plus" ? "kl-age-4plus" : "kl-age-12plus";
        var iconHtml = app.icon
          ? '<img class="kl-app-icon" src="' + esc(app.icon) + '" alt="" width="34" height="34" />'
          : '<span class="kl-app-icon kl-app-icon-fallback" aria-hidden="true">' + esc((app.title || "?").charAt(0).toUpperCase()) + "</span>";
        var adsHtml = (app.verified_high_risk_ads || []).slice(0, 3).map(function (ad) {
          return '<li><span class="kl-parent-only">' + esc(plainParentAd(ad)) + '</span><span class="kl-parent-hide">' + esc(ad) + "</span></li>";
        }).join("");
        return (
          "<tr>" +
            '<td><div class="kl-app-chip">' +
              iconHtml +
              '<div class="kl-app-chip-text">' +
                '<span class="kl-app-chip-name">' + esc(app.title) + "</span>" +
                '<span class="kl-app-chip-pub">' + esc(app.publisher) + '<span class="kl-parent-hide"> · <code>' + esc(app.bundle_id) + "</code></span></span>" +
              "</div>" +
            "</div></td>" +
            '<td><span class="kl-age-pill ' + ratingClass + '">' + esc(app.age_rating_display || "") + "</span>" +
              (app.installs ? '<div style="font-size:0.74rem;color:var(--ink-subtle);margin-top:0.2rem;">' + esc(app.installs) + " installs</div>" : "") +
            "</td>" +
            '<td><span class="kl-num">' + esc(app.sdk_display || "GMA + Firebase") + "</span>" +
              (app.apk_note ? '<div style="font-size:0.74rem;color:var(--ink-subtle);margin-top:0.15rem;">' + esc(app.apk_note) + "</div>" : "") +
            "</td>" +
            '<td style="font-size:0.81rem;color:var(--ink-muted);">' + esc(app.wire_posture || "—") + "</td>" +
            '<td><ul style="margin:0;padding-left:1.05rem;font-size:0.82rem;color:var(--ink-muted);display:grid;gap:0.22rem;">' + adsHtml + "</ul></td>" +
          "</tr>"
        );
      }).join("");
      return;
    }

    if (story.apps_table_kind === "buyer_dsps" || story.apps_table_kind === "loophole_categories" || story.apps_table_kind === "frontier_lakehouse") {
      var kindMeta = {
        buyer_dsps: {
          heading: "Top Kids’ Games Targeted by Big-3 Buyer DSPs",
          intro: "Highest-volume audited kids’ apps receiving byte-verified adult ads from Moloco, Liftoff, Verve, AdMob-on-MAX, and Mintegral.",
          col3: "Verified Volume",
          col4: "Buyer DSP Mix",
          col5: "Sample Byte-Verified Captures"
        },
        loophole_categories: {
          heading: "Top Kids’ Games Hit by Sweepstakes, Crypto & THC Creatives",
          intro: "Audited children’s and family apps receiving regulated gambling/sweepstakes, crypto, and cannabis/THC ads.",
          col3: "Verified Volume",
          col4: "Delivery Rail Mix",
          col5: "Sample Regulated Captures"
        },
        frontier_lakehouse: {
          heading: "In-App Mobile Kids’ Games Audited in Deep Frontier Planes",
          intro: "Representative in-app mobile targets (reported strictly separately from web-companion &amp; benchmark probes).",
          col3: "Verified Volume",
          col4: "Measured Telemetry Context",
          col5: "Linked Findings"
        }
      }[story.apps_table_kind];
      if (heading) heading.textContent = kindMeta.heading;
      if (intro) intro.innerHTML = kindMeta.intro;
      if (thead) {
        thead.innerHTML =
          "<tr>" +
            "<th>App &amp; Publisher</th>" +
            "<th>Store Age Rating</th>" +
            "<th>" + kindMeta.col3 + "</th>" +
            "<th>" + kindMeta.col4 + "</th>" +
            "<th>" + kindMeta.col5 + "</th>" +
          "</tr>";
      }
      tbody.innerHTML = apps.map(function (app) {
        var ratingClass = app.age_pill_tone === "4plus" ? "kl-age-4plus" : "kl-age-12plus";
        var iconHtml = app.icon
          ? '<img class="kl-app-icon" src="' + esc(app.icon) + '" alt="" width="34" height="34" />'
          : '<span class="kl-app-icon kl-app-icon-fallback" aria-hidden="true">' + esc((app.title || "?").charAt(0).toUpperCase()) + "</span>";
        var adsHtml = (app.verified_high_risk_ads || []).slice(0, 3).map(function (ad) {
          return '<li><span class="kl-parent-only">' + esc(plainParentAd(ad)) + '</span><span class="kl-parent-hide">' + esc(ad) + "</span></li>";
        }).join("");
        return (
          "<tr>" +
            '<td><div class="kl-app-chip">' +
              iconHtml +
              '<div class="kl-app-chip-text">' +
                '<span class="kl-app-chip-name">' + esc(app.title) + "</span>" +
                '<span class="kl-app-chip-pub">' + esc(app.publisher) + '<span class="kl-parent-hide"> · <code>' + esc(app.bundle_id) + "</code></span></span>" +
              "</div>" +
            "</div></td>" +
            '<td><span class="kl-age-pill ' + ratingClass + '">' + esc(app.age_rating_display || app.apple_age_rating || "") + "</span></td>" +
            '<td><span class="kl-num">' + esc(app.sdk_display || "—") + "</span></td>" +
            '<td style="font-size:0.81rem;color:var(--ink-muted);">' + esc(app.wire_posture || "—") + "</td>" +
            '<td><ul style="margin:0;padding-left:1.05rem;font-size:0.82rem;color:var(--ink-muted);display:grid;gap:0.22rem;">' + adsHtml + "</ul></td>" +
          "</tr>"
        );
      }).join("");
      return;
    }

    if (heading) heading.textContent = "Audited Games & Verified App Store Age Ratings";
    if (intro) {
      intro.innerHTML =
        "Ratings verified live against Apple’s App Store and Google Play catalogs, distinguishing <strong>4+ / Everyone</strong> children’s titles from <strong>12+</strong> under-13 puzzle games.";
    }
    if (thead) {
      thead.innerHTML =
        "<tr>" +
          "<th>App &amp; Publisher</th>" +
          "<th>Store Age Rating</th>" +
          "<th>AppLovin SDK</th>" +
          "<th>Fills: Omitted / ATT Denied / <code>aru=true</code></th>" +
          "<th>Verified 17+ &amp; High-Risk Ads Caught</th>" +
        "</tr>";
    }
    tbody.innerHTML = apps.map(function (app) {
      var isChildBand = app.apple_age_rating === "4+" || app.apple_age_rating === "Everyone";
      var ratingClass = isChildBand ? "kl-age-4plus" : "kl-age-12plus";
      var storePrefix = app.platform === "android" ? "Play " : "Apple ";
      var iconHtml = app.icon
        ? '<img class="kl-app-icon" src="' + esc(app.icon) + '" alt="" width="34" height="34" />'
        : '<span class="kl-app-icon kl-app-icon-fallback" aria-hidden="true">' + esc((app.title || "?").charAt(0).toUpperCase()) + "</span>";
      var adsHtml = (app.verified_high_risk_ads || []).slice(0, 3).map(function (ad) {
        return '<li><span class="kl-parent-only">' + esc(plainParentAd(ad)) + '</span><span class="kl-parent-hide">' + esc(ad) + "</span></li>";
      }).join("");
      var orphanNote = app.orphaned_set_aru_selector
        ? '<div style="font-size:0.74rem;color:var(--ink-subtle);margin-top:0.2rem;">Contains orphaned dead-no-op <code>setIsAgeRestrictedUser:</code> selector</div>'
        : "";
      return (
        "<tr>" +
          '<td><div class="kl-app-chip">' +
            iconHtml +
            '<div class="kl-app-chip-text">' +
              '<span class="kl-app-chip-name">' + esc(app.title) + "</span>" +
              '<span class="kl-app-chip-pub">' + esc(app.publisher) + '<span class="kl-parent-hide"> · <code>' + esc(app.bundle_id) + "</code></span></span>" +
            "</div>" +
          "</div></td>" +
          '<td><span class="kl-age-pill ' + ratingClass + '">' + storePrefix + esc(app.apple_age_rating) + "</span>" +
            '<div style="font-size:0.74rem;color:var(--ink-subtle);margin-top:0.2rem;"><span class="kl-parent-only">' + esc(plainParentAd(String(app.coppa_scope || "").replace(/Under-13 COPPA-reachable \(Apple App Store 12\+\)/gi, "Kids under 13 can still download (Apple 12+)").replace(/COPPA-covered child-directed/gi, "Made for kids under 13"))) + '</span><span class="kl-parent-hide">' + esc(app.coppa_scope) + "</span></div></td>" +
          '<td><span class="kl-parent-only" style="font-size:0.8rem;color:var(--accent-red);font-weight:650;">Safety switch removed</span><span class="kl-parent-hide"><span class="kl-num">v' + esc(app.applovin_sdk_version) + "</span>" +
            '<div style="font-size:0.74rem;color:var(--accent-red);font-weight:650;">No <code>setIsAgeRestrictedUser:</code></div>' +
            '<div style="font-size:0.74rem;color:var(--ink-subtle);">' + (app.platform === "android" ? "Android Google Play" : ("ATT IDFA classifier criteria · " + esc(app.skadnetwork_items_count) + " SKAN IDs")) + "</div>" +
            orphanNote + "</span>" +
          "</td>" +
          '<td><div class="kl-num">Omitted: ' + esc(app.fills_baseline_omitted) + "</div>" +
            '<div class="kl-num">ATT denied: ' + esc(app.fills_ios_v13_att_denied) + "</div>" +
            '<div class="kl-num" style="color:var(--accent-green);">aru=true: ' + esc(app.fills_aru_true_combined) + "</div></td>" +
          '<td><ul style="margin:0;padding-left:1.05rem;font-size:0.83rem;color:var(--ink-muted);display:grid;gap:0.22rem;">' + adsHtml + "</ul></td>" +
        "</tr>"
      );
    }).join("");
  }

  function renderEvidenceGallery(story) {
    var grid = document.getElementById("story-evidence-grid");
    var heading = document.getElementById("story-evidence-heading");
    var intro = document.getElementById("story-evidence-intro");
    if (!grid) return;

    if (heading) heading.innerHTML = '<span class="kl-parent-only">Verified Ad Examples</span><span class="kl-parent-hide">Verified Ad Captures (Known Issue ' + esc(story.issue_id || "KI-001") + ')</span>';
    if (intro) {
      if (story.issue_id === "KI-002") {
        intro.innerHTML =
          "Byte-verified adult and 13+ ad captures inside Subway Surfers routed through Unity LevelPlay &amp; DSP buyers (<code>kayzen.io</code>, <code>Moloco</code>, <code>Liftoff</code>, <code>Google</code>).";
      } else if (story.issue_id === "KI-003") {
        intro.innerHTML =
          "Byte-verified in-app captures delivered via Google AdMob inside kids’ games whose child-safety flag was left OFF on Google AdMob (plus Subway Surfers child mode).";
      } else if (story.issue_id === "KI-004") {
        intro.innerHTML =
          "Byte-verified adult ad captures purchased by Moloco, Liftoff, Verve, Google AdMob-on-MAX, and Mintegral inside audited kids’ games.";
      } else if (story.issue_id === "KI-005") {
        intro.innerHTML =
          "Byte-verified sweepstakes sportsbook, social-casino, crypto, and hemp-THC ad captures slipping past kids’ app category blocks.";
      } else if (story.issue_id === "KI-006") {
        intro.innerHTML =
          "Representative in-app mobile captures from audited kids’ games (strictly separated from Deep Frontier companion-web telemetry).";
      } else {
        intro.innerHTML =
          '<span class="kl-parent-only">Verified ads returned by AppLovin’s ad system to our CU Boulder lab replays of these kids’ games (reproduced in our lab, not captured on a child’s screen).</span>' +
          '<span class="kl-parent-hide">Byte-verified ad captures linked to AppLovin Exchange and DSP buyers (<code>aarki.com</code>, <code>smadex.com</code>, <code>moloco.com</code>, <code>jampp.com</code>).</span>';
      }
    }

    var cards = story.evidence_cards || [];
    if (!cards.length) {
      grid.innerHTML = '<p style="color:var(--ink-muted);">No byte-verified creatives linked yet.</p>';
      return;
    }
    var initialLimit = activeViewMode === "parent" ? 8 : 12;
    var shownLimit = Math.min(cards.length, initialLimit);
    function renderEvSlice(lim) {
      var slice = cards.slice(0, lim);
      var _artEl = document.querySelector(".kl-story-article") || document.querySelector("main article");
      var isParentMode = _artEl ? _artEl.classList.contains("kl-story-parent-mode") : (typeof currentViewMode !== "undefined" ? currentViewMode === "parent" : true);
      var displaySlice = slice;
      if (isParentMode && lim <= 12 && cards.length > lim) {
        var picked = [], seenPair = {}, seenApp = {}, brandCnt = {};
        for (var pi = 0; pi < cards.length && picked.length < lim; pi++) {
          var pc = cards[pi];
          var pa = ((pc.apps && pc.apps[0] && pc.apps[0].app_title) || "").toLowerCase();
          var pb = String(pc.brand || "").toLowerCase();
          var pk = pa + "::" + pb;
          if (!seenApp[pa] && !seenPair[pk] && (brandCnt[pb] || 0) < 1) {
            picked.push(pc); seenApp[pa] = 1; seenPair[pk] = 1; brandCnt[pb] = (brandCnt[pb] || 0) + 1;
          }
        }
        for (var pj = 0; pj < cards.length && picked.length < lim; pj++) {
          var qc = cards[pj];
          var qa = ((qc.apps && qc.apps[0] && qc.apps[0].app_title) || "").toLowerCase();
          var qb = String(qc.brand || "").toLowerCase();
          var qk = qa + "::" + qb;
          if (!seenPair[qk] && (brandCnt[qb] || 0) < 2) {
            picked.push(qc); seenPair[qk] = 1; brandCnt[qb] = (brandCnt[qb] || 0) + 1;
          }
        }
        for (var pk2 = 0; pk2 < cards.length && picked.length < lim; pk2++) {
          if (picked.indexOf(cards[pk2]) === -1) picked.push(cards[pk2]);
        }
        displaySlice = picked;
      }
      var html = displaySlice.map(function (c) {
      var cpm = c.observed_cpm_usd != null ? ("$" + Number(c.observed_cpm_usd).toFixed(2) + " CPM") : "";
      var appNames = (c.apps || []).map(function (a) { return a.app_title; }).join(", ");
      var isInGameEv = c.capture_channel === "virtualized_in_game" || String(c.provenance_label || "").toLowerCase().indexOf("in-game") >= 0;
      var evChannelLbl = isInGameEv ? "Seen in game" : "Reproduced in lab";
      var plainDesc = isInGameEv
        ? ("Verified " + String(c.category_label || "age-restricted").toLowerCase() + " ad for " + (c.brand || "this advertiser") + " captured live inside " + (appNames || "a kids’ game") + " because the child-safety switch was off or ignored.")
        : ("Verified " + String(c.category_label || "age-restricted").toLowerCase() + " ad for " + (c.brand || "this advertiser") + " returned in our lab replay of " + (appNames || "a kids’ game") + "’s ad request because the child-safety switch was missing or ignored.");
      return (
        '<article class="kl-ev-card">' +
          '<div class="kl-ev-thumb-wrap">' +
            '<img src="' + esc(c.image_path) + '" alt="' + esc(c.brand + " ad for " + appNames) + '" />' +
          "</div>" +
          '<div class="kl-ev-body">' +
            '<div class="kl-ev-badges">' +
              '<span class="kl-badge kl-badge-prog">' + esc(c.category_label) + "</span>" +
              '<span class="kl-badge kl-badge-cat">' + esc(evChannelLbl) + "</span>" +
              (!isParentMode && c.buyer_dsp ? '<span class="kl-badge kl-badge-cat">DSP: ' + esc(String(c.buyer_dsp).replace(/google_admob_gma/gi, "Google AdMob")) + "</span>" : "") +
              (!isParentMode && cpm ? '<span class="kl-badge kl-badge-cat">' + esc(cpm) + "</span>" : "") +
            "</div>" +
            '<h3 class="kl-ev-title">' + esc(c.brand) + " inside " + esc(appNames) + "</h3>" +
            '<p class="kl-ev-meta">' + esc(isParentMode ? plainDesc : String(c.verified_summary || "").replace(/google_admob_gma/gi, "Google AdMob")) + "</p>" +
            '<div class="kl-ev-links">' +
              (!isParentMode ? '<a href="' + esc(c.network_trace_link) + '">Trace in COPPA Graph →</a>' : "") +
              '<a href="' + esc(c.findings_link) + '">' + (isParentMode ? "View Ad Details →" : "View Finding Card") + "</a>" +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }).join("");
      grid.innerHTML = html;
      var oldWrap = document.getElementById("story-ev-more-wrap");
      if (oldWrap) oldWrap.remove();
      if (cards.length > lim) {
        var wrap = document.createElement("div");
        wrap.id = "story-ev-more-wrap";
        wrap.className = "kl-story-ev-more-wrap";
        var btn = document.createElement("button");
        btn.type = "button";
        btn.id = "story-ev-more-btn";
        btn.className = "kl-btn-ghost";
        var rem = cards.length - lim;
        btn.textContent = "Show " + Math.min(24, rem) + " more verified ads (" + rem + " remaining of " + cards.length + ")";
        btn.addEventListener("click", function () {
          shownLimit = Math.min(cards.length, shownLimit + 24);
          renderEvSlice(shownLimit);
        });
        wrap.appendChild(btn);
        grid.parentNode.insertBefore(wrap, grid.nextSibling);
      }
    }
    renderEvSlice(shownLimit);
  }

  function hydrateParentActionToolkit(story) {
    var tk = story.parent_action_toolkit || {};
    var eyebrow = document.getElementById("toolkit-eyebrow");
    var intro = document.getElementById("toolkit-intro");
    if (eyebrow) eyebrow.textContent = "Parent Action Toolkit · Story #" + (story.story_number || 1);
    if (intro && tk.intro) intro.textContent = tk.intro;

    var dpo = tk.primary_vendor_dpo || tk.applovin_dpo || {};
    var dpoHead = document.getElementById("toolkit-dpo-heading");
    var dpoMeta = document.getElementById("toolkit-dpo-meta");
    var dpoPortal = document.getElementById("toolkit-dpo-portal");
    var dpoTa = document.getElementById("toolkit-dpo-text");
    var dpoCopy = document.getElementById("btn-copy-dpo");
    var dpoMail = document.getElementById("btn-mailto-dpo");
    if (dpoHead && dpo.title) dpoHead.textContent = dpo.title;
    if (dpoMeta) {
      if (dpo.email) {
        dpoMeta.innerHTML =
          'Send directly to <strong><a href="mailto:' + esc(dpo.email) + '" style="color:var(--ink);">' + esc(dpo.email) + "</a></strong>" +
          (dpo.mailing_address ? (" (" + esc(dpo.mailing_address) + ")") : "") +
          (dpo.privacy_portal_url
            ? (' or submit via the <a href="' + esc(dpo.privacy_portal_url) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent-blue);font-weight:700;">' + esc(dpo.portal_label || "Privacy Portal ↗") + "</a>.")
            : ".");
      } else if (dpo.privacy_portal_url) {
        dpoMeta.innerHTML =
          'Submit directly via the <a href="' + esc(dpo.privacy_portal_url) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent-blue);font-weight:700;">' + esc(dpo.portal_label || "Privacy Portal ↗") + "</a>" +
          (dpo.secondary_portal_url
            ? (' or <a href="' + esc(dpo.secondary_portal_url) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent-blue);font-weight:700;">' + esc(dpo.secondary_portal_label || "Families Policy Desk ↗") + "</a>")
            : "") +
          (dpo.mailing_address ? (" (" + esc(dpo.mailing_address) + ").") : ".");
      }
    }
    if (dpoPortal && dpo.privacy_portal_url) {
      dpoPortal.href = dpo.privacy_portal_url;
      dpoPortal.textContent = dpo.portal_label || "Privacy Portal ↗";
    }
    if (dpoTa && dpo.body) dpoTa.value = "Subject: " + dpo.subject + "\n\n" + dpo.body;
    if (dpoMail) {
      if (dpo.email) {
        dpoMail.style.display = "";
        dpoMail.href =
          "mailto:" + encodeURIComponent(dpo.email) +
          "?subject=" + encodeURIComponent(dpo.subject || "") +
          "&body=" + encodeURIComponent(dpo.body || "");
      } else if (dpo.secondary_portal_url) {
        dpoMail.style.display = "";
        dpoMail.href = dpo.secondary_portal_url;
        dpoMail.target = "_blank";
        dpoMail.rel = "noopener noreferrer";
        dpoMail.textContent = dpo.secondary_portal_label || "Play Families Desk ↗";
      } else {
        dpoMail.style.display = "none";
      }
      if (dpo.email) {
        dpoMail.removeAttribute("target");
        dpoMail.removeAttribute("rel");
        dpoMail.textContent = "Open in Email →";
      }
    }
    if (dpoCopy && dpoTa) {
      dpoCopy.onclick = function () {
        copyWithFeedback(dpoTa.value, dpoCopy, "Copy Letter", (dpo.recipient_name || "Vendor") + " letter copied to clipboard");
      };
    }

    var dev = tk.developer_template || {};
    var devHead = document.getElementById("toolkit-dev-heading");
    var devDesc = document.getElementById("toolkit-dev-desc");
    var devLbl = document.getElementById("toolkit-dev-label");
    var devSelect = document.getElementById("toolkit-dev-select");
    var devTa = document.getElementById("toolkit-dev-text");
    var devCopy = document.getElementById("btn-copy-dev");
    var devMail = document.getElementById("btn-mailto-dev");
    var devApps = dev.apps || [];

    if (devHead && dev.title) devHead.textContent = dev.title;
    if (devDesc && dev.description) devDesc.textContent = dev.description;
    if (devLbl) devLbl.textContent = (story.story_number === 2 || story.story_number >= 4) ? "Select Recipient" : "Select Audited Game";

    function updateDevTemplate() {
      if (!devSelect || !devTa || !devApps.length) return;
      var chosen = devApps[Number(devSelect.value) || 0] || devApps[0];
      var subject = chosen.custom_subject
        ? chosen.custom_subject
        : String(dev.subject_template || "").replace(/\{APP_TITLE\}/g, chosen.title);
      var body = chosen.custom_body
        ? chosen.custom_body
        : String(dev.body_template || "")
            .replace(/\{PUBLISHER\}/g, chosen.publisher)
            .replace(/\{APP_TITLE\}/g, chosen.title)
            .replace(/\{APPLE_AGE_RATING\}/g, chosen.apple_age_rating)
            .replace(/\{SDK_VERSION\}/g, "v" + chosen.sdk_version)
            .replace(/\{SAMPLE_AD\}/g, chosen.sample_ad);
      devTa.value = "To: " + chosen.support_hint + "\nSubject: " + subject + "\n\n" + body;
      if (devMail) {
        var toAddr = chosen.mailto_to ? encodeURIComponent(chosen.mailto_to) : "";
        devMail.href = "mailto:" + toAddr + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      }
    }

    if (devSelect && devApps.length) {
      devSelect.innerHTML = devApps.map(function (a, idx) {
        return '<option value="' + idx + '">' + esc(a.title) + " (" + esc(a.publisher) + " · " + esc(a.apple_age_rating) + ")</option>";
      }).join("");
      devSelect.onchange = updateDevTemplate;
      updateDevTemplate();
    }
    if (devCopy && devTa) {
      devCopy.onclick = function () {
        copyWithFeedback(devTa.value, devCopy, "Copy Message", "Message copied to clipboard");
      };
    }

    var regs = tk.regulators || {};
    var regHead = document.getElementById("toolkit-reg-heading");
    var regDesc = document.getElementById("toolkit-reg-desc");
    var regLinks = document.getElementById("toolkit-reg-links");
    var regTa = document.getElementById("toolkit-reg-text");
    var regCopy = document.getElementById("btn-copy-reg");
    if (regHead && regs.title) regHead.textContent = regs.title;
    if (regDesc && regs.description) regDesc.textContent = regs.description;
    if (regLinks) {
      var list = [];
      if (regs.ftc) list.push(regs.ftc);
      if (regs.colorado_ag) list.push(regs.colorado_ag);
      if (regs.privo) list.push(regs.privo);
      if (list.length) {
        regLinks.innerHTML = list.map(function (item) {
          return (
            '<a class="kl-reg-link-box" href="' + esc(item.url) + '" target="_blank" rel="noopener noreferrer">' +
              "<div><strong>" + esc(item.name) + "</strong><span>" + esc(item.scope) + "</span></div>" +
              '<span aria-hidden="true" style="font-weight:800;">↗</span>' +
            "</a>"
          );
        }).join("");
      }
    }
    if (regTa && regs.copy_summary_text) regTa.value = regs.copy_summary_text;
    if (regCopy && regTa) {
      regCopy.onclick = function () {
        copyWithFeedback(regTa.value, regCopy, "Copy Regulator Summary", "Regulator summary copied to clipboard");
      };
    }
  }

  function renderResearcherAddendum(story) {
    var host = document.getElementById("addendum-content");
    if (!host) return;
    var add = story.researcher_addendum || {};
    var isUnity = add.kind === "unity_levelplay";
    var isAdMob = add.kind === "google_admob" || add.kind === "buyer_dsps" || add.kind === "loophole_categories" || add.kind === "frontier_lakehouse";

    var armsRows = (add.arms_table || []).map(function (r) {
      if (isUnity || isAdMob) {
        var pct = r.requests ? ((Number(r.fills) / Number(r.requests)) * 100).toFixed(1) + "%" : "—";
        return (
          "<tr>" +
            "<td><strong>" + esc(r.label) + "</strong><div style=\"font-size:0.74rem;color:var(--ink-subtle);\"><code>" + esc(r.arm) + "</code></div></td>" +
            '<td class="kl-num">' + esc(r.fills) + " / " + esc(r.requests) + " (" + pct + ")</td>" +
            "<td>" + esc(r.verdict || "") + "</td>" +
          "</tr>"
        );
      }
      var cpm = r.mean_cpm_usd != null ? ("$" + Number(r.mean_cpm_usd).toFixed(3)) : "—";
      return (
        "<tr>" +
          "<td><strong>" + esc(r.label) + "</strong><div style=\"font-size:0.74rem;color:var(--ink-subtle);\"><code>" + esc(r.arm) + "</code></div></td>" +
          '<td class="kl-num">' + esc(r.fills) + " / " + esc(r.requests) + " (" + Number(r.fill_rate_pct).toFixed(1) + "%)</td>" +
          '<td class="kl-num">' + esc(r.code_2061_blocks) + " / " + esc(r.requests) + "</td>" +
          '<td class="kl-num">' + esc(r.high_risk_harm_fills) + " / " + esc(r.ads_returned) + " (" + Number(r.high_risk_harm_pct).toFixed(1) + "%)</td>" +
          '<td class="kl-num">' + esc(cpm) + "</td>" +
        "</tr>"
      );
    }).join("");

    var fisherRows = (add.fisher_tests || []).map(function (f) {
      var pVal = typeof f.fisher_exact_p === "number"
        ? (f.fisher_exact_p < 0.001 ? f.fisher_exact_p.toExponential(2) : f.fisher_exact_p.toFixed(3))
        : String(f.fisher_exact_p);
      return (
        "<tr>" +
          "<td>" + esc(f.label) + "</td>" +
          '<td class="kl-num">' + Number(f.rate_a_pct).toFixed(1) + "% vs. " + Number(f.rate_b_pct).toFixed(1) + "%</td>" +
          '<td class="kl-num">' + (Number(f.delta_pct_pts) > 0 ? "+" : "") + Number(f.delta_pct_pts).toFixed(1) + " pp</td>" +
          '<td class="kl-num"><code>p = ' + esc(pVal) + "</code></td>" +
        "</tr>"
      );
    }).join("");

    var receiptRows = (add.sample_receipts || []).map(function (rc) {
      return (
        "<tr>" +
          '<td><code class="kl-receipt-code">' + esc(rc.receipt_file) + "</code></td>" +
          '<td><code class="kl-receipt-code">req ' + esc(rc.request_sha256_prefix) + " / res " + esc(rc.response_sha256_prefix) + "</code></td>" +
          "<td>" + esc(rc.wire_flags) + "</td>" +
          "<td>" + esc(rc.server_verdict) + "</td>" +
        "</tr>"
      );
    }).join("");

    var dataLinks = (add.data_links || []).map(function (l) {
      return '<a class="kl-btn-secondary" href="' + esc(l.href) + '">' + esc(l.label) + "</a>";
    }).join("");

    var armsHtml = isUnity
      ? ('<div><h3>Controlled Unity LevelPlay Gateway Counterfactuals (Wave 1 + Wave 2, N = 130 Probes)</h3>' +
          '<div class="kl-table-wrap"><table class="kl-table"><thead><tr>' +
            "<th>Counterfactual Arm</th><th>HTTP 200 Probes</th><th>Gateway &amp; Bidder Outcome</th>" +
          "</tr></thead><tbody>" + armsRows + "</tbody></table></div></div>")
      : isAdMob
        ? ('<div><h3>Controlled Google AdMob Counterfactual &amp; iOS Binding Sweeps (N = 364 Probes)</h3>' +
            '<div class="kl-table-wrap"><table class="kl-table"><thead><tr>' +
              "<th>Experimental Arm</th><th>Fills / Probes</th><th>Measured Server Outcome</th>" +
            "</tr></thead><tbody>" + armsRows + "</tbody></table></div></div>")
        : ('<div><h3>Cohort A Factorial Sweep (All 13 Filling iOS Bundles, N = 264 Probes)</h3>' +
            '<div class="kl-table-wrap"><table class="kl-table"><thead><tr>' +
              "<th>Factorial Arm</th><th>Fills / Probes</th><th>code 2061 Blocks</th><th>High-Risk Ads</th><th>Mean CPM</th>" +
            "</tr></thead><tbody>" + armsRows + "</tbody></table></div></div>");

    var fisherHtml = fisherRows
      ? ('<div><h3>Exact Two-Sided Fisher’s Exact Comparisons</h3>' +
          '<div class="kl-table-wrap"><table class="kl-table"><thead><tr>' +
            "<th>Hypothesis Contrast</th><th>Fill Rate A vs. B</th><th>Delta</th><th>Two-Sided Fisher p</th>" +
          "</tr></thead><tbody>" + fisherRows + "</tbody></table></div></div>")
      : "";

    host.innerHTML =
      '<div class="kl-proof-grid" style="margin-top:0;">' +
        "<p style=\"margin:0;\"><strong>Sanctioned Egress &amp; Zero-Beacon Protocol:</strong> " + esc(add.egress_note) + "</p>" +
        "<p style=\"margin:0;\"><strong>Binary &amp; Wire Verification:</strong> " + esc(add.methodology_note) + "</p>" +
      "</div>" +
      armsHtml +
      fisherHtml +
      '<div><h3>Sample Verbatim SHA-256 Receipts</h3>' +
        '<div class="kl-table-wrap"><table class="kl-table"><thead><tr>' +
          "<th>Receipt File</th><th>SHA-256 Prefixes</th><th>Experiment / Signal</th><th>Exact Server Verdict</th>" +
        "</tr></thead><tbody>" + receiptRows + "</tbody></table></div>" +
      "</div>" +
      '<div style="display:flex;flex-wrap:wrap;gap:0.65rem;">' + dataLinks + "</div>";
  }

  function renderKnownIssuesDirectory(issuesDoc) {
    var grid = document.getElementById("known-issues-grid");
    if (!grid) return;
    var issues = issuesDoc.issues || [];
    grid.innerHTML = issues.map(function (iss) {
      var isPublished = iss.status === "published_story";
      var pillClass = isPublished ? "kl-issue-pill" : "kl-issue-pill is-upcoming";
      var cardClass = iss.severity === "critical" ? "kl-issue-card is-critical" : "kl-issue-card";
      var _nMatch = String(iss.issue_id || "").match(/KI-0*(\d+)/); var storyLabel = "Read Story #" + (_nMatch ? _nMatch[1] : "1") + " ↑";
      var cta = isPublished
        ? '<a class="kl-btn-primary kl-switch-story-link" data-story-slug="' + esc(iss.story_slug) + '" href="#' + esc(iss.story_slug) + '">' + storyLabel + "</a>"
        : '<a class="kl-btn-secondary" href="alerts.html">Get Alerted When Story Publishes →</a>';
      return (
        '<article class="' + cardClass + '" id="known-issue-' + esc(iss.issue_id.toLowerCase()) + '">' +
          '<div style="display:flex;flex-wrap:wrap;gap:0.45rem;align-items:center;justify-content:space-between;">' +
            '<span class="' + pillClass + '">' + esc(iss.issue_id) + " · " + esc(iss.status_label) + "</span>" +
          "</div>" +
          "<h3>" + esc(iss.title) + "</h3>" +
          "<p>" + esc(iss.short_summary) + "</p>" +
          '<div class="kl-issue-metrics">' +
            '<span class="kl-issue-stat-chip">' + esc(iss.card_count) + " Verified Ads</span>" +
            '<span class="kl-issue-stat-chip">' + esc(iss.chain_count) + " Network Chains</span>" +
            '<span class="kl-issue-stat-chip">' + esc(iss.primary_vendor.split("(")[0].trim()) + "</span>" +
          "</div>" +
          '<div style="margin-top:auto;padding-top:0.65rem;border-top:1px solid var(--border);display:flex;flex-wrap:wrap;gap:0.55rem;align-items:center;">' +
            cta +
            '<a class="kl-btn-secondary" href="network.html">COPPA Trace</a>' +
          "</div>" +
        "</article>"
      );
    }).join("");

    grid.querySelectorAll(".kl-switch-story-link").forEach(function (link) {
      link.addEventListener("click", function (ev) {
        var slug = link.getAttribute("data-story-slug");
        if (!slug) return;
        ev.preventDefault();
        selectStoryBySlug(slug, true);
      });
    });
  }

  function renderStory(story) {
    if (!story) return;
    activeStorySlug = story.slug || "";

    var articleEl = document.querySelector("main article");
    if (articleEl && story.slug) articleEl.id = story.slug;

    var pillEl = document.getElementById("story-issue-pill");
    var titleEl = document.getElementById("story-001-title");
    var dekEl = document.getElementById("story-dek");
    var bylineEl = document.getElementById("story-byline");
    var datelineEl = document.getElementById("story-dateline");
    var openingEl = document.getElementById("story-opening-statement");
    var quoteKickerEl = document.getElementById("story-quote-kicker");
    var quoteEl = document.getElementById("story-verbatim-quote");
    var quoteCtxEl = document.getElementById("story-verbatim-context");

    if (pillEl) pillEl.innerHTML = '<span class="kl-parent-only">Story #' + esc(story.story_number || 1) + '</span><span class="kl-parent-hide">Story #' + esc(story.story_number || 1) + ' · Known Issue ' + esc(story.issue_id || "KI-001") + '</span>';
    var sNum = Number(story.story_number) || 1;
    var blkPrefix = sNum === 1 ? "story" : ("story-" + sNum);
    if (titleEl && story.headline) {
      titleEl.setAttribute("data-edit-block", sNum === 1 ? "story-001-title" : (blkPrefix + "-title"));
      titleEl.removeAttribute("data-edit-modified");
      titleEl.textContent = story.headline;
    }
    if (dekEl && story.dek) {
      dekEl.setAttribute("data-edit-block", blkPrefix + "-dek");
      dekEl.removeAttribute("data-edit-modified");
      dekEl.textContent = story.dek;
    }
    if (bylineEl && story.byline) bylineEl.textContent = story.byline;
    if (datelineEl && story.published_display) {
      datelineEl.textContent = "Published " + story.published_display + " · Independent Investigation";
    }
    if (openingEl && story.opening_release_statement) {
      openingEl.setAttribute("data-edit-block", sNum === 1 ? "story-opening-statement" : (blkPrefix + "-opening"));
      openingEl.removeAttribute("data-edit-modified");
      openingEl.textContent = story.opening_release_statement;
    }
    if (story.verbatim_server_quote) {
      if (quoteKickerEl) {
        quoteKickerEl.textContent = story.verbatim_server_quote.kicker ||
          "Verbatim Server Response · ms.applovin.com/1.0/mediate · Error Code 2061";
      }
      if (quoteEl && story.verbatim_server_quote.quote) {
        quoteEl.textContent = "“" + story.verbatim_server_quote.quote + "”";
      }
      if (quoteCtxEl && story.verbatim_server_quote.context) {
        quoteCtxEl.setAttribute("data-edit-block", blkPrefix + "-verbatim-context");
        quoteCtxEl.removeAttribute("data-edit-modified");
        quoteCtxEl.textContent = story.verbatim_server_quote.context;
      }
    }

    document.querySelectorAll("#story-overview-grid [data-ov-slug]").forEach(function (card) {
      card.classList.toggle("is-active", card.getAttribute("data-ov-slug") === story.slug);
    });
    var mobSel = document.getElementById("story-mobile-select");
    if (mobSel && cachedStoriesDoc && Array.isArray(cachedStoriesDoc.stories)) {
      if (!mobSel.options.length) {
        cachedStoriesDoc.stories.forEach(function (st) {
          var opt = document.createElement("option");
          opt.value = st.slug;
          var _shortT = ["", "AppLovin Switch", "Unity Flag Override", "AdMob Toddler Flags", "Big-3 Ad Buyers", "Gambling & Crypto", "Tracking & Dark UX"][st.story_number] || (st.tab_label || st.headline || "").slice(0, 26);
          opt.textContent = "Story #" + st.story_number + ": " + _shortT;
          mobSel.appendChild(opt);
        });
        mobSel.addEventListener("change", function () { selectStoryBySlug(mobSel.value, false); });
      }
      mobSel.value = story.slug;
    }
    document.querySelectorAll("#story-switcher .kl-story-tab[data-story-slug]").forEach(function (btn) {
      var match = btn.getAttribute("data-story-slug") === story.slug;
      btn.classList.toggle("is-active", match);
      btn.setAttribute("aria-pressed", match ? "true" : "false");
    });

    renderLeadIllustration(story);
    renderParentTakeaway(story);
    renderKeyFindings(story);
    renderNarrativeSections(story);
    renderAppLineupMosaic(story);
    renderAffectedAppsTable(story);
    renderEvidenceGallery(story);
    hydrateParentActionToolkit(story);
    renderResearcherAddendum(story);

    var shareOpts = {
      url: story.canonical_url,
      title: story.headline + " — KidAdLens (University of Colorado Boulder)",
      text: story.share_text,
      hashtags: story.share_hashtags || ["KidAdLens", "COPPA", "ChildSafety"],
      label: "Share Story #" + (story.story_number || 1) + " with parents, teachers & journalists"
    };
    mountShareBar(document.getElementById("story-share-top"), shareOpts);
    mountShareBar(document.getElementById("story-share-bottom"), shareOpts);

    try {
      window.dispatchEvent(new CustomEvent("kidadlens:hydrated", { detail: { page: "stories.html", slug: story.slug } }));
    } catch (_e) {}
  }

  function findStoryByHashOrSlug(slugOrHash) {
    if (!cachedStoriesDoc || !Array.isArray(cachedStoriesDoc.stories)) return null;
    var clean = String(slugOrHash || "").replace(/^#/, "").trim();
    if (!clean) return cachedStoriesDoc.stories[0] || null;
    for (var i = 0; i < cachedStoriesDoc.stories.length; i++) {
      var st = cachedStoriesDoc.stories[i];
      if (st.slug === clean || (st.issue_id && ("known-issue-" + st.issue_id.toLowerCase()) === clean && st.status === "published")) {
        return st;
      }
    }
    return cachedStoriesDoc.stories[0] || null;
  }

  function selectStoryBySlug(slug, scrollTop) {
    var st = findStoryByHashOrSlug(slug);
    if (!st) return;
    renderStory(st);
    try {
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", "#" + st.slug);
      }
    } catch (_e) {}
    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function wireSwitcher() {
    document.querySelectorAll("#story-switcher .kl-story-tab[data-story-slug]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectStoryBySlug(btn.getAttribute("data-story-slug"), false);
      });
    });
    window.addEventListener("hashchange", function () {
      var hash = (window.location.hash || "").replace(/^#/, "");
      if (hash && hash.indexOf("story-") === 0 && hash !== activeStorySlug) {
        selectStoryBySlug(hash, true);
      }
    });
  }

  var activeViewMode = "parent";

  function applyViewMode(mode) {
    activeViewMode = mode === "full" ? "full" : "parent";
    var art = document.querySelector("main article");
    if (art) {
      art.classList.toggle("kl-story-parent-mode", activeViewMode === "parent");
    }
    document.querySelectorAll("[data-story-mode]").forEach(function (btn) {
      var m = btn.getAttribute("data-story-mode");
      if (btn.classList.contains("kl-story-mode-btn")) {
        var on = m === activeViewMode;
        btn.classList.toggle("is-active", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      }
    });
  }

  function renderStoryOverviewGrid(storiesDoc) {
    var grid = document.getElementById("story-overview-grid");
    if (!grid || !storiesDoc || !Array.isArray(storiesDoc.stories)) return;
    grid.innerHTML = storiesDoc.stories.map(function (st) {
      var isAct = st.slug === activeStorySlug;
      var appsCount = Array.isArray(st.affected_apps) ? st.affected_apps.length : 0;
      return (
        '<button type="button" class="kl-story-ov-card' + (isAct ? ' is-active' : '') + '" data-ov-slug="' + esc(st.slug) + '">' +
          '<span class="kl-story-ov-kicker">Story #' + esc(st.story_number) + ' · ' + esc(st.issue_id || '') + (appsCount ? (' · ' + appsCount + ' apps') : '') + '</span>' +
          '<span class="kl-story-ov-title">' + esc(st.headline || '') + '</span>' +
          '<span class="kl-story-ov-dek">' + esc(st.dek || '') + '</span>' +
        '</button>'
      );
    }).join("");
    grid.querySelectorAll("[data-ov-slug]").forEach(function (card) {
      card.addEventListener("click", function () {
        var slug = card.getAttribute("data-ov-slug");
        selectStoryBySlug(slug, false);
        var art = document.querySelector("main article");
        if (art) art.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  function wireViewModeToggle() {
    document.querySelectorAll("[data-story-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyViewMode(btn.getAttribute("data-story-mode"));
        if (cachedStoriesDoc && activeStorySlug) {
          var curSt = (cachedStoriesDoc.stories || []).find(function (s) { return s.slug === activeStorySlug; });
          if (curSt) renderEvidenceGallery(curSt);
        }
      });
    });
    document.querySelectorAll('a[href="#researcher-addendum"]').forEach(function (lnk) {
      lnk.addEventListener("click", function () { applyViewMode("full"); });
    });
    try {
      var qs = new URLSearchParams(window.location.search);
      var h = (window.location.hash || "").toLowerCase();
      if (qs.get("view") === "full" || qs.get("view") === "proof" || h === "#researcher-addendum") {
        applyViewMode("full");
      } else {
        applyViewMode("parent");
      }
    } catch (_e) {
      applyViewMode("parent");
    }
  }

  function hydratePage(storiesDoc, issuesDoc) {
    cachedStoriesDoc = storiesDoc;
    cachedIssuesDoc = issuesDoc;
    renderKnownIssuesDirectory(issuesDoc);
    wireSwitcher();
    renderStoryOverviewGrid(storiesDoc);
    wireViewModeToggle();
    var initial = findStoryByHashOrSlug(window.location.hash);
    renderStory(initial || (storiesDoc.stories || [])[0]);
  }

  function init() {
    Promise.all([
      fetch("data/stories.json", { cache: "no-store" }).then(function (r) {
        if (!r.ok) throw new Error("Failed to load stories.json (" + r.status + ")");
        return r.json();
      }),
      fetch("data/known_issues.json", { cache: "no-store" }).then(function (r) {
        if (!r.ok) throw new Error("Failed to load known_issues.json (" + r.status + ")");
        return r.json();
      })
    ]).then(function (results) {
      hydratePage(results[0], results[1]);
    }).catch(function (err) {
      var host = document.getElementById("story-narrative-sections");
      if (host) {
        host.innerHTML = '<div class="kl-inline-msg is-error">Unable to load investigation data: ' + esc(err.message || err) + "</div>";
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
