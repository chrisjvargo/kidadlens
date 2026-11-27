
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

  function renderNarrativeSections(story) {
    var host = document.getElementById("story-narrative-sections");
    if (!host) return;
    var sections = story.sections || [];
    host.innerHTML = sections.map(function (sec, idx) {
      var sid = sec.id || ("story-sec-" + (idx + 1));
      var paras = (sec.paragraphs || []).map(function (p) {
        return "<p>" + esc(p) + "</p>";
      }).join("");
      return (
        "</section>"
      );
    }).join("");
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
          return "<li>" + esc(ad) + "</li>";
        }).join("");
        return (
          "<tr>" +
            '<td><div class="kl-app-chip">' +
              iconHtml +
              '<div class="kl-app-chip-text">' +
                '<span class="kl-app-chip-name">' + esc(app.title) + "</span>" +
                '<span class="kl-app-chip-pub">' + esc(app.publisher) + " · <code>" + esc(app.bundle_id) + "</code></span>" +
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
          return "<li>" + esc(ad) + "</li>";
        }).join("");
        return (
          "<tr>" +
            '<td><div class="kl-app-chip">' +
              iconHtml +
              '<div class="kl-app-chip-text">' +
                '<span class="kl-app-chip-name">' + esc(app.title) + "</span>" +
                '<span class="kl-app-chip-pub">' + esc(app.publisher) + " · <code>" + esc(app.bundle_id) + "</code></span>" +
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
        return "<li>" + esc(ad) + "</li>";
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
              '<span class="kl-app-chip-pub">' + esc(app.publisher) + " · <code>" + esc(app.bundle_id) + "</code></span>" +
            "</div>" +
          "</div></td>" +
          '<td><span class="kl-age-pill ' + ratingClass + '">' + storePrefix + esc(app.apple_age_rating) + "</span>" +
            '<div style="font-size:0.74rem;color:var(--ink-subtle);margin-top:0.2rem;">' + esc(app.coppa_scope) + "</div></td>" +
          '<td><span class="kl-num">v' + esc(app.applovin_sdk_version) + "</span>" +
            '<div style="font-size:0.74rem;color:var(--accent-red);font-weight:650;">No <code>setIsAgeRestrictedUser:</code></div>' +
            '<div style="font-size:0.74rem;color:var(--ink-subtle);">' + (app.platform === "android" ? "Android Google Play" : ("ATT IDFA classifier criteria · " + esc(app.skadnetwork_items_count) + " SKAN IDs")) + "</div>" +
            orphanNote +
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

    if (heading) heading.textContent = "Verified Ad Captures (Known Issue " + (story.issue_id || "KI-001") + ")";
    if (intro) {
      if (story.issue_id === "KI-002") {
        intro.innerHTML =
          "Byte-verified adult and 13+ ad captures inside Subway Surfers routed through Unity LevelPlay &amp; DSP buyers (<code>kayzen.io</code>, <code>Moloco</code>, <code>Liftoff</code>, <code>Google</code>).";
      } else if (story.issue_id === "KI-003") {
        intro.innerHTML =
          "Byte-verified in-app captures delivered via Google AdMob inside Piano Kids (flag set OFF) and Subway Surfers child mode (child flags set ON).";
      } else {
        intro.innerHTML =
          "Byte-verified ad captures linked to AppLovin Exchange and DSP buyers (<code>aarki.com</code>, <code>smadex.com</code>, <code>moloco.com</code>, <code>jampp.com</code>).";
      }
    }

    var cards = story.evidence_cards || [];
    if (!cards.length) {
      grid.innerHTML = '<p style="color:var(--ink-muted);">No byte-verified creatives linked yet.</p>';
      return;
    }
    grid.innerHTML = cards.map(function (c) {
      var cpm = c.observed_cpm_usd != null ? ("$" + Number(c.observed_cpm_usd).toFixed(2) + " CPM") : "";
      var appNames = (c.apps || []).map(function (a) { return a.app_title; }).join(", ");
      return (
        '<article class="kl-ev-card">' +
          '<div class="kl-ev-thumb-wrap">' +
            '<img src="' + esc(c.image_path) + '" alt="' + esc(c.brand + " ad captured in " + appNames) + '" />' +
          "</div>" +
          '<div class="kl-ev-body">' +
            '<div class="kl-ev-badges">' +
              '<span class="kl-badge kl-badge-prog">' + esc(c.category_label) + "</span>" +
              (c.buyer_dsp ? '<span class="kl-badge kl-badge-cat">DSP: ' + esc(c.buyer_dsp) + "</span>" : "") +
              (cpm ? '<span class="kl-badge kl-badge-cat">' + esc(cpm) + "</span>" : "") +
            "</div>" +
            '<h3 class="kl-ev-title">' + esc(c.brand) + " inside " + esc(appNames) + "</h3>" +
            '<p class="kl-ev-meta">' + esc(c.verified_summary) + "</p>" +
            '<div class="kl-ev-links">' +
              '<a href="' + esc(c.network_trace_link) + '">Trace in COPPA Graph →</a>' +
              '<a href="' + esc(c.findings_link) + '">View Finding Card</a>' +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }).join("");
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
    if (devLbl) devLbl.textContent = story.story_number === 2 ? "Select Recipient" : "Select Audited Game";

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
    var isAdMob = add.kind === "google_admob";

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
      var storyLabel = iss.issue_id === "KI-003" ? "Read Story #3 ↑" : (iss.issue_id === "KI-002" ? "Read Story #2 ↑" : "Read Story #1 ↑");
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

    if (pillEl) pillEl.textContent = "Story #" + (story.story_number || 1) + " · Known Issue " + (story.issue_id || "KI-001");
    var sNum = Number(story.story_number) || 1;
    var blkPrefix = sNum === 1 ? "story" : ("story-" + sNum);
    if (titleEl && story.headline) {
      titleEl.textContent = story.headline;
    }
    if (dekEl && story.dek) {
      dekEl.textContent = story.dek;
    }
    if (bylineEl && story.byline) bylineEl.textContent = story.byline;
    if (datelineEl && story.published_display) {
      datelineEl.textContent = "Published " + story.published_display + " · Independent Investigation";
    }
    if (openingEl && story.opening_release_statement) {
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
        quoteCtxEl.textContent = story.verbatim_server_quote.context;
      }
    }

    document.querySelectorAll("#story-switcher .kl-story-tab[data-story-slug]").forEach(function (btn) {
      var match = btn.getAttribute("data-story-slug") === story.slug;
      btn.classList.toggle("is-active", match);
      btn.setAttribute("aria-pressed", match ? "true" : "false");
    });

    renderKeyFindings(story);
    renderNarrativeSections(story);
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

  function hydratePage(storiesDoc, issuesDoc) {
    cachedStoriesDoc = storiesDoc;
    cachedIssuesDoc = issuesDoc;
    renderKnownIssuesDirectory(issuesDoc);
    wireSwitcher();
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
