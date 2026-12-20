
(function () {
  "use strict";

  var DATA = null;
  var TIER_MAP = {};
  var STATE = {
    metric: "overall",   // "overall" | "creatives" | "coppa"
    store: "both",       // "both" | "android" | "ios"
    scale: "sqrt",       // "sqrt" | "linear"
    tier: "all",         // "all" | tier id
    query: "",
    sort: "audience",
    dirLimit: 25
  };
  var APP_BY_UID = {};

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function appUid(a) {
    return a.p + ":" + a.id;
  }

  function isUnderReview(a) {
    return !!(a && (a.cr_rev || a.cr_sc === 54) && !(a.bad > 0));
  }
  function isPrivacyOnly(a) {
    return !!(a && a.cr_sc == null && a.sc != null && !a.safe && !isUnderReview(a));
  }

  function activeScore(a) {
    if (STATE.metric === "creatives") return isUnderReview(a) ? null : a.cr_sc;
    if (STATE.metric === "coppa") return a.cp_sc;
    if (isUnderReview(a)) return a.cp_sc != null ? a.cp_sc : null;
    return a.sc;
  }

  var SCORE_BADGE_BG = {
    verified_safe: "#065f46",
    clean_so_far: "#115e59",
    caution: "#92400e",
    critical: "#b42318",
    unscored: "#4b4f58"
  };

  function scoreBadgeBg(tId, tObj, isConfirmedBad) {
    if (isConfirmedBad) return "#7a271a";
    if (SCORE_BADGE_BG[tId]) return SCORE_BADGE_BG[tId];
    return esc((tObj && tObj.text) || "#4b4f58");
  }

  function activeTier(a) {
    if (STATE.metric === "creatives") return a.cr_tier;
    if (STATE.metric === "coppa") return a.cp_tier;
    return a.tier;
  }

  function areaWeight(a) {
    var raw = Math.max(1, Number(a.aud || 1));
    if (STATE.scale === "linear") return raw;
    return Math.sqrt(raw);
  }

  function matchesFilter(a) {
    if (STATE.tier !== "all" && activeTier(a) !== STATE.tier) return false;
    if (STATE.query) {
      var q = String(STATE.query || "").trim().toLowerCase();
      var hay = (a.n + " " + (a.dev || "") + " " + a.id + " " + (a.st || "") + " " + (a.ki || []).join(" ")).toLowerCase();
      if (hay.indexOf(q) >= 0) return true;
      if (/[&,/+]|\band\b/i.test(q)) {
        var parts = q.split(/\s*(?:&|,|\/|\+|\band\b)\s*/i).map(function (x) { return x.trim(); }).filter(function (x) { return x.length >= 2; });
        if (parts.some(function (pt) { return hay.indexOf(pt) >= 0; })) return true;
      }
      var toks = q.split(/[^a-z0-9]+/).filter(function (t) { return t.length >= 2; });
      if (toks.length && toks.every(function (t) { return hay.indexOf(t) >= 0; })) return true;
      return false;
    }
    return true;
  }

  
  function squarifyLayout(items, x, y, width, height) {
    var rects = [];
    if (!items.length || width <= 2 || height <= 2) return rects;

    var totalVal = 0;
    for (var i = 0; i < items.length; i++) totalVal += items[i].weight;
    if (totalVal <= 0) return rects;

    var scale = (width * height) / totalVal;
    var nodes = items.map(function (it) {
      return { item: it.item, area: Math.max(0.0001, it.weight * scale) };
    });

    var rx = x, ry = y, rw = width, rh = height;
    var row = [];

    function worstAspect(r, sideLen) {
      if (!r.length || sideLen <= 0) return Infinity;
      var s = 0, mn = Infinity, mx = 0;
      for (var k = 0; k < r.length; k++) {
        var a = r[k].area;
        s += a;
        if (a < mn) mn = a;
        if (a > mx) mx = a;
      }
      var s2 = s * s;
      var w2 = sideLen * sideLen;
      return Math.max((w2 * mx) / s2, s2 / (w2 * mn));
    }

    function flushRow(r) {
      var sum = 0;
      for (var k = 0; k < r.length; k++) sum += r[k].area;
      if (rw >= rh) {
        var colW = rh > 0 ? sum / rh : 0;
        var cy = ry;
        for (var j = 0; j < r.length; j++) {
          var h = colW > 0 ? r[j].area / colW : 0;
          rects.push({ item: r[j].item, x: rx, y: cy, w: colW, h: h });
          cy += h;
        }
        rx += colW;
        rw = Math.max(0, rw - colW);
      } else {
        var rowH = rw > 0 ? sum / rw : 0;
        var cx = rx;
        for (var j2 = 0; j2 < r.length; j2++) {
          var w = rowH > 0 ? r[j2].area / rowH : 0;
          rects.push({ item: r[j2].item, x: cx, y: ry, w: w, h: rowH });
          cx += w;
        }
        ry += rowH;
        rh = Math.max(0, rh - rowH);
      }
    }

    for (var idx = 0; idx < nodes.length; idx++) {
      var node = nodes[idx];
      var shortSide = Math.min(rw, rh);
      if (!row.length) {
        row.push(node);
      } else {
        var nextRow = row.concat([node]);
        if (worstAspect(nextRow, shortSide) <= worstAspect(row, shortSide)) {
          row = nextRow;
        } else {
          flushRow(row);
          row = [node];
        }
      }
    }
    if (row.length) flushRow(row);
    return rects;
  }

  
  function renderStoreCard(elId, storeKey) {
    var el = document.getElementById(elId);
    if (!el || !DATA || !DATA.stores || !DATA.stores[storeKey]) return;
    var st = DATA.stores[storeKey];
    var plat = st.platform;

    var sub = (DATA.apps || []).filter(function (a) { return a.p === plat; });
    var totalAud = 0;
    var scoredAud = 0;
    var weightedSum = 0;
    var scoredCt = 0;
    var tierCounts = {};
    var tierAud = {};
    (DATA.tiers || []).forEach(function (t) { tierCounts[t.id] = 0; tierAud[t.id] = 0; });

    sub.forEach(function (a) {
      var t = activeTier(a);
      var sc = activeScore(a);
      var aud = Number(a.aud || 1);
      totalAud += aud;
      tierCounts[t] = (tierCounts[t] || 0) + 1;
      tierAud[t] = (tierAud[t] || 0) + aud;
      if (sc != null) {
        scoredCt += 1;
        scoredAud += aud;
        weightedSum += sc * aud;
      }
    });
    if (totalAud <= 0) totalAud = 1;
    var awScore = scoredCt > 0 && scoredAud > 0 ? Math.round(weightedSum / scoredAud) : null;
    var awTier = awScore == null ? "unscored" : (awScore >= 90 ? "verified_safe" : awScore >= 70 ? "clean_so_far" : awScore >= 45 ? "caution" : "critical");
    var awColor = (TIER_MAP[awTier] || {}).accent || "#52565e";

    var privOnlyAud = 0;
    var privOnlyCt = 0;
    if (STATE.metric === "overall") {
      sub.forEach(function (a) {
        if (isPrivacyOnly(a)) {
          privOnlyAud += Number(a.aud || 1);
          privOnlyCt += 1;
        }
      });
    }
    var segsHtml = (DATA.tiers || []).map(function (t) {
      var rawAud = tierAud[t.id] || 0;
      if (STATE.metric === "overall" && t.id !== "unscored") {
        rawAud = sub.reduce(function (acc, a) { return acc + ((activeTier(a) === t.id && !isPrivacyOnly(a)) ? Number(a.aud || 1) : 0); }, 0);
      }
      var pct = (100 * rawAud) / totalAud;
      if (pct <= 0.15) return "";
      return '<div class="as-bar-seg" style="width:' + pct.toFixed(2) + '%;background:' + esc(t.border) + ';" title="' +
        esc(t.label + " (dual-lane): " + pct.toFixed(1) + "% of reach") + '"></div>';
    }).join("") + (privOnlyAud > 0 ? '<div class="as-bar-seg" style="width:' + ((100 * privOnlyAud) / totalAud).toFixed(2) + '%;background:#64748b;" title="' + esc("Privacy-only (ads pending): " + privOnlyCt + " apps (" + ((100 * privOnlyAud) / totalAud).toFixed(1) + "% of reach)") + '"></div>' : '');

    var mostlyPrivOnly = STATE.metric === "overall" && Number(st.privacy_only_reach_pct || 0) >= 50;
    var metricCaption = STATE.metric === "creatives"
      ? "Ad safety score (weighted by popularity)"
      : STATE.metric === "coppa"
      ? "Kids’ privacy score (weighted by popularity)"
      : (mostlyPrivOnly
        ? "Mostly privacy-only* (ads untested on " + Math.round(st.privacy_only_reach_pct || 0) + "%)"
        : "Combined score across tested apps");

    el.innerHTML =
      '<div class="as-sc-top">' +
        '<div>' +
          '<span class="as-sc-kicker">' + (plat === "android" ? "Android · " + st.apps_total + " Unique Apps" : "iOS · " + st.apps_total + " Unique Apps") + '</span>' +
          '<h2 class="as-sc-title">' + esc(st.label) + '</h2>' +
        '</div>' +
        '<div class="as-sc-score-box">' +
          '<span class="as-sc-score" style="color:' + esc(mostlyPrivOnly ? "#475569" : awColor) + ';">' + (awScore != null ? esc(awScore) + (mostlyPrivOnly ? "*" : "") : "—") + '<small>/100</small></span>' +
          '<span class="as-sc-score-cap">' + esc(metricCaption) + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="as-bar-meta">' +
        '<span><strong>' + esc(scoredCt) + ' / ' + esc(sub.length) + '</strong> apps scored (' + Math.round((100 * scoredAud) / totalAud) + '% of popular installs/ratings)</span>' +
        '<span>' + esc(sub.length - scoredCt) + ' unscored (grey)</span>' +
      '</div>' +
      (STATE.metric === "overall" && st.dual_lane_reach_pct != null ? '<div class="as-bar-meta" style="font-size:0.76rem;color:' + (mostlyPrivOnly ? "#92400e" : "#475569") + ';margin-top:0.15rem;"><span>Both ads &amp; privacy tested: <strong>' + esc(Math.round(st.dual_lane_reach_pct)) + '%</strong>' + (st.dual_lane_weighted_score != null ? ' (score <strong>' + esc(st.dual_lane_weighted_score) + '/100</strong>)' : '') + '</span><span>Privacy-only*: <strong>' + esc(Math.round(st.privacy_only_reach_pct || 0)) + '%</strong></span></div>' : '') +
      '<div class="as-health-bar" role="img" aria-label="' + esc(st.label) + ' audience-weighted score breakdown">' + segsHtml + '</div>' +
      '<div class="as-sc-kpis">' +
        '<div><a href="safe-apps.html" class="as-kpi-link" title="View all Safe Apps"><span class="as-kpi-val is-green">' + esc(tierCounts.verified_safe || 0) + '</span><span class="as-kpi-lbl">Safe Apps ↗</span></a></div>' +
        '<div><span class="as-kpi-val is-red">' + esc(tierCounts.critical || 0) + '</span><span class="as-kpi-lbl">Critical</span></div>' +
        '<div><span class="as-kpi-val is-amber">' + esc(tierCounts.caution || 0) + '</span><span class="as-kpi-lbl">Caution</span></div>' +
        '<div><span class="as-kpi-val">' + esc(st.median_sdks) + '</span><span class="as-kpi-lbl">Ad & Tracking Tools (Median)</span></div>' +
      '</div>';
  }

  
  function renderTierLegend() {
    var wrap = document.getElementById("as-tier-pills");
    if (!wrap || !DATA) return;
    var pool = (DATA.apps || []).filter(function (a) {
      if (STATE.store !== "both" && a.p !== STATE.store) return false;
      return true;
    });
    var counts = {};
    pool.forEach(function (a) {
      var t = activeTier(a);
      counts[t] = (counts[t] || 0) + 1;
    });

    var html = ['<button type="button" class="kl-pill' + (STATE.tier === "all" ? " is-active" : "") + '" data-tier="all">All <span class="kl-pill-ct">' + pool.length + '</span></button>'];
    (DATA.tiers || []).forEach(function (t) {
      var ct = counts[t.id] || 0;
      html.push(
        '<button type="button" class="kl-pill' + (STATE.tier === t.id ? " is-active" : "") + '" data-tier="' + esc(t.id) + '" title="' + esc(t.description) + '">' +
          '<span class="as-swatch" style="background:' + esc(t.fill) + ';border-color:' + esc(t.border) + ';"></span>' +
          esc(t.label) +
          ' <span class="kl-pill-ct">' + ct + '</span>' +
        '</button>'
      );
    });
    html.push('<span class="as-legend-note" style="font-size:0.78rem;color:#475569;margin-left:0.35rem;">P:XX / * = Privacy score only (slate = ads pending; amber = flagged ads under review)</span>');
    wrap.innerHTML = html.join("");
    wrap.querySelectorAll(".kl-pill[data-tier]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        STATE.tier = btn.getAttribute("data-tier") || "all";
        STATE.dirLimit = 40;
        renderAll();
      });
    });
  }

  
  function renderStoreTreemap(containerId, countId, plat) {
    var box = document.getElementById(containerId);
    var countEl = document.getElementById(countId);
    if (!box || !DATA) return;

    var pool = (DATA.apps || []).filter(function (a) {
      return a.p === plat && matchesFilter(a);
    });

    var totalInStore = (DATA.apps || []).filter(function (a) { return a.p === plat; }).length;
    if (countEl) {
      countEl.textContent = pool.length === totalInStore
        ? totalInStore + " unique apps"
        : pool.length + " of " + totalInStore + " shown";
    }

    var parentCard = box.closest(".as-store-panel");
    if (!pool.length) {
      if (parentCard && STATE.query) { parentCard.style.display = "none"; }
      box.innerHTML = '<div class="as-empty">No apps in this store match the active filters.</div>';
      return;
    }
    if (parentCard) { parentCard.style.display = ""; }

    var W = Math.max(240, Math.floor(box.clientWidth || 620));
    var H = STATE.store === "both"
      ? (W < 460 ? 520 : 620)
      : (W < 460 ? 560 : 700);
    box.style.height = H + "px";

    var items = pool.map(function (a) {
      return { item: a, weight: areaWeight(a) };
    });
    items.sort(function (u, v) { return v.weight - u.weight; });
    var MAX_TILES = 30;
    if (items.length > MAX_TILES) {
      items = items.slice(0, MAX_TILES);
      if (countEl) {
        countEl.textContent = "Top " + MAX_TILES + " of " + pool.length + " (+" + (pool.length - MAX_TILES) + " below)";
      }
    }

    var rects = squarifyLayout(items, 0, 0, W, H);
    var parts = [];

    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      var a = r.item;
      var tId = activeTier(a);
      var tObj = TIER_MAP[tId] || TIER_MAP.unscored;
      if (STATE.metric === "overall" && isPrivacyOnly(a)) {
        tObj = { label: "Privacy Checked · Ads Pending", fill: "#475569", border: "#334155", text: "#ffffff", accent: "#334155" };
      } else if ((STATE.metric === "overall" || STATE.metric === "creatives") && isUnderReview(a)) {
        tObj = { label: "Ads Under Review", fill: "#b45309", border: "#92400e", text: "#ffffff", accent: "#92400e" };
      }
      var sc = activeScore(a);

      var gap = (r.w >= 26 && r.h >= 26) ? 2 : (r.w >= 10 && r.h >= 10 ? 1 : 0);
      var lx = r.x + gap / 2;
      var ty = r.y + gap / 2;
      var tw = Math.max(1, r.w - gap);
      var th = Math.max(1, r.h - gap);

      var sizeCls = "is-micro";
      var inner = "";
      var showIcon = a.ico && tw >= 24 && th >= 22;
      var isConfirmedBad = a.bad > 0 && STATE.metric !== "coppa";

      var isPrivCritical = STATE.metric === "overall" && (isPrivacyOnly(a) || isUnderReview(a)) && sc != null && sc <= 30;
      var scoreBg = isPrivCritical
        ? "#b91c1c"
        : ((STATE.metric === "overall" && (isPrivacyOnly(a) || isUnderReview(a)))
          ? (isUnderReview(a) ? "#92400e" : "#334155")
          : scoreBadgeBg(tId, tObj, isConfirmedBad));
      var scDisp = sc != null
        ? (isPrivCritical
          ? ("P:" + sc + "!")
          : (STATE.metric === "overall" && isUnderReview(a)
            ? ("P:" + sc + " · Rev")
            : (STATE.metric === "overall" && isPrivacyOnly(a) ? ("P:" + sc) : String(sc))))
        : "—";
      var scDispCompact = sc != null
        ? (isPrivCritical ? ("P:" + sc + "!") : (STATE.metric === "overall" && (isUnderReview(a) || isPrivacyOnly(a)) ? ("P:" + sc) : String(sc)))
        : "—";
      var tileTag = a.bad > 0
        ? (' · ' + a.bad + ' bad ad' + (a.bad > 1 ? 's' : ''))
        : (STATE.metric === "overall" && isUnderReview(a) ? ' · Privacy only · ads under review' : (STATE.metric === "overall" && isPrivacyOnly(a) ? ' · Privacy only · ads pending' : ''));
      if (tw >= 104 && th >= 68) {
        sizeCls = "is-lg";
        var icoHtml = showIcon
          ? '<img class="as-tile-ico is-lg" src="' + esc(a.ico) + '" alt="" aria-hidden="true" loading="eager" />'
          : '<span class="as-tile-ico is-lg as-tile-mono" aria-hidden="true">' + esc((a.n || "?").slice(0, 1)) + '</span>';
        inner =
          '<div class="as-tile-top">' +
            icoHtml +
            '<span class="as-tile-score" style="background:' + scoreBg + ';">' + esc(scDisp) + '</span>' +
          '</div>' +
          '<div class="as-tile-name">' + esc(a.n) + '</div>' +
          '<div class="as-tile-meta">' + esc(a.aud_s) + tileTag + '</div>';
      } else if (tw >= 54 && th >= 40) {
        sizeCls = "is-md";
        var icoMd = showIcon
          ? '<img class="as-tile-ico is-md" src="' + esc(a.ico) + '" alt="" aria-hidden="true" loading="eager" />'
          : '<span class="as-tile-ico is-md as-tile-mono" aria-hidden="true">' + esc((a.n || "?").slice(0, 1)) + '</span>';
        inner =
          '<div class="as-tile-top">' +
            icoMd +
            (sc != null ? '<span class="as-tile-score is-compact" style="background:' + scoreBg + ';">' + esc(scDispCompact) + '</span>' : '') +
          '</div>' +
          (th >= 40 ? '<div class="as-tile-name" style="font-size:10px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(a.n) + '</div>' : '') +
          (th >= 84 ? '<div class="as-tile-meta">' + esc(a.aud_s) + '</div>' : '');
      } else if (tw >= 26 && th >= 24) {
        sizeCls = "is-sm";
        inner = showIcon
          ? '<img class="as-tile-ico is-sm" src="' + esc(a.ico) + '" alt="" aria-hidden="true" loading="eager" />'
          : '<span class="as-tile-sm-abbr" aria-hidden="true" data-abbr="' + esc((a.n || "").slice(0, 2)) + '"></span>';
      }

      var hasBadCls = isConfirmedBad ? " has-bad-ad" : "";
      var rad = tw >= 48 && th >= 38 ? 7 : (tw >= 20 && th >= 20 ? 4 : 1);
      var isCritTile = isConfirmedBad || (tId === "critical");
      var tileBg = isConfirmedBad ? "#b42318" : ((STATE.metric === "overall" && (isPrivacyOnly(a) || isUnderReview(a))) ? tObj.fill : (tId === "critical" ? "#fee2e2" : tObj.fill));
      var tileBorder = isConfirmedBad ? "#7a271a" : (isPrivCritical ? "#ef4444" : (tId === "critical" ? "#b91c1c" : tObj.border));
      var tileInk = isConfirmedBad ? "#ffffff" : ((STATE.metric === "overall" && (isPrivacyOnly(a) || isUnderReview(a))) ? tObj.text : (tId === "critical" ? "#7f1d1d" : tObj.text));
      var tileSummary = a.n + ", " + a.aud_f + ", " + (sc != null ? "score " + sc + " of 100" : "not yet scored");
      var a11yAttr = (sizeCls === "is-lg" || sizeCls === "is-md")
        ? 'title="' + esc(tileSummary) + '" '
        : 'aria-label="' + esc(tileSummary) + '" title="' + esc(tileSummary) + '" ';

      parts.push(
        '<button type="button" class="as-tile ' + sizeCls + ' tier-' + esc(tId) + hasBadCls + '" ' +
          'data-uid="' + esc(appUid(a)) + '" ' +
          a11yAttr +
          'style="left:' + lx.toFixed(1) + 'px;top:' + ty.toFixed(1) + 'px;width:' + tw.toFixed(1) + 'px;height:' + th.toFixed(1) + 'px;border-radius:' + rad + 'px;' +
          'background:' + esc(tileBg) + ';border-color:' + esc(tileBorder) + ';color:' + esc(tileInk) + ';">' +
          inner +
        '</button>'
      );
    }

    box.innerHTML = parts.join("");
  }

  
  function showHoverCard(a, clientX, clientY) {
    var hc = document.getElementById("as-hover-card");
    if (!hc || !a) return;
    var tId = activeTier(a);
    var tObj = TIER_MAP[tId] || TIER_MAP.unscored;
    var sc = activeScore(a);

    var ico = a.ico
      ? '<img class="as-hc-ico" src="' + esc(a.ico) + '" alt="" />'
      : '<span class="as-hc-ico as-tile-mono">' + esc((a.n || "?").slice(0, 1)) + '</span>';

    var findingsBit = "";
    if (a.bad > 0) {
      findingsBit = '<div class="as-hc-alert">Confirmed harmful ads: ' + esc(a.cards.map(function (c) { return c.brand; }).slice(0, 3).join(", ")) + '</div>';
    } else if (a.coppa && a.coppa.length) {
      findingsBit = '<div class="as-hc-flag">' + esc(a.coppa[0]) + (a.coppa.length > 1 ? ' (+' + (a.coppa.length - 1) + ' more)' : '') + '</div>';
    } else if (a.safe) {
      findingsBit = '<div class="as-hc-safe">Cleared 2,000+ clean ads &amp; COPPA conduct gate</div>';
    } else if (a.rev > 0) {
      findingsBit = '<div class="as-hc-note">' + esc(a.rev.toLocaleString("en-US")) + ' clean ads reviewed so far</div>';
    } else {
      findingsBit = '<div class="as-hc-note">Not yet scored — queued in our 1,000-app audit</div>';
    }

    hc.innerHTML =
      '<div class="as-hc-head">' +
        ico +
        '<div class="as-hc-title-wrap">' +
          '<div class="as-hc-title">' + esc(a.n) + '</div>' +
          '<div class="as-hc-sub">' + esc(a.dev || (a.p === "android" ? "Google Play" : "Apple App Store")) + ' · ' + esc(a.age) + ' · Rank #' + esc(a.rk) + '</div>' +
        '</div>' +
        '<span class="as-hc-pill" style="background:' + scoreBadgeBg(tId, tObj, a.bad > 0 && STATE.metric !== "coppa") + ';">' + (sc != null ? esc(String(sc) + (STATE.metric === "overall" && (isPrivacyOnly(a) || isUnderReview(a)) ? "*" : "")) : "—") + '</span>' +
      '</div>' +
      '<div class="as-hc-metrics">' +
        '<div><span>Audience</span><strong>' + esc(a.aud_s) + '</strong></div>' +
        '<div><span>Ad Safety</span><strong>' + (isUnderReview(a) ? "Under review" : (a.cr_sc != null ? esc(a.cr_sc + "/100") : "Pending")) + '</strong></div>' +
        '<div><span>COPPA</span><strong>' + (a.cp_sc != null ? esc(a.cp_sc + "/100") : "Unscored") + '</strong></div>' +
      '</div>' +
      findingsBit +
      '<div class="as-hc-hint">Click tile for full audit record</div>';

    hc.classList.add("is-visible");
    hc.setAttribute("aria-hidden", "false");

    var pad = 14;
    var hw = hc.offsetWidth || 310;
    var hh = hc.offsetHeight || 180;
    var left = clientX + 16;
    var top = clientY + 16;
    if (left + hw + pad > window.innerWidth) left = Math.max(pad, clientX - hw - 16);
    if (top + hh + pad > window.innerHeight) top = Math.max(pad, clientY - hh - 16);
    hc.style.left = left + "px";
    hc.style.top = top + "px";
  }

  function hideHoverCard() {
    var hc = document.getElementById("as-hover-card");
    if (!hc) return;
    hc.classList.remove("is-visible");
    hc.setAttribute("aria-hidden", "true");
  }

  var KI_STORY_MAP = {
    "KI-001": { num: 1, slug: "story-001-applovin-exchange-open-auction-kids-apps" },
    "KI-002": { num: 2, slug: "story-002-unity-levelplay-non-coppa-routing" },
    "KI-003": { num: 3, slug: "story-003-toddler-apps-google-admob-child-flags" },
    "KI-004": { num: 4, slug: "story-004-big-three-buyer-dsps-kids-ads" },
    "KI-005": { num: 5, slug: "story-005-sweepstakes-sportsbooks-crypto-thc-loophole" },
    "KI-006": { num: 6, slug: "story-006-manufactured-identity-gpc-defiance-dark-patterns" }
  };

  function translateCoppaFinding(raw) {
    var s = String(raw || "");
    var low = s.toLowerCase();
    if (low.indexOf("child-safety flag") >= 0 || low.indexOf("child-safety switch") >= 0 || low.indexOf("age-restricted") >= 0 || low.indexOf("flag missing") >= 0) {
      return {
        title: "Child-safety switch was turned OFF",
        explain: "When this app requested ads, it did not tell ad networks that a child was playing—allowing adult-targeted ads through.",
        raw: s
      };
    }
    if (low.indexOf("tracking prompt") >= 0) {
      return {
        title: "Asks permission to track across apps (IDFA)",
        explain: "The app includes iOS cross-app tracking code that should not be used to profile children.",
        raw: s
      };
    }
    if (low.indexOf("persistent tracking id") >= 0 || low.indexOf("gaid") >= 0 || low.indexOf("idfa") >= 0 || low.indexOf("advertising id") >= 0) {
      return {
        title: "Shared a persistent device tracking ID",
        explain: "The app sent a unique device ID to ad companies that can be used to track and profile a child across different apps.",
        raw: s
      };
    }
    if (low.indexOf("misdeclaration") >= 0) {
      return {
        title: "Kid-friendly store label didn’t match ad setup",
        explain: "The app is listed for children in the app store, but its ad network traffic did not enforce federal child-privacy rules.",
        raw: s
      };
    }
    if (low.indexOf("creative content") >= 0) {
      return {
        title: "Age-inappropriate ad caught inside the app",
        explain: "Our live audit captured an adult or restricted ad displaying directly to a child playing this app.",
        raw: s
      };
    }
    if (low.indexOf("webview") >= 0 || low.indexOf("offerwall") >= 0) {
      return {
        title: "Hidden web ad or offerwall detected",
        explain: "The app opens embedded web pages that can bypass normal app-store ad controls.",
        raw: s
      };
    }
    if (low.indexOf("third-party") >= 0 || low.indexOf("behavioral") >= 0 || low.indexOf("data") >= 0) {
      return {
        title: "Third-party ad tracking detected",
        explain: "The app shared device or behavioral data with outside ad-tech brokers.",
        raw: s
      };
    }
    return {
      title: s,
      explain: "Flagged during automated live network and privacy inspection.",
      raw: s
    };
  }

  function openDrawer(a) {
    var drawer = document.getElementById("as-drawer");
    var head = document.getElementById("as-drawer-head-inner");
    var body = document.getElementById("as-drawer-body");
    if (!drawer || !head || !body || !a) return;
    hideHoverCard();

    var tObj = TIER_MAP[a.tier] || TIER_MAP.unscored;
    var drawerTierLabel = (a.tier === "critical" && !(a.bad > 0)) ? "COPPA Privacy Fail" : (tObj.label || a.tier);
    var ico = a.ico
      ? '<img class="as-dr-ico" src="' + esc(a.ico) + '" alt="' + esc(a.n) + '" />'
      : '<span class="as-dr-ico as-tile-mono">' + esc((a.n || "?").slice(0, 1)) + '</span>';

    head.innerHTML =
      '<div class="as-dr-head-row">' +
        ico +
        '<div style="min-width:0;">' +
          '<div class="as-dr-store">' + (a.p === "android" ? "Google Play · Android" : "Apple App Store · iOS") + ' · Rank #' + esc(a.rk) + ' of 500</div>' +
          '<h3 class="as-dr-title">' + esc(a.n) + '</h3>' +
          '<div class="as-dr-dev">' + esc(a.dev || a.id) + ' · ' + esc(a.age) + (a.genre ? ' · ' + esc(a.genre) : '') + '</div>' +
        '</div>' +
      '</div>';

    var cardsHtml = "";
    if (a.cards && a.cards.length) {
      var renderCardItem = function (c) {
        return (
          '<div class="as-dr-bad-item">' +
            '<div style="display:flex;gap:0.65rem;align-items:flex-start;">' +
              (c.img ? '<img src="' + esc(c.img) + '" alt="' + esc(c.brand) + ' ad screenshot" style="width:58px;height:58px;object-fit:cover;border-radius:6px;flex-shrink:0;border:1px solid #e2e8f0;" />' : '') +
              '<div>' +
                '<div><strong>' + esc(c.brand) + '</strong> <span class="as-dr-tag">' + esc((c.age_gate ? c.age_gate + ' ' : '') + (c.harm_type || '')) + '</span></div>' +
                (c.subtitle ? '<div style="font-size:0.82rem;color:#475569;margin-top:2px;">' + esc(c.subtitle) + '</div>' : '') +
                '<div class="as-dr-links" style="margin-top:4px;">' +
                  '<a href="index.html#card-' + encodeURIComponent(c.card_id) + '">See full ad screenshot \u2192</a>' +
                  '<a href="network.html?card=' + encodeURIComponent(c.card_id) + '">See ad middlemen \u2192</a>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
      };
      var firstSix = a.cards.slice(0, 6).map(renderCardItem).join("");
      var restCards = a.cards.length > 6
        ? '<details style="margin-top:0.55rem;"><summary style="cursor:pointer;font-weight:700;color:#0b5cab;font-size:0.86rem;">Show all ' + a.cards.length + ' verified harmful ads (' + (a.cards.length - 6) + ' more) ▾</summary><div class="as-dr-card-list" style="margin-top:0.5rem;">' + a.cards.slice(6).map(renderCardItem).join("") + '</div></details>'
        : '';
      cardsHtml =
        '<div class="as-dr-section">' +
          '<h4>Confirmed Harmful Ads Shown in This App (' + a.cards.length + ')</h4>' +
          '<div class="as-dr-card-list">' + firstSix + '</div>' + restCards +
        '</div>';
    }

    var coppaHtml = "";
    if (a.coppa && a.coppa.length) {
      var translated = a.coppa.map(translateCoppaFinding);
      coppaHtml =
        '<div class="as-dr-section">' +
          '<h4>Why Parents Should Be Cautious (' + a.coppa.length + ' Privacy Finding' + (a.coppa.length === 1 ? '' : 's') + ')</h4>' +
          '<ul class="as-dr-list">' +
            translated.map(function (t) {
              return '<li><strong>' + esc(t.title) + '</strong><div style="font-size:0.84rem;color:var(--ink-muted,#555);margin-top:2px;">' + esc(t.explain) + '</div></li>';
            }).join("") +
          '</ul>' +
          '<details style="margin-top:0.55rem;font-size:0.8rem;color:var(--ink-muted,#555);">' +
            '<summary style="cursor:pointer;font-weight:600;">Technical evidence labels (for researchers &amp; regulators)</summary>' +
            '<ul style="margin:0.4rem 0 0 1.1rem;padding:0;">' +
              translated.map(function (t) { return '<li><code>' + esc(t.raw) + '</code></li>'; }).join("") +
            '</ul>' +
          '</details>' +
        '</div>';
    } else if (a.safe) {
      coppaHtml =
        '<div class="as-dr-section">' +
          '<div class="as-dr-safe-box">' +
            '<strong>Audited Low-Risk Kids’ App</strong> — Observed 2,000+ clean ads with zero child-privacy flags in our latest audit (live ad networks can change; not a permanent guarantee). ' +
            '<a href="safe-apps.html">See Safe Apps showcase \u2192</a>' +
          '</div>' +
        '</div>';
    }

    var kiHtml = "";
    if (a.ki && a.ki.length) {
      kiHtml =
        '<div class="as-dr-section">' +
          '<h4>Linked Systemic Investigations</h4>' +
          '<div style="display:flex;flex-wrap:wrap;gap:0.45rem;">' +
            a.ki.map(function (kid) {
              var info = KI_STORY_MAP[kid];
              var href = info ? ("stories.html#" + info.slug) : "stories.html#known-issues";
              var lbl = info ? (kid + " · Read Story #" + info.num + " \u2192") : (kid + " · Known Issue \u2192");
              return '<a class="kl-issue-pill" href="' + href + '">' + esc(lbl) + '</a>';
            }).join("") +
          '</div>' +
        '</div>';
    }

    body.innerHTML =
      '<div class="as-dr-status-banner" style="background:' + esc(tObj.fill) + ';border-color:' + esc(tObj.border) + ';color:' + esc(tObj.text) + ';">' +
        '<strong>' + esc(drawerTierLabel) + '</strong>' +
        '<span>' + esc(a.st) + '</span>' +
      '</div>' +
      (a.coppa && a.coppa.length ? '<div style="font-size:0.78rem;color:#475569;margin:0.25rem 0 0.5rem;"><em>Note: COPPA is the U.S. federal children’s online privacy law for kids under 13.</em></div>' : '') +

      '<div class="as-dr-score-grid">' +
        '<div class="as-dr-score-tile">' +
          '<span>Combined</span>' +
          '<strong style="color:' + esc(tObj.accent) + ';">' + (isUnderReview(a) ? (a.cp_sc != null ? esc(a.cp_sc) + "*" : "Review") : (isPrivacyOnly(a) ? esc(a.sc) + "*" : (a.sc != null ? esc(a.sc) : "—"))) + '</strong>' +
          '<small>' + (isUnderReview(a) ? "Privacy-only (ads under review)" : (isPrivacyOnly(a) ? "Privacy-only (ads pending)" : (a.sc != null ? "out of 100" : "Not yet scored"))) + '</small>' +
        '</div>' +
        '<div class="as-dr-score-tile">' +
          '<span>Ad Safety (0–100)</span>' +
          '<strong>' + (isUnderReview(a) ? "Review" : (a.cr_sc != null ? esc(a.cr_sc) : "Pending")) + '</strong>' +
          '<small>' + (isUnderReview(a) ? esc((a.rev > 0 ? a.rev.toLocaleString("en-US") + " checked · " : "") + "flagged ads awaiting review") : (a.rev > 0 ? esc(a.rev.toLocaleString("en-US") + " ads checked") : (a.bad > 0 ? esc(a.bad + " verified bad") : "Pending"))) + '</small>' +
        '</div>' +
        '<div class="as-dr-score-tile">' +
          '<span>COPPA Privacy</span>' +
          '<strong>' + (a.cp_sc != null ? esc(a.cp_sc) : "—") + '</strong>' +
          '<small>' + (a.coppa && a.coppa.length ? esc(a.coppa.length + " finding" + (a.coppa.length > 1 ? "s" : "")) : (a.safe ? "Clean conduct" : "Pending")) + '</small>' +
        '</div>' +
      '</div>' +

      (function () {
        var vBg = "#f8fafc", vBd = "#cbd5e1", vHead = "Audit in progress", vCopy = "We have not finished testing ads and privacy signals for this store build yet.";
        if (a.safe || a.tier === "verified_safe") {
          vBg = "#ecfdf3"; vBd = "#10b981"; vHead = "Our take: Verified low-risk kids’ app";
          vCopy = "Passed 2,000+ clean ad checks with zero child-privacy flags in our latest audit.";
        } else if (a.tier === "critical") {
          vBg = "#fef2f2"; vBd = "#dc2626"; vHead = "Our take: Skip or uninstall for young kids";
          vCopy = (a.bad > 0 ? "Caught showing " + a.bad + " verified harmful/adult ad" + (a.bad === 1 ? "" : "s") + " " : "") +
                  (a.coppa && a.coppa.length ? (a.bad > 0 ? "and failed " : "Failed ") + a.coppa.length + " federal kids’ privacy (COPPA) check" + (a.coppa.length === 1 ? "" : "s") + "." : "inside a kids’ app.");
        } else if (a.tier === "caution") {
          vBg = "#fffbeb"; vBd = "#d97706"; vHead = "Our take: Use caution";
          vCopy = "Flagged for ad-tracking tools or federal kids’ privacy (COPPA) issues; review findings below before allowing.";
        } else if (a.tier === "clean_so_far") {
          vBg = "#eff6ff"; vBd = "#2563eb"; vHead = "Our take: Clean so far (still testing)";
          vCopy = "No harmful ads caught yet, but still below our 2,000-ad check threshold for full Safe certification.";
        }
        var sibWarn = "";
        if (a.sib && a.sib.sc != null && (a.sc == null || (a.sib.bad > 0 && !(a.bad > 0)) || (a.sib.sc < 45 && (a.sc == null || a.sc >= 70)))) {
          var sPlat = a.sib.p === "android" ? "Android (Google Play)" : "iOS (App Store)";
          sibWarn = '<div style="margin-top:0.55rem;padding:0.55rem 0.7rem;background:#fef2f2;border:1px solid #fecaca;border-radius:6px;font-size:0.84rem;color:#991b1b;"><strong>Cross-platform warning:</strong> The ' + esc(sPlat) + ' version of this app scored <strong>' + esc(a.sib.sc) + '/100</strong>' + (a.sib.bad > 0 ? ' with <strong>' + esc(a.sib.bad) + ' verified harmful ad' + (a.sib.bad === 1 ? '' : 's') + '</strong>' : '') + ' — treat with caution until both platforms finish full ad checks.</div>';
        }
        var crExplain = isUnderReview(a)
          ? 'under human lab review (omitted from combined score)'
          : (a.cr_sc == null
            ? 'pending'
            : (a.bad > 0
              ? (esc(a.cr_sc) + '/100 — ' + a.bad + ' verified adult ad' + (a.bad > 1 ? 's' : '') + ' cap this score')
              : (esc(a.cr_sc) + '/100 — 0 harmful ads caught')));
        var cpExplain = a.cp_sc == null
          ? 'pending'
          : (esc(a.cp_sc) + '/100' + (Array.isArray(a.coppa) && a.coppa.length ? (' — ' + a.coppa.length + ' verified COPPA privacy failure' + (a.coppa.length > 1 ? 's' : '')) : ''));
        var whyScore = a.sc != null
          ? ((isUnderReview(a) || isPrivacyOnly(a))
            ? '<div style="margin-top:0.45rem;font-size:0.82rem;color:#334155;"><strong>Why ' + esc(a.sc) + '*/100 (Privacy-only)?</strong> Ad Safety is ' + crExplain + '; score reflects Kids’ Privacy / COPPA (' + cpExplain + ').</div>'
            : '<div style="margin-top:0.45rem;font-size:0.82rem;color:#334155;"><strong>Why ' + esc(a.sc) + '/100?</strong> 55% Ad Safety (' + crExplain + ') + 45% Kids’ Privacy / COPPA (' + cpExplain + ').</div>')
          : '';
        var fireNote = (a.p === "ios" && (!a.sib || a.sib.sc == null))
          ? '<div style="margin-top:0.45rem;font-size:0.8rem;color:#92400e;background:#fffbeb;padding:0.4rem 0.55rem;border-radius:5px;border:1px solid #fde68a;"><strong>Using an Amazon Fire Tablet?</strong> No Android/Fire test exists yet—because this iOS version ' + (a.bad > 0 || (a.sc != null && a.sc < 50) ? 'failed safety checks, treat it as unsafe on Fire Tablets until tested.' : 'is still under review, monitor carefully in <em>Amazon Parent Dashboard</em>.') + '</div>'
          : '<div style="margin-top:0.45rem;font-size:0.8rem;color:#475569;"><strong>Using an Amazon Fire Tablet?</strong> Fire OS runs Android-based apps; check the Android score as an early warning and manage access in <em>Amazon Parent Dashboard</em>.</div>';
        var saferAltsHtml = "";
        if (!a.safe && DATA && Array.isArray(DATA.apps)) {
          var sameGenre = String(a.genre || "").toLowerCase();
          var stopW = { kids: 1, kid: 1, game: 1, games: 1, free: 1, fun: 1, for: 1, the: 1, and: 1, app: 1, baby: 1, play: 1 };
          var titleWords = String(a.n || "").toLowerCase().split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 4 && !stopW[w]; });
          function kwScore(x) {
            var xn = String(x.n || "").toLowerCase();
            var hits = 0;
            for (var k = 0; k < titleWords.length; k++) {
              if (xn.indexOf(titleWords[k]) >= 0) hits++;
            }
            if (sameGenre === "music" && /piano|music|xylo|song|drum|melod|lullab|sing/.test(xn)) hits += 2;
            return hits;
          }
          var safeSameP = DATA.apps.filter(function (x) { return !(x.id === a.id && x.p === a.p) && x.safe && x.p === a.p; });
          safeSameP.sort(function (u, v) { return (kwScore(v) - kwScore(u)) || ((v.sc || 0) - (u.sc || 0)); });
          var kwClean = DATA.apps.filter(function (x) {
            return !(x.id === a.id && x.p === a.p) && !x.safe && !isUnderReview(x) && x.p === a.p && x.tier === "clean_so_far" && (x.sc || 0) >= 70 && kwScore(x) > 0;
          });
          kwClean.sort(function (u, v) { return (kwScore(v) - kwScore(u)) || ((v.sc || 0) - (u.sc || 0)); });
          var topAlts = [];
          if (safeSameP.length) topAlts.push(safeSameP[0]);
          if (kwClean.length) topAlts.push(kwClean[0]);
          if (safeSameP.length > 1 && topAlts.length < 3) topAlts.push(safeSameP[1]);
          if (kwClean.length > 1 && topAlts.length < 3) topAlts.push(kwClean[1]);
          if (topAlts.length < 3) {
            var fallback = DATA.apps.filter(function (x) {
              return !(x.id === a.id && x.p === a.p) && x.p === a.p && (x.safe || (!isUnderReview(x) && x.tier === "clean_so_far" && (x.sc || 0) >= 70)) && topAlts.indexOf(x) < 0;
            });
            fallback.sort(function (u, v) {
              var uG = (sameGenre && String(u.genre || "").toLowerCase() === sameGenre) ? 0 : 1;
              var vG = (sameGenre && String(v.genre || "").toLowerCase() === sameGenre) ? 0 : 1;
              return (uG - vG) || ((v.sc || 0) - (u.sc || 0));
            });
            while (topAlts.length < 3 && fallback.length) topAlts.push(fallback.shift());
          }
          var certList = topAlts.filter(function (x) { return x.safe; });
          var cleanList = topAlts.filter(function (x) { return !x.safe; });
          var fmtAlt = function (x) {
            var devBit = x.dev ? (" by " + x.dev) : "";
            var rvCaveat = (x.safe && String(x.dev || "").toLowerCase().indexOf("rv appstudios") >= 0) ? " — exact title only" : "";
            return '<a href="app-stores.html?app=' + encodeURIComponent(x.p + ":" + x.id) + '" style="color:#065f46;font-weight:700;">' + esc(x.n) + '</a>' +
              (devBit ? '<span style="color:#334155;">' + esc(devBit) + '</span>' : '') +
              ' <span style="color:#475569;">(' + esc((x.safe ? "KidAdLens Verified Safe" : "Clean so far, not yet certified") + rvCaveat) + ')</span>';
          };
          var noGenreSafeNote = (sameGenre === "music" && certList.length && !certList.some(function (x) { return kwScore(x) > 0; }))
            ? '<div style="margin-bottom:0.25rem;color:#334155;"><em>No music/piano game is Certified Safe yet; closest clean-so-far music title &amp; other Verified Safe games:</em></div>'
            : '';
          if (certList.length || cleanList.length) {
            saferAltsHtml = '<div style="margin-top:0.55rem;padding:0.55rem 0.7rem;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:6px;font-size:0.82rem;color:#14532d;">' +
              noGenreSafeNote +
              (certList.length ? '<div><strong>KidAdLens Verified Safe (' + (a.p === "ios" ? "iOS" : "Android") + '):</strong> ' + certList.map(fmtAlt).join(" · ") + '</div>' : '<div><strong>No certified ' + (a.p === "ios" ? "iPhone/iPad" : "Android") + ' Safe Apps yet.</strong></div>') +
              (cleanList.length ? '<div style="margin-top:0.25rem;color:#334155;"><strong>Clean so far (not yet certified):</strong> ' + cleanList.map(fmtAlt).join(" · ") + '</div>' : '') +
              '</div>';
          }
        }
        var topCtas = (!a.safe)
          ? '<div class="kl-btn-row" style="margin-top:0.65rem;">' +
              '<a class="kl-btn-gold" href="safe-apps.html">Try Verified Safe Kids’ Apps Instead →</a>' +
              '<a class="kl-btn-ghost" href="report.html?app=' + encodeURIComponent(a.n || a.id) + '&platform=' + encodeURIComponent(a.p || "") + '">Take Action / Report →</a>' +
            '</div>'
          : '';
        return '<div class="as-dr-section" style="background:' + vBg + ';border:1px solid ' + vBd + ';border-left:4px solid ' + vBd + ';border-radius:8px;padding:0.85rem 0.95rem;margin-bottom:0.85rem;">' +
          '<div style="font-weight:800;font-size:1rem;color:#111214;">' + esc(vHead) + '</div>' +
          '<p style="margin:0.25rem 0 0;font-size:0.88rem;color:#1e293b;">' + esc(vCopy) + '</p>' +
          whyScore + sibWarn + saferAltsHtml + fireNote + topCtas +
        '</div>';
      })() +
      '<div class="as-dr-section">' +
        '<h4>Store Profile</h4>' +
        '<dl class="as-dr-kv">' +
          '<div><dt>Audience Reach</dt><dd>' + esc(a.aud_f) + '</dd></div>' +
          '<div><dt>Store ID</dt><dd><code>' + esc(a.id) + '</code></dd></div>' +
          '<div><dt>Ad &amp; Tracking Tools</dt><dd>' + esc(a.sdks) + ' third-party ad &amp; tracking tools built in</dd></div>' +
        '</dl>' +
      '</div>' +
      cardsHtml +
      coppaHtml +
      kiHtml +
      (a.sc == null
        ? '<p class="kl-note-caption">Queued in our 1,000-app audit—grey tiles update automatically as new runs complete.</p>'
        : '') +
      '<div class="kl-btn-row kl-mt-1">' +
        '<a class="kl-btn-gold" href="report.html?app=' + encodeURIComponent(a.n || a.id) + '&platform=' + encodeURIComponent(a.p || "") + '">Report an Ad in This App →</a>' +
        '<a class="kl-btn-ghost" href="safe-apps.html' + (!a.safe && a.genre ? ('?genre=' + encodeURIComponent(a.genre)) : '') + '">' + (!a.safe && a.genre ? ('See Safer ' + esc(a.genre) + ' &amp; Kids’ Apps →') : 'See Safe Apps →') + '</a>' +
      '</div>';

    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
  }

  function closeDrawer() {
    var drawer = document.getElementById("as-drawer");
    if (!drawer) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
  }

  
  function renderDirectory() {
    var tbody = document.getElementById("as-dir-tbody");
    var moreBtn = document.getElementById("as-dir-more");
    var subEl = document.getElementById("as-dir-sub");
    if (!tbody || !DATA) return;

    var rows = (DATA.apps || []).filter(function (a) {
      if (STATE.store !== "both" && a.p !== STATE.store) return false;
      return matchesFilter(a);
    });

    rows.sort(function (a, b) {
      if (STATE.sort === "score_asc") {
        var sa = activeScore(a), sb = activeScore(b);
        if (sa == null && sb == null) return b.aud - a.aud;
        if (sa == null) return 1;
        if (sb == null) return -1;
        return sa - sb || b.aud - a.aud;
      }
      if (STATE.sort === "score_desc") {
        var sa2 = activeScore(a), sb2 = activeScore(b);
        if (sa2 == null && sb2 == null) return b.aud - a.aud;
        if (sa2 == null) return 1;
        if (sb2 == null) return -1;
        return sb2 - sa2 || b.aud - a.aud;
      }
      if (STATE.sort === "ads checked") {
        return (b.rev - a.rev) || (b.bad - a.bad) || (b.aud - a.aud);
      }
      if (STATE.sort === "sdks") {
        return (b.sdks - a.sdks) || (b.aud - a.aud);
      }
      if (STATE.store === "both") {
        var pa = Number(a.aud_pct || 0), pb = Number(b.aud_pct || 0);
        if (pb !== pa) return pb - pa;
        return (b.aud - a.aud) || (a.rk - b.rk);
      }
      return (b.aud - a.aud) || (a.rk - b.rk);
    });

    var shown = rows.slice(0, STATE.dirLimit);
    if (subEl) {
      subEl.textContent = "Showing " + shown.length + " of " + rows.length + " matching apps. Click any row or treemap tile to open its full audit record.";
    }

    if (!shown.length) {
      tbody.innerHTML = '<tr><td colspan="7" style="color:var(--ink-subtle);">No apps match these filters.</td></tr>';
      if (moreBtn) { moreBtn.hidden = true; moreBtn.style.display = "none"; }
      return;
    }

    function scoreChip(val, tierId) {
      var tObj = TIER_MAP[tierId] || TIER_MAP.unscored;
      if (val == null) return '<span class="as-dir-chip is-grey" title="Ads or privacy signals not yet tested">Pending</span>';
      return '<span class="as-dir-chip" style="background:' + esc(tObj.fill) + ';border-color:' + esc(tObj.border) + ';color:' + esc(tObj.text) + ';">' + esc(val) + '</span>';
    }

    tbody.innerHTML = shown.map(function (a) {
      var ico = a.ico
        ? '<img class="as-dir-ico" src="' + esc(a.ico) + '" alt="" loading="lazy" />'
        : '<span class="as-dir-ico as-tile-mono">' + esc((a.n || "?").slice(0, 1)) + '</span>';
      return (
        '<tr class="as-dir-row" data-uid="' + esc(appUid(a)) + '" tabindex="0">' +
          '<td>' +
            '<div class="as-dir-app">' +
              ico +
              '<div><strong>' + esc(a.n) + '</strong><span>' + esc(a.dev || a.id) + ' · ' + esc(a.age) + '</span></div>' +
            '</div>' +
          '</td>' +
          '<td><span class="as-store-tag is-' + esc(a.p) + '">' + (a.p === "android" ? "Google Play" : "App Store") + '</span></td>' +
          '<td class="kl-num">' + esc(a.aud_s) + '</td>' +
          '<td>' + (isUnderReview(a) ? '<span class="as-dir-chip" style="background:#fef3c7;color:#92400e;border-color:#fde68a;" title="Privacy-only score while flagged ads await human verification">' + (a.sc != null ? esc(a.sc) + '* (Rev)' : 'Under review') + '</span>' : (isPrivacyOnly(a) ? '<span class="as-dir-chip kl-as-score-pending" style="background:#e2e8f0;color:#1e293b;border-color:#94a3b8;" title="Privacy-only score (ad checks pending)">' + esc(a.sc) + '* (Privacy)</span>' : scoreChip(a.sc, a.tier))) + '</td>' +
          '<td>' + (isUnderReview(a) ? '<span class="as-dir-chip" style="background:#fef3c7;color:#92400e;border-color:#fde68a;" title="Flagged ads awaiting human lab verification">Under review</span>' : (a.cr_sc == null ? '<span class="as-dir-chip" style="background:#e2e8f0;color:#334155;" title="Ad tests not yet complete">Ads pending</span>' : scoreChip(a.cr_sc, a.cr_tier))) + '</td>' +
          '<td>' + scoreChip(a.cp_sc, a.cp_tier) + '</td>' +
          '<td style="font-size:0.84rem;color:var(--ink-muted);">' + esc(a.st) + '</td>' +
        '</tr>'
      );
    }).join("");

    if (moreBtn) {
      if (rows.length > shown.length) {
        moreBtn.hidden = false; moreBtn.style.display = "";
        moreBtn.textContent = "Show 60 more (" + (rows.length - shown.length) + " remaining)";
      } else {
        moreBtn.hidden = true;
      }
    }
  }

  
  function renderAll() {
    if (!DATA) return;
    renderStoreCard("as-card-android", "google_play");
    renderStoreCard("as-card-ios", "apple_app_store");
    renderTierLegend();

    var grid = document.getElementById("as-stage-grid");
    var pAnd = document.getElementById("as-panel-android");
    var pIos = document.getElementById("as-panel-ios");
    if (grid) grid.classList.toggle("is-single", STATE.store !== "both");
    if (pAnd) pAnd.hidden = STATE.store === "ios";
    if (pIos) pIos.hidden = STATE.store === "android";

    var qTrim = String(STATE.query || "").trim();
    var scBox = document.getElementById("as-scorecards");
    var instBox = document.getElementById("as-search-instant");
    if (scBox) scBox.hidden = Boolean(qTrim);
    if (instBox) {
      if (qTrim) {
        var hits = (DATA.apps || []).filter(matchesFilter).slice(0, 8);
        instBox.hidden = false;
        instBox.innerHTML = hits.length
          ? ('<strong>' + hits.length + (hits.length === 8 ? '+' : '') + ' matching audited app' + (hits.length === 1 ? '' : 's') + ':</strong> ' +
              hits.map(function (h) {
                var pLbl = h.p === "ios" ? "iOS" : "Android";
                var scLbl = isUnderReview(h) ? "Under review" : (h.sc != null ? (h.sc + "/100") : "Queued");
                return '<button type="button" class="as-inst-chip" data-open-uid="' + esc(appUid(h)) + '">' + esc(h.n) + ' (' + pLbl + ' · ' + scLbl + ')</button>';
              }).join(" "))
          : '<span>No audited apps match “' + esc(qTrim) + '” — <a href="report.html?mode=request&app=' + encodeURIComponent(qTrim) + '">request a free CU Boulder audit →</a></span>';
        instBox.querySelectorAll("[data-open-uid]").forEach(function (b) {
          b.addEventListener("click", function () {
            var aObj = APP_BY_UID[b.getAttribute("data-open-uid")];
            if (aObj) openDrawer(aObj);
          });
        });
      } else {
        instBox.hidden = true;
        instBox.innerHTML = "";
      }
    }
    if (STATE.store !== "ios") renderStoreTreemap("as-map-android", "as-count-android", "android");
    if (STATE.store !== "android") renderStoreTreemap("as-map-ios", "as-count-ios", "ios");
    renderDirectory();
  }

  function bindControls() {
    document.querySelectorAll("#as-metric-pills .kl-seg").forEach(function (btn) {
      btn.addEventListener("click", function () {
        STATE.metric = btn.getAttribute("data-metric") || "overall";
        document.querySelectorAll("#as-metric-pills .kl-seg").forEach(function (b) { b.classList.remove("is-active"); });
        btn.classList.add("is-active");
        renderAll();
      });
    });

    document.querySelectorAll("#as-store-pills .kl-seg").forEach(function (btn) {
      btn.addEventListener("click", function () {
        STATE.store = btn.getAttribute("data-store") || "both";
        document.querySelectorAll("#as-store-pills .kl-seg").forEach(function (b) { b.classList.remove("is-active"); });
        btn.classList.add("is-active");
        renderAll();
      });
    });

    document.querySelectorAll("#as-scale-pills .kl-seg").forEach(function (btn) {
      btn.addEventListener("click", function () {
        STATE.scale = btn.getAttribute("data-scale") || "sqrt";
        document.querySelectorAll("#as-scale-pills .kl-seg").forEach(function (b) { b.classList.remove("is-active"); });
        btn.classList.add("is-active");
        renderAll();
      });
    });

    var searchEl = document.getElementById("as-search");
    if (searchEl) {
      searchEl.addEventListener("input", function () {
        STATE.query = String(searchEl.value || "").trim().toLowerCase();
        STATE.dirLimit = 40;
        renderAll();
      });
    }

    var sortEl = document.getElementById("as-sort");
    if (sortEl) {
      sortEl.addEventListener("change", function () {
        STATE.sort = sortEl.value || "audience";
        renderDirectory();
      });
    }

    var moreBtn = document.getElementById("as-dir-more");
    if (moreBtn) {
      moreBtn.addEventListener("click", function () {
        STATE.dirLimit += 60;
        renderDirectory();
      });
    }

    var stage = document.getElementById("as-stage-grid");
    if (stage) {
      stage.addEventListener("mousemove", function (e) {
        var tile = e.target.closest(".as-tile[data-uid]");
        if (!tile) { hideHoverCard(); return; }
        var a = APP_BY_UID[tile.getAttribute("data-uid")];
        if (a) showHoverCard(a, e.clientX, e.clientY);
      });
      stage.addEventListener("mouseleave", hideHoverCard);
      stage.addEventListener("click", function (e) {
        var tile = e.target.closest(".as-tile[data-uid]");
        if (!tile) return;
        var a = APP_BY_UID[tile.getAttribute("data-uid")];
        if (a) openDrawer(a);
      });
    }

    var tbody = document.getElementById("as-dir-tbody");
    if (tbody) {
      tbody.addEventListener("click", function (e) {
        var tr = e.target.closest("tr.as-dir-row[data-uid]");
        if (!tr) return;
        var a = APP_BY_UID[tr.getAttribute("data-uid")];
        if (a) openDrawer(a);
      });
      tbody.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" && e.key !== " ") return;
        var tr = e.target.closest("tr.as-dir-row[data-uid]");
        if (!tr) return;
        e.preventDefault();
        var a = APP_BY_UID[tr.getAttribute("data-uid")];
        if (a) openDrawer(a);
      });
    }

    var closeBtn = document.getElementById("as-drawer-close");
    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { hideHoverCard(); closeDrawer(); }
    });

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (!DATA) return;
        if (STATE.store !== "ios") renderStoreTreemap("as-map-android", "as-count-android", "android");
        if (STATE.store !== "android") renderStoreTreemap("as-map-ios", "as-count-ios", "ios");
      }, 160);
    });
  }

  fetch("data/app_stores.json", { cache: "no-store" })
    .then(function (r) { return r.json(); })
    .then(function (doc) {
      DATA = doc;
      (doc.tiers || []).forEach(function (t) { TIER_MAP[t.id] = t; });
      (doc.apps || []).forEach(function (a) { APP_BY_UID[appUid(a)] = a; });
      var pAndBtn = document.getElementById("as-pill-android");
      var pIosBtn = document.getElementById("as-pill-ios");
      if (pAndBtn && doc.stores && doc.stores.google_play) {
        pAndBtn.textContent = "Google Play (" + Number(doc.stores.google_play.apps_total || 0) + ")";
      }
      if (pIosBtn && doc.stores && doc.stores.apple_app_store) {
        pIosBtn.textContent = "Apple App Store (" + Number(doc.stores.apple_app_store.apps_total || 0) + ")";
      }
      bindControls();
      try {
        var qs = new URLSearchParams(window.location.search);
        var storeParam = (qs.get("store") || "").trim().toLowerCase();
        var tierParam = (qs.get("tier") || "").trim().toLowerCase();
        if (storeParam === "ios" || storeParam === "android") {
          STATE.store = storeParam;
          document.querySelectorAll("[data-store]").forEach(function (b) {
            var act = b.getAttribute("data-store") === storeParam;
            b.classList.toggle("is-active", act);
            b.setAttribute("aria-pressed", act ? "true" : "false");
          });
        }
        if (tierParam && TIER_MAP[tierParam]) {
          STATE.tier = tierParam;
          document.querySelectorAll("[data-tier]").forEach(function (b) {
            var act = b.getAttribute("data-tier") === tierParam;
            b.classList.toggle("is-active", act);
            b.setAttribute("aria-pressed", act ? "true" : "false");
          });
        }
        var qParam = (qs.get("q") || "").trim();
        var appParam = (qs.get("app") || "").trim();
        if (qParam) {
          STATE.query = qParam.toLowerCase();
          var sEl = document.getElementById("as-search");
          if (sEl) sEl.value = qParam;
        
            setTimeout(function () { var dir = document.getElementById("as-directory") || document.getElementById("as-dir-tbody"); if (dir) dir.scrollIntoView({ behavior: "smooth", block: "start" }); }, 250);
          }
        renderAll();
        if (appParam) {
          var targetApp = APP_BY_UID[appParam] || (doc.apps || []).find(function (x) {
            return String(x.id || "").toLowerCase() === appParam.toLowerCase();
          });
          if (targetApp) openDrawer(targetApp);
        }
      } catch (_e) {
        renderAll();
      }
    })
    .catch(function () {
      var g = document.getElementById("as-stage-grid");
      if (g) g.innerHTML = '<p style="color:#b42318;">Unable to load App Stores ecosystem dataset right now.</p>';
    });
})();
