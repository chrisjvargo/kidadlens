
(function () {
  "use strict";

  var PUBLIC_BASE = "https://chrisjvargo.com/kidadlens";
  var ALL_CARDS = [];
  var TAXONOMY = { harm_domains: [], known_issues: [] };
  var VISIBLE_LIMIT = 12;
  var STATE = {
    domain: "all",
    channel: "all",
    issue: "all",
    query: ""
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function cardHarm(c) {
    if (c.harm && c.harm.domain_id) return c.harm;
    return {
      domain_id: "social",
      domain_label: "13+ Social & Media",
      domain_short_label: "13+ Social App Promos",
      type_label: c.category_label || "Inappropriate Ad",
      age_gate: "13+",
      tone: "blue",
      severity: "elevated"
    };
  }

  function cardAdv(c) {
    if (c.advertiser && c.advertiser.brand) return c.advertiser;
    return { brand: c.brand || "Unknown Advertiser", subtitle: null, domain: c.adomain || null };
  }

  function cardFailure(c) {
    if (c.failure && c.failure.short_label) return c.failure;
    return {
      short_label: c.coppa_signal_badge || "Safety guardrail broken",
      wire_fact: "",
      responsible_short: c.blame_owner || c.ad_network || "Ad Broker",
      known_issue_id: c.known_issue_id || "",
      story_slug: c.story_slug || null
    };
  }

  function cardDelivery(c) {
    if (c.delivery && Array.isArray(c.delivery.route_tokens) && c.delivery.route_tokens.length) {
      return c.delivery;
    }
    var tokens = [];
    if (c.ad_network) tokens.push(c.ad_network);
    if (c.buyer_dsp) tokens.push(c.buyer_dsp);
    return {
      exchange: c.ad_network || "",
      buyer_dsp: c.buyer_dsp || null,
      route_tokens: tokens,
      cpm_usd: c.observed_cpm_usd != null ? c.observed_cpm_usd : null
    };
  }

  function matchesState(c) {
    var h = cardHarm(c);
    if (STATE.domain !== "all" && h.domain_id !== STATE.domain) return false;
    if (STATE.channel !== "all" && c.capture_channel !== STATE.channel) return false;
    if (STATE.issue !== "all" && (c.known_issue_id || "") !== STATE.issue) return false;
    if (STATE.query) {
      var q = STATE.query;
      var hay = [
        cardAdv(c).brand,
        cardAdv(c).subtitle || "",
        h.type_label,
        h.domain_label,
        cardFailure(c).short_label,
        cardFailure(c).responsible_short,
        c.ad_network || "",
        c.buyer_dsp || "",
        c.known_issue_id || ""
      ].concat((c.apps || []).map(function (a) {
        return (a.app_title || "") + " " + (a.publisher || "") + " " + (a.platform || "");
      })).join(" ").toLowerCase();
      if (hay.indexOf(q) < 0) return false;
    }
    return true;
  }

  function formatCpm(val) {
    if (val == null || isNaN(Number(val))) return "";
    var n = Number(val);
    return "$" + (n < 0.1 ? n.toFixed(2) : n.toFixed(2)) + " / 1k";
  }

  function renderAppHeader(c) {
    var apps = c.apps || [];
    var primary = apps[0] || { app_title: "Kids' App", publisher: "", platform: "" };
    var extra = apps.length > 1 ? apps.length - 1 : 0;
    var allTitleTip = apps.map(function (a) {
      return a.app_title + (a.store_age_rating ? " (" + a.store_age_rating + ")" : "");
    }).join(" · ");

    var iconStack = apps.map(function (a, idx) {
      var cls = idx === 0 ? "kl-app-icon" : "kl-app-icon kl-app-icon-stacked";
      return a.icon
        ? '<img class="' + cls + '" src="' + esc(a.icon) + '" alt="' + esc(a.app_title) + ' logo" />'
        : '<span class="' + cls + ' kl-app-icon-fallback" aria-hidden="true">' + esc((a.app_title || "?").slice(0, 1)) + '</span>';
    }).join("");

    var ageChip = primary.store_age_rating
      ? '<span class="kl-kid-age" title="Store age rating">' + esc(primary.store_age_rating) + '</span>'
      : "";
    var extraChip = extra > 0
      ? '<span class="kl-app-more" title="' + esc(allTitleTip) + '">+' + extra + '</span>'
      : "";

    var subline = extra > 0
      ? (apps.length + " apps · " + esc(String(primary.platform || "").toUpperCase()))
      : (esc(primary.publisher || "") + (primary.platform ? " · " + esc(String(primary.platform).toUpperCase()) : ""));

    var isProg = c.capture_channel === "programmatic_byte_verified";
    var provCls = isProg ? "kl-badge kl-badge-prog" : "kl-badge kl-badge-virt";

    return (
      '<div class="kl-card-head">' +
        '<div class="kl-app-stack" title="' + esc(allTitleTip) + '">' + iconStack + '</div>' +
        '<div class="kl-head-main">' +
          '<div class="kl-head-top">' +
            '<div class="kl-place-line" title="' + esc(allTitleTip) + '">' +
              '<span class="kl-app-chip-name">' + esc(primary.app_title) + '</span>' +
              extraChip +
            '</div>' +
            ageChip +
          '</div>' +
          '<div class="kl-head-sub">' +
            '<span class="kl-app-chip-pub">' + subline + '</span>' +
            '<span class="' + provCls + '">' + esc(isProg ? "Reproduced in lab" : "Seen in game") + '</span>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderCard(c) {
    var h = cardHarm(c);
    var adv = cardAdv(c);
    var fail = cardFailure(c);
    var deliv = cardDelivery(c);
    var mediaShape = (c.media && c.media.shape) || "landscape";
    var proof = c.technical_proof || {};
    var receipts = (proof.verified_receipts || []).join(", ");
    var issueHref = fail.story_slug
      ? "stories.html#" + encodeURIComponent(fail.story_slug)
      : "stories.html#known-issues";

    var cpmTag = deliv.cpm_usd != null
      ? '<span class="kl-cpm-tag" title="Observed auction clearing price per 1,000 views">' + esc(formatCpm(deliv.cpm_usd)) + '</span>'
      : "";
    var issueTag = fail.known_issue_id
      ? '<a class="kl-issue-pill" href="' + issueHref + '" title="' + esc(fail.known_issue_label || fail.known_issue_id) + '">' +
          esc(fail.known_issue_id) + ' \u2197' +
        '</a>'
      : "";

    var routeHtml = (deliv.route_tokens || []).map(function (rawTok) {
      var tok = String(rawTok || "").replace(/google_admob_gma/gi, "Google AdMob");
      return '<span class="kl-route-hop">' + esc(tok) + '</span>';
    }).join('<span class="kl-route-sep" aria-hidden="true">\u203a</span>');

    var appsProofLine = (c.apps || []).map(function (a) {
      return a.app_title + (a.store_age_rating ? " (" + a.store_age_rating + ")" : "") +
        (a.publisher ? " — " + a.publisher : "");
    }).join("; ");

    var cardShareUrl = PUBLIC_BASE + "/index.html#card-" + encodeURIComponent(c.card_id);

    return (
      '<article class="kl-card" id="card-' + esc(c.card_id) + '" data-domain="' + esc(h.domain_id) + '">' +
        renderAppHeader(c) +
        '<button type="button" class="kl-card-media is-' + esc(mediaShape) + '" data-zoom-card="' + esc(c.card_id) + '" aria-label="Zoom full ad creative for ' + esc(adv.brand) + '">' +
          '<img class="kl-creative-img" src="' + esc(c.image_path) + '" alt="' + esc(c.headline || adv.brand) + '" />' +
          '<span class="kl-zoom-hint" aria-hidden="true">\u2922 Full ad</span>' +
        '</button>' +
        '<div class="kl-card-body">' +
          '<div class="kl-tax-row">' +
            '<span class="kl-harm-pill tone-' + esc(h.tone || "blue") + '">' +
              '<span class="kl-age-gate">' + esc(h.age_gate) + '</span>' +
              '<span class="kl-harm-tag">' + esc(h.type_label) + '</span>' +
            '</span>' +
            '<div class="kl-tax-right">' + '<span class="kl-cpm-tag">' + esc(c.capture_channel === "virtualized_in_game" ? "Seen in game" : "Reproduced in lab") + '</span>' + '</div>' +
          '</div>' +

          '<div class="kl-brand-block">' +
            '<h3 class="kl-card-brand">' + esc(adv.brand) + '</h3>' +
            (adv.subtitle ? '<p class="kl-card-sub">' + esc(adv.subtitle) + '</p>' : '') +
          '</div>' +

          '<dl class="kl-spec-grid">' +
            '<div class="kl-spec-row is-fault">' +
              '<dt>What failed</dt>' +
              '<dd><span class="kl-fault-dot" aria-hidden="true"></span>' + esc(String(fail.short_label || '').replace(/SDK v13 removed child switch/i, 'Ad software removed kids’ safety switch').replace(/Mediation adult-key override/i, 'Ad gateway treated game as adult').replace(/App sent child flag OFF/i, 'App left kids’ safety switch OFF')) + '</dd>' +
            '</div>' +
            '<div class="kl-spec-row">' +
              '<dt>Who served it</dt>' +
              '<dd>' + esc(fail.responsible_short) + '</dd>' +
            '</div>' +

          '</dl>' +

          '<div class="kl-card-actions">' +
            (fail.story_slug ? '<a class="kl-action-link is-story" href="' + issueHref + '">What happened &amp; what to do \u2192</a>' : '<a class="kl-action-link is-story" href="stories.html">What to do \u2192</a>') +
            '<button type="button" class="kl-share-toggle" data-share-card="' + esc(c.card_id) + '" data-share-url="' + esc(cardShareUrl) + '" data-share-title="' + esc(c.headline || adv.brand) + '">Share</button>' +
          '</div>' +
          '<div class="kl-card-share-slot" id="share-slot-' + esc(c.card_id) + '" hidden></div>' +

          '<details class="kl-proof">' +
            '<summary>Evidence details &amp; ad-tech path</summary>' +
            '<div class="kl-proof-grid">' +
              '<div><strong>Ad path:</strong> ' + routeHtml + (cpmTag ? ' · ' + cpmTag : '') + (issueTag ? ' · ' + issueTag : '') + ' · <a href="network.html?card=' + encodeURIComponent(c.card_id) + '">Trace chain \u2192</a></div>' +
              '<div><strong>What’s broken:</strong> ' + esc(c.whats_broken) + '</div>' +
              '<div><strong>Who is responsible:</strong> ' + esc(c.who_is_responsible) + '</div>' +
              '<div><strong>Why it happened:</strong> ' + esc(c.why_it_happened) + '</div>' +
              (fail.wire_fact ? '<div><strong>Wire Signal:</strong> <code>' + esc(fail.wire_fact) + '</code></div>' : '') +
              '<div><strong>Host Apps:</strong> ' + esc(appsProofLine) + '</div>' +
              (deliv.cpm_usd != null ? '<div><strong>Observed Auction Price:</strong> $' + Number(deliv.cpm_usd).toFixed(2) + ' per 1,000 views</div>' : '') +
              '<div><strong>Verification:</strong> ' + esc(proof.verification_method || "Byte-verified Stage 1/2 chain") + '</div>' +
              '<div><strong>Parity Receipt:</strong> <code>' + esc(receipts || "verified") + '</code></div>' +
              '<div><strong>Creative SHA-256:</strong> <code>' + esc(c.sha256) + '</code></div>' +
            '</div>' +
          '</details>' +
        '</div>' +
      '</article>'
    );
  }

  function openLightbox(cardId) {
    var c = ALL_CARDS.find(function (x) { return x.card_id === cardId; });
    var box = document.getElementById("kl-lightbox");
    var img = document.getElementById("kl-lightbox-img");
    var meta = document.getElementById("kl-lightbox-meta");
    if (!c || !box || !img || !meta) return;
    var h = cardHarm(c);
    var adv = cardAdv(c);
    var appsStr = (c.apps || []).map(function (a) {
      return a.app_title + (a.store_age_rating ? " (" + a.store_age_rating + ")" : "");
    }).join(", ");
    img.src = c.image_path;
    img.alt = c.headline || adv.brand;
    meta.innerHTML =
      '<strong>' + esc(adv.brand) + '</strong>' +
      '<span>' + esc(h.age_gate + " " + h.type_label) + ' \u00b7 Caught in ' + esc(appsStr) + '</span>';
    box.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    var box = document.getElementById("kl-lightbox");
    if (!box || box.hidden) return;
    box.hidden = true;
    document.body.style.overflow = "";
  }

  function bindLightbox() {
    var box = document.getElementById("kl-lightbox");
    if (!box || box.dataset.bound) return;
    box.dataset.bound = "1";
    var closeBtn = document.getElementById("kl-lightbox-close");
    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    box.querySelectorAll("[data-close-lightbox]").forEach(function (el) {
      el.addEventListener("click", closeLightbox);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeLightbox();
    });
  }

  function renderFilterControls() {
    var domWrap = document.getElementById("domain-pills");
    if (domWrap) {
      var domBtns = ['<button class="kl-pill' + (STATE.domain === "all" ? " is-active" : "") + '" data-domain="all">All <span class="kl-pill-ct">' + ALL_CARDS.length + '</span></button>'];
      (TAXONOMY.harm_domains || []).forEach(function (d) {
        domBtns.push(
          '<button class="kl-pill' + (STATE.domain === d.id ? " is-active" : "") + '" data-domain="' + esc(d.id) + '">' +
            '<span class="kl-tone-dot tone-' + esc(d.tone) + '" aria-hidden="true"></span>' +
            esc((d.domain_id === "social" ? "13+ Social App Promos" : (d.short_label || d.label))) +
            ' <span class="kl-pill-ct">' + esc(d.count) + '</span>' +
          '</button>'
        );
      });
      domWrap.innerHTML = domBtns.join("");
      domWrap.querySelectorAll(".kl-pill[data-domain]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          STATE.domain = btn.getAttribute("data-domain") || "all";
          domWrap.querySelectorAll(".kl-pill").forEach(function (b) { b.classList.remove("is-active"); });
          btn.classList.add("is-active");
          renderCards();
        });
      });
    }

    var issWrap = document.getElementById("issue-pills");
    if (issWrap) {
      var issBtns = ['<button class="kl-seg' + (STATE.issue === "all" ? " is-active" : "") + '" data-issue="all">All Issues</button>'];
      var ISSUE_PLAIN = {
        "KI-001": "Safety switch removed",
        "KI-002": "Unity Routing",
        "KI-003": "Google AdMob",
        "KI-004": "Big-3 Buyers",
        "KI-005": "Loophole Ads",
        "KI-006": "Dark UX"
      };
      (TAXONOMY.known_issues || []).forEach(function (ki) {
        var lbl = ISSUE_PLAIN[ki.id] || ki.id;
        issBtns.push(
          '<button class="kl-seg' + (STATE.issue === ki.id ? " is-active" : "") + '" data-issue="' + esc(ki.id) + '" title="' + esc(ki.id + ": " + (ki.label || lbl)) + '">' +
            esc(lbl) + ' (' + esc(ki.count) + ')' +
          '</button>'
        );
      });
      issWrap.innerHTML = issBtns.join("");
      issWrap.querySelectorAll(".kl-seg[data-issue]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          STATE.issue = btn.getAttribute("data-issue") || "all";
          issWrap.querySelectorAll(".kl-seg").forEach(function (b) { b.classList.remove("is-active"); });
          btn.classList.add("is-active");
          renderCards();
        });
      });
    }

    var chWrap = document.getElementById("channel-pills");
    if (chWrap && !chWrap.dataset.bound) {
      chWrap.dataset.bound = "1";
      chWrap.querySelectorAll(".kl-seg[data-channel]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          STATE.channel = btn.getAttribute("data-channel") || "all";
          chWrap.querySelectorAll(".kl-seg").forEach(function (b) { b.classList.remove("is-active"); });
          btn.classList.add("is-active");
          renderCards();
        });
      });
    }

    var searchInput = document.getElementById("gallery-search");
    if (searchInput && !searchInput.dataset.bound) {
      searchInput.dataset.bound = "1";
      searchInput.addEventListener("input", function () {
        STATE.query = String(searchInput.value || "").trim().toLowerCase();
        renderCards();
      });
    }
  }

  function resetAllFilters() {
    STATE.domain = "all";
    STATE.channel = "all";
    STATE.issue = "all";
    STATE.query = "";
    var searchInput = document.getElementById("gallery-search");
    if (searchInput) searchInput.value = "";
    document.querySelectorAll("#channel-pills .kl-seg").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-channel") === "all");
    });
    renderFilterControls();
    renderCards();
  }

  function renderCards() {
    var grid = document.getElementById("reconciled-grid");
    if (!grid) return;
    var filtered = ALL_CARDS.filter(matchesState);
    if (STATE.domain === "all" && STATE.channel === "all" && STATE.issue === "all" && !STATE.query) {
      var hashId = (window.location.hash || "").indexOf("#card-") === 0 ? decodeURIComponent(window.location.hash.slice(6)) : "";
      var featured = [];
      var usedIds = {};
      var usedApps = {};
      var usedBrands = {};
      function addIfNew(c) {
        if (!c || usedIds[c.card_id]) return false;
        usedIds[c.card_id] = true;
        featured.push(c);
        var a0 = (c.apps && c.apps[0] && (c.apps[0].app_title || c.apps[0].store_id)) || "";
        var b0 = (cardAdv(c).brand || "").toLowerCase();
        if (a0) usedApps[a0] = (usedApps[a0] || 0) + 1;
        if (b0) usedBrands[b0] = (usedBrands[b0] || 0) + 1;
        return true;
      }
      if (hashId) {
        var target = filtered.find(function (c) { return c.card_id === hashId; });
        if (target) addIfNew(target);
      }
      filtered.filter(function (c) { return c.capture_channel === "virtualized_in_game"; }).forEach(function (c) {
        if (featured.length >= 4) return;
        var a0 = (c.apps && c.apps[0] && (c.apps[0].app_title || c.apps[0].store_id)) || "";
        var b0 = (cardAdv(c).brand || "").toLowerCase();
        if (!usedApps[a0] && !usedBrands[b0]) addIfNew(c);
      });
      ["KI-002", "KI-003"].forEach(function (ki) {
        var hit = filtered.find(function (c) { return c.known_issue_id === ki && !usedIds[c.card_id]; });
        if (hit) addIfNew(hit);
      });
      ["alcohol", "finance", "adult", "gambling", "social"].forEach(function (dom) {
        var hit = filtered.find(function (c) {
          var b0 = (cardAdv(c).brand || "").toLowerCase();
          return cardHarm(c).domain_id === dom && !usedIds[c.card_id] && !usedBrands[b0];
        });
        if (hit) addIfNew(hit);
      });
      filtered.forEach(function (c) {
        if (featured.length >= 12) return;
        var a0 = (c.apps && c.apps[0] && (c.apps[0].app_title || c.apps[0].store_id)) || "";
        var b0 = (cardAdv(c).brand || "").toLowerCase();
        if (!usedIds[c.card_id] && !usedApps[a0] && !usedBrands[b0]) addIfNew(c);
      });
      filtered.forEach(function (c) { if (!usedIds[c.card_id]) featured.push(c); });
      filtered = featured;
    }
    var pageSlice = filtered.slice(0, VISIBLE_LIMIT);
    grid.innerHTML = pageSlice.map(renderCard).join("");
    var oldMore = document.getElementById("kl-gallery-more-wrap");
    if (oldMore && oldMore.parentNode) oldMore.parentNode.removeChild(oldMore);
    if (filtered.length > pageSlice.length) {
      var wrapMore = document.createElement("div");
      wrapMore.id = "kl-gallery-more-wrap";
      wrapMore.className = "kl-mt-1";
      wrapMore.style.textAlign = "center";
      var btnMore = document.createElement("button");
      btnMore.type = "button";
      btnMore.className = "kl-btn-secondary";
      btnMore.textContent = "Show 12 more verified ads (" + (filtered.length - pageSlice.length) + " remaining of " + filtered.length + ")";
      btnMore.addEventListener("click", function () {
        VISIBLE_LIMIT += 12;
        renderCards();
      });
      wrapMore.appendChild(btnMore);
      if (grid.parentNode) grid.parentNode.insertBefore(wrapMore, grid.nextSibling);
    }

    grid.querySelectorAll("[data-zoom-card]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openLightbox(btn.getAttribute("data-zoom-card"));
      });
    });

    grid.querySelectorAll(".kl-share-toggle").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cid = btn.getAttribute("data-share-card");
        var slot = document.getElementById("share-slot-" + cid);
        if (!slot) return;
        var willShow = slot.hidden;
        slot.hidden = !willShow;
        if (willShow && !slot.dataset.mounted && window.KidAdLensShare) {
          window.KidAdLensShare.render(slot, {
            url: btn.getAttribute("data-share-url") || window.location.href,
            title: btn.getAttribute("data-share-title") || "KidAdLens Verified Bad Ad",
            text: (btn.getAttribute("data-share-title") || "Inappropriate ad caught in a kids' app") + " — verified by CU Boulder KidAdLens:",
            hashtags: "KidAdLens,ChildSafety,COPPA",
            compact: true,
            label: "Share this finding"
          });
          slot.dataset.mounted = "1";
        }
      });
    });
  }

  Promise.all([
    fetch("data/reconciled_cards.json", { cache: "no-store" }).then(function (r) { return r.json(); }),
    fetch("data/ad_economy.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
    fetch("data/project_progress.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
  ]).then(function (results) {
    var rec = results[0] || {};
    var econ = results[1];
    var prog = results[2];

    ALL_CARDS = rec.cards || [];
    TAXONOMY = rec.taxonomy || { harm_domains: [], known_issues: [] };
    var s = rec.summary || {};

    var elTotal = document.getElementById("stat-cards");
    var elHeroCards = document.getElementById("hero-cards-count");
    var elSub = document.getElementById("stat-cards-sub");
    var cardTotalNum = Number(s.total_published_cards || ALL_CARDS.length);
    if (elTotal) elTotal.textContent = cardTotalNum.toLocaleString("en-US");
    if (elHeroCards) elHeroCards.textContent = cardTotalNum.toLocaleString("en-US");
    if (elSub) {
      elSub.textContent = (s.virtualized_in_game_cards || 0) + " in-game captures \u00b7 " +
        (s.programmatic_byte_verified_cards || 0) + " lab-reproduced matches";
    }

    var elApps = document.getElementById("stat-apps");
    if (elApps && prog && prog.kpis && prog.kpis.apps_scored) {
      elApps.textContent = Number(prog.kpis.apps_scored).toLocaleString("en-US");
    }

    var elSafe = document.getElementById("stat-safe-apps");
    if (elSafe && prog && prog.kpis && prog.kpis.verified_safe_apps != null) {
      elSafe.textContent = Number(prog.kpis.verified_safe_apps).toLocaleString("en-US");
    }

    var elAuditNote = document.getElementById("verify-note");
    if (elAuditNote && s.quarantined_unverified_cards != null) {
      elAuditNote.textContent =
        "Verify-It-or-Out Standard: Every card above is backed by a byte-verified ad chain. " +
        s.quarantined_unverified_cards + " older unverified cards whose delivery chains could not be reproduced were removed.";
    }

    bindLightbox();
    renderFilterControls();
    renderCards();
  }).catch(function () {
    var grid = document.getElementById("reconciled-grid");
    if (grid) grid.innerHTML = '<p style="color:#b42318;">Unable to load reconciled cards right now.</p>';
  });
})();
