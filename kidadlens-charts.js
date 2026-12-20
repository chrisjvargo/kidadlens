
(function () {
  "use strict";

  var PRIVACY_FOOT =
    "Source: KidAdLens, University of Colorado Boulder (CMDI / APRD) · Snapshot v2026-12-20 (Nov 2025–Dec 2026) · No individual impression data released.";

  var APA_CITE =
    "Vargo, C. J., & Rahman, M. S. (2026). KidAdLens Public Children’s Advertising & COPPA Audit Datasets (Version 2026-12-20) [Data set]. University of Colorado Boulder, College of Communication, Media, Design and Information. https://chrisjvargo.com/kidadlens/datasets.html (CC BY 4.0)";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtNum(n) {
    if (n == null || isNaN(Number(n))) return "—";
    return Number(n).toLocaleString("en-US");
  }

  function fmtUsd(n) {
    if (n == null || isNaN(Number(n))) return "—";
    return "$" + Number(n).toFixed(2);
  }

  function toCsv(headers, rows) {
    var lines = [headers.join(",")];
    rows.forEach(function (r) {
      lines.push(
        r
          .map(function (v) {
            var s = String(v == null ? "" : v);
            return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
          })
          .join(",")
      );
    });
    return lines.join("\n") + "\n";
  }

  function triggerDownload(filename, blob) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 150);
  }

  function buildStandaloneSvg(cfg) {
    var W = 820;
    var headerH = 92;
    var bodyH = cfg.svgHeight || 260;
    var footerH = 44;
    var H = headerH + bodyH + footerH;
    var displayFont = "'Roboto Condensed', 'Helvetica Neue', Helvetica, Arial, sans-serif";
    var font = "'Roboto', 'Helvetica Neue', Helvetica, Arial, sans-serif";
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      W +
      " " +
      H +
      '" width="' +
      W +
      '" height="' +
      H +
      '" role="img" aria-label="' +
      esc(cfg.title) +
      '">' +
      '<rect width="' +
      W +
      '" height="' +
      H +
      '" fill="#ffffff" rx="4" />' +
      '<rect x="0" y="0" width="' +
      W +
      '" height="4" fill="#cfb87c" />' +
      '<text x="28" y="34" font-family="' +
      font +
      '" font-size="11" font-weight="700" letter-spacing="1.1" fill="#8d7334">' +
      esc(cfg.eyebrow.toUpperCase()) +
      "</text>" +
      '<text x="28" y="60" font-family="' +
      displayFont +
      '" font-size="21" font-weight="700" fill="#111111">' +
      esc(cfg.title) +
      "</text>" +
      '<text x="28" y="80" font-family="' +
      font +
      '" font-size="13" fill="#565a5c">' +
      esc(cfg.subtitle) +
      "</text>" +
      '<g transform="translate(0,' +
      headerH +
      ')">' +
      cfg.innerSvg +
      "</g>" +
      '<line x1="28" y1="' +
      (headerH + bodyH + 6) +
      '" x2="' +
      (W - 28) +
      '" y2="' +
      (headerH + bodyH + 6) +
      '" stroke="#d8d8d8" stroke-width="1" />' +
      '<text x="28" y="' +
      (headerH + bodyH + 28) +
      '" font-family="' +
      font +
      '" font-size="11.5" fill="#565a5c">' +
      esc(PRIVACY_FOOT) +
      "</text>" +
      "</svg>"
    );
  }

  function downloadPngFromSvg(filename, svgStr) {
    var scale = 2;
    var mW = svgStr.match(/width="(\d+)"/);
    var mH = svgStr.match(/height="(\d+)"/);
    var w = mW ? Number(mW[1]) : 820;
    var h = mH ? Number(mH[1]) : 400;
    var blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var img = new Image();
    img.onload = function () {
      var canvas = document.createElement("canvas");
      canvas.width = w * scale;
      canvas.height = h * scale;
      var ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      canvas.toBlob(function (pngBlob) {
        if (pngBlob) triggerDownload(filename, pngBlob);
      }, "image/png");
    };
    img.src = url;
  }

  function renderChartCard(container, cfg) {
    var cardId = cfg.id;
    var font = "-apple-system, BlinkMacSystemFont, 'Inter', 'Helvetica Neue', Arial, sans-serif";
    var inlineSvg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 ' +
      cfg.svgHeight +
      '" class="kl-chart-svg" role="img" aria-labelledby="' +
      cardId +
      '-title ' +
      cardId +
      '-desc">' +
      '<title id="' +
      cardId +
      '-title">' +
      esc(cfg.title) +
      "</title>" +
      '<desc id="' +
      cardId +
      '-desc">' +
      esc(cfg.subtitle) +
      "</desc>" +
      cfg.innerSvg +
      "</svg>";

    var fullSvg = buildStandaloneSvg(cfg);
    var csvText = toCsv(cfg.csvHeaders, cfg.csvRows);

    container.className = "kl-chart-card";
    container.id = cardId;
    container.setAttribute("data-chart-id", cardId);
    container.innerHTML =
      '<div class="kl-chart-head">' +
      '<span class="kl-eyebrow" style="margin-bottom:0.25rem;">' +
      esc(cfg.eyebrow) +
      "</span>" +
      '<h3 class="kl-chart-title">' +
      esc(cfg.title) +
      "</h3>" +
      '<p class="kl-chart-sub">' +
      esc(cfg.subtitle) +
      "</p>" +
      "</div>" +
      '<div class="kl-chart-body">' +
      inlineSvg +
      "</div>" +
      '<div class="kl-chart-foot">' +
      '<p class="kl-chart-source">' +
      esc(cfg.sourceNote || PRIVACY_FOOT) +
      "</p>" +
      '<div class="kl-chart-tray" role="group" aria-label="Download and cite chart">' +
      '<button type="button" class="kl-tray-btn" data-action="png">PNG (2×)</button>' +
      '<button type="button" class="kl-tray-btn" data-action="svg">SVG</button>' +
      '<button type="button" class="kl-tray-btn" data-action="csv">CSV</button>' +
      '<button type="button" class="kl-tray-btn" data-action="cite">Copy Cite</button>' +
      '<button type="button" class="kl-tray-btn" data-action="share">Share</button>' +
      "</div>" +
      "</div>" +
      '<div class="kl-chart-toast" aria-live="polite" hidden></div>';

    var toast = container.querySelector(".kl-chart-toast");
    function flash(msg) {
      if (!toast) return;
      toast.textContent = msg;
      toast.hidden = false;
      clearTimeout(toast._t);
      toast._t = setTimeout(function () {
        toast.hidden = true;
      }, 2400);
    }

    container.querySelector('[data-action="png"]').addEventListener("click", function () {
      downloadPngFromSvg(cardId + "-kidadlens.png", fullSvg);
      flash("Downloaded publication PNG (2× retina) with CU Boulder source footer.");
    });
    container.querySelector('[data-action="svg"]').addEventListener("click", function () {
      triggerDownload(cardId + "-kidadlens.svg", new Blob([fullSvg], { type: "image/svg+xml;charset=utf-8" }));
      flash("Downloaded vector SVG.");
    });
    container.querySelector('[data-action="csv"]').addEventListener("click", function () {
      triggerDownload(cardId + "-kidadlens.csv", new Blob([csvText], { type: "text/csv;charset=utf-8" }));
      flash("Downloaded aggregate CSV (no individual impression rows).");
    });
    container.querySelector('[data-action="cite"]').addEventListener("click", function () {
      var cite = APA_CITE + " [" + cfg.title + "]";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cite).then(function () {
          flash("Copied APA citation to clipboard.");
        });
      } else {
        flash(cite);
      }
    });
    container.querySelector('[data-action="share"]').addEventListener("click", function () {
      var shareUrl = window.location.origin + window.location.pathname + "#" + cardId;
      if (navigator.share) {
        navigator.share({ title: cfg.title, text: cfg.subtitle, url: shareUrl }).catch(function () {});
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).then(function () {
          flash("Copied direct chart link.");
        });
      }
    });
  }

  function buildHorizontalBarsSvg(items, maxVal, formatVal) {
    var font = "'Roboto', 'Helvetica Neue', Helvetica, Arial, sans-serif";
    var labelX = 28;
    var barX = 335;
    var barMaxW = 365;
    var rowH = 44;
    var topPad = 14;
    var parts = [];
    items.forEach(function (it, idx) {
      var y = topPad + idx * rowH;
      var w = maxVal > 0 ? Math.max(6, Math.round((it.value / maxVal) * barMaxW)) : 6;
      parts.push(
        '<text x="' +
          labelX +
          '" y="' +
          (y + 18) +
          '" font-family="' +
          font +
          '" font-size="13.5" font-weight="700" fill="#111111">' +
          esc(it.label) +
          "</text>" +
          (it.sub
            ? '<text x="' +
              labelX +
              '" y="' +
              (y + 33) +
              '" font-family="' +
              font +
              '" font-size="11" fill="#565a5c">' +
              esc(it.sub) +
              "</text>"
            : "") +
          '<rect x="' +
          barX +
          '" y="' +
          (y + 5) +
          '" width="' +
          barMaxW +
          '" height="24" rx="3" fill="#f2f2f2" />' +
          '<rect x="' +
          barX +
          '" y="' +
          (y + 5) +
          '" width="' +
          w +
          '" height="24" rx="3" fill="' +
          it.color +
          '" />' +
          '<text x="' +
          (barX + w + 10) +
          '" y="' +
          (y + 22) +
          '" font-family="' +
          font +
          '" font-size="13.5" font-weight="700" fill="#111111">' +
          esc(formatVal(it.value, it)) +
          "</text>"
      );
    });
    return { svg: parts.join(""), height: topPad + items.length * rowH + 14 };
  }

  function renderCpmParadox(el, econ) {
    var hm = (econ && econ.headline_metrics) || {};
    var nets = (econ && econ.by_network) || [];
    var saNet = nets.find(function (n) { return String(n.network || "").toLowerCase().indexOf("superawesome") >= 0; }) || {};
    var saBids = Number(saNet.bid_count || 155);
    var safe = Number(hm.child_safe_superawesome_avg_cpm_usd || saNet.avg_cpm_usd || 10.72);
    var overall = Number(hm.overall_avg_cpm_usd || 6.30);
    var median = Number(hm.overall_median_cpm_usd || 4.57);
    var gamb = Number(hm.gambling_advertiser_avg_cpm_usd || 0.76);
    var vgAvg = Number(hm.verified_gambling_ledger_avg_cpm_usd || 6.82);
    var vgMed = Number(hm.verified_gambling_ledger_median_cpm_usd || 1.24);
    var vgN = Number(hm.verified_gambling_ledger_n || 382);
    var totalBids = Number(hm.total_real_bids_analyzed || 1024);
    var ssShare = ((100 * 947) / Math.max(1, totalBids)).toFixed(1);
    var floors = Number(hm.static_waterfall_floors_excluded || 3555);
    var items = [
      { label: "Kid-Safe Contextual (SuperAwesome)", sub: "Zero child tracking · n=" + fmtNum(saBids) + " (Subway Surfers, med $13.87)", value: safe, color: "#065f46" },
      { label: "All Kids’ Game Bids (Mean CPM)", sub: fmtNum(totalBids) + " bids · med " + fmtUsd(median) + " · " + ssShare + "% Subway Surfers", value: overall, color: "#111111" },
      { label: "Verified Gambling Ledger (Mean)", sub: "n=" + fmtNum(vgN) + " priced gambling bids (med " + fmtUsd(vgMed) + ")", value: vgAvg, color: "#b45309" },
      { label: "Gambling Open-Exchange Subsample", sub: "n=15 open-exchange bids (excl. 4 Sezzle loan bids)", value: gamb, color: "#b71c1c" },
    ];
    var built = buildHorizontalBarsSvg(items, Math.max(safe, overall) * 1.15, function (v) {
      return fmtUsd(v) + " CPM";
    });
    renderChartCard(el, {
      id: "chart-cpm-paradox",
      eyebrow: "The Kids’ Ad Economy · Real Auction Telemetry",
      title: "Kid-safe SuperAwesome bids (" + fmtUsd(safe) + ") vs. " + fmtUsd(overall) + " all-bid & " + fmtUsd(vgAvg) + " gambling averages",
      subtitle: "Average winning auction bid (USD CPM) across " + fmtNum(totalBids) + " real bids (" + fmtNum(floors) + " static floors excluded; Subway Surfers = " + ssShare + "% of all bids). In this single-app Subway Surfers benchmark, SuperAwesome (n=" + fmtNum(saBids) + ") clears at 0.98× (95% CI 0.88–1.08×) vs. behavioral peers; " + fmtUsd(gamb) + " reflects the n=15 open-exchange subsample.",
      innerSvg: built.svg,
      svgHeight: built.height,
      csvHeaders: ["segment", "detail", "cpm_usd"],
      csvRows: items.map(function (i) {
        return [i.label, i.sub, i.value.toFixed(2)];
      }),
    });
  }

  function renderFailureModes(el, net) {
    var sum = (net && net.summary) || {};
    var cbf = sum.chains_by_fault || {};
    var obf = sum.occurrences_by_fault || {};
    var ignored = Number(cbf.ignored_by_exchange_dsp || 60);
    var override = Number(cbf.false_flag_and_mediation_override || 10);
    var appOff = Number(cbf.false_or_missing_flag_by_app || 2);
    var total = Math.max(1, ignored + override + appOff);
    var items = [
      {
        label: "Exchange / SDK v13 Safety-Switch Trap",
        sub: fmtNum(obf.ignored_by_exchange_dsp || 3730) + " verified deliveries · KI-001 (AppLovin)",
        value: ignored,
        color: "#b71c1c",
      },
      {
        label: "Adult Key / Mediation Override",
        sub: fmtNum(obf.false_flag_and_mediation_override || 235) + " verified deliveries · Mediation adult-key override (Unity / Kayzen)",
        value: override,
        color: "#8d7334",
      },
      {
        label: "App Child-Safety Flag Missing / OFF",
        sub: fmtNum(obf.false_or_missing_flag_by_app || 27) + " verified deliveries · App-side flag OFF (KI-003 & KI-002 apps)",
        value: appOff,
        color: "#0277bd",
      },
    ];
    var built = buildHorizontalBarsSvg(items, Math.max(ignored, override, appOff) * 1.15, function (v) {
      return fmtNum(v) + " paths (" + ((v / total) * 100).toFixed(1) + "%)";
    });
    var ignPct = Math.round((ignored / total) * 100);
    renderChartCard(el, {
      id: "chart-failure-modes",
      eyebrow: "COPPA Signal Forensics · Verified Fault Breakdown",
      title: "Where child protection broke across " + fmtNum(total) + " verified paths (replay coverage concentrated on AppLovin)",
      subtitle: "536/560 replay cards come from AppLovin MAX instrumentation—shares reflect lab replay coverage, not equal network exposure rates.",
      innerSvg: built.svg,
      svgHeight: built.height,
      csvHeaders: ["failure_mechanism", "context", "verified_paths", "share_pct"],
      csvRows: items.map(function (i) {
        return [i.label, i.sub, i.value, Number(((i.value / total) * 100).toFixed(1))];
      }),
    });
  }

  function renderStoreComparison(el, storesDoc) {
    var st = (storesDoc && storesDoc.stores) || {};
    var gp = st.google_play || {};
    var ap = st.apple_app_store || {};
    var items = [
      {
        label: "Google Play — Reach Share Scored",
        sub: fmtNum(gp.apps_scored || 427) + " of " + fmtNum(gp.apps_total || 490) + " core Android games (install-weighted)",
        value: Number(gp.scored_audience_pct || 99.2),
        unit: "pct",
        color: "#111111",
      },
      {
        label: "Apple App Store — Reach Share Scored",
        sub: fmtNum(ap.apps_scored || 140) + " of " + fmtNum(ap.apps_total || 305) + " core iOS games (rating-weighted)",
        value: Number(ap.scored_audience_pct || 86.0),
        unit: "pct",
        color: "#565a5c",
      },
      {
        label: "Google Play — Safety Score",
        sub: (gp.dual_lane_reach_pct != null ? Math.round(gp.dual_lane_reach_pct) + "% dual-lane · " : "") + fmtNum(gp.coppa_flagged_apps || 189) + " privacy flags · " + fmtNum(gp.confirmed_harmful_apps || 22) + " harmful",
        value: Number(gp.audience_weighted_score || 55),
        unit: "score",
        color: "#8d7334",
      },
      {
        label: "Apple App Store — Safety Score",
        sub: (ap.dual_lane_reach_pct != null ? Math.round(ap.dual_lane_reach_pct) + "% dual-lane" + (ap.dual_lane_weighted_score != null ? " (" + ap.dual_lane_weighted_score + "/100)" : "") + " · " + Math.round(ap.privacy_only_reach_pct || 0) + "% privacy-only" : fmtNum(ap.coppa_flagged_apps || 97) + " privacy flags"),
        value: Number(ap.audience_weighted_score || 61),
        unit: "score",
        color: "#b71c1c",
      },
    ];
    var built = buildHorizontalBarsSvg(items, 100, function (v, it) {
      return it.unit === "score" ? (Math.round(v) + " / 100") : (v.toFixed(1) + "%");
    });
    renderChartCard(el, {
      id: "chart-store-comparison",
      eyebrow: "App Store Ecosystem Health · Reach-Weighted Scores",
      title: "Google Play (" + Math.round(Number(gp.audience_weighted_score || 55)) + "/100) vs. Apple App Store (" + Math.round(Number(ap.audience_weighted_score || 61)) + "*/100 — " + Math.round(Number(ap.privacy_only_reach_pct || 92)) + "% privacy-only, ads untested)",
      subtitle: "Top 2 bars: % of store reach scored (installs on Android; ratings on iOS, never pooled raw). Bottom 2 bars: reach-weighted safety score (0–100; both ads & privacy tested: Android " + Math.round(Number(gp.dual_lane_weighted_score || 50)) + "/100 on " + Math.round(Number(gp.dual_lane_reach_pct || 60)) + "% reach vs. iOS " + Math.round(Number(ap.dual_lane_weighted_score || 18)) + "/100 on " + Math.round(Number(ap.dual_lane_reach_pct || 8)) + "% reach).",
      innerSvg: built.svg,
      svgHeight: built.height,
      csvHeaders: ["store_metric", "detail", "value", "unit"],
      csvRows: items.map(function (i) {
        return [i.label, i.sub, i.unit === "score" ? Math.round(i.value) : Number(i.value.toFixed(1)), i.unit === "score" ? "score_0_100" : "percent"];
      }),
    });
  }

  function renderColoradoTiers(el, prog) {
    var ov = (prog && prog.overall) || {};
    var kp = (prog && prog.kpis) || {};
    var covPct = Number(kp.co_kid_app_coverage_pct != null ? kp.co_kid_app_coverage_pct : (ov.co_kid_app_coverage_pct || 93.94));
    var dedupPct = Number(kp.memo_short_circuit_pct != null ? kp.memo_short_circuit_pct : (ov.memo_short_circuit_pct || 73.1));
    var percSkips = kp.perceptual_skips_live != null ? kp.perceptual_skips_live : (ov.perceptual_skips_live || 125160);
    var coppaDone = kp.coppa_code_investigations_done != null ? kp.coppa_code_investigations_done : (ov.coppa_code_investigations_done || 294);
    var items = [
      {
        label: "CO Install-Weighted Exposure Covered",
        sub: (function () {
          var _aud = Number(kp.co_apps_audited || ov.co_apps_audited || 1224);
          var _el = Math.max(1, Number(kp.co_apps_eligible || ov.co_apps_eligible || 3127));
          return "Install-weighted share (" + fmtNum(_aud) + " / " + fmtNum(_el) + " = " + ((100 * _aud) / _el).toFixed(1) + "% of eligible apps)";
        })(),
        value: Math.min(100, covPct),
        color: "#065f46",
      },
      {
        label: "Exact + Visual Dedup Efficiency",
        sub: fmtNum(percSkips) + " skips on CU hardware",
        value: Math.min(100, dedupPct),
        color: "#0277bd",
      },
      {
        label: "CO Install-Weighted Byte-Parity",
        sub: "CO install share @ wire parity (" + fmtNum(ov.apps_byte_verified_exhaustive || 1291) + " corpus)",
        value: Math.min(100, Number((prog && prog.co_coverage && prog.co_coverage.co_exposure_byte_parity_pct) || 63.5)),
        color: "#111111",
      },
      {
        label: "All-Corpus Deep COPPA Binary Audits",
        sub: fmtNum(coppaDone) + " of " + fmtNum((prog && prog.co_coverage && prog.co_coverage.active_corpus_evaluated) || 6744) + " evaluated apps (SDK audits)",
        value: Math.min(100, Math.round((coppaDone / Number((prog && prog.co_coverage && prog.co_coverage.active_corpus_evaluated) || 6744)) * 1000) / 10),
        color: "#8d7334",
      },
    ];
    var built = buildHorizontalBarsSvg(items, 100, function (v) {
      return v.toFixed(1) + "%";
    });
    renderChartCard(el, {
      id: "chart-colorado-tiers",
      eyebrow: "Colorado 3-Tier Coverage · CU Boulder Lab",
      title: "Deduplicated screening covers " + covPct.toFixed(1) + "% of Colorado kids’ installs on university hardware",
      subtitle: "Live audit milestones powered by open-weights multimodal review running strictly in Boulder.",
      innerSvg: built.svg,
      svgHeight: built.height,
      csvHeaders: ["metric", "detail", "percent"],
      csvRows: items.map(function (i) {
        return [i.label, i.sub, i.value];
      }),
    });
  }

  function renderThresholdPendingCard(container, cfg) {
    var cur = Math.max(0, Number(cfg.current || 0));
    var target = Math.max(1, Number(cfg.target || 1));
    var pct = Math.min(100, Math.round((cur / target) * 100));
    container.className = "kl-threshold-card";
    container.style.cssText =
      "border:1px solid #d4d7dc;border-left:4px solid #8d7334;border-radius:6px;background:#ffffff;padding:16px 18px;margin-top:14px;";
    container.innerHTML =
      '<div style="font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#6b541b;margin-bottom:4px;">' +
      esc(cfg.eyebrow || "Threshold-Gated Research Exhibit") +
      "</div>" +
      '<h3 style="margin:0 0 6px;font-size:16px;line-height:1.3;color:#111111;">' +
      esc(cfg.title || "") +
      "</h3>" +
      '<p style="margin:0 0 10px;font-size:13.5px;line-height:1.45;color:#4a4f55;">' +
      esc(cfg.note || "") +
      "</p>" +
      '<div style="display:flex;align-items:center;gap:12px;margin-bottom:8px;">' +
      '<div style="flex:1;height:8px;background:#eceef1;border-radius:4px;overflow:hidden;" role="progressbar" aria-valuenow="' +
      pct +
      '" aria-valuemin="0" aria-valuemax="100" aria-label="' +
      esc(cfg.progressLabel || "Evidence threshold progress") +
      '">' +
      '<div style="width:' +
      pct +
      '%;height:100%;background:#8d7334;"></div></div>' +
      '<span style="font-size:12.5px;font-weight:700;color:#111111;white-space:nowrap;">' +
      esc(cfg.progressText || fmtNum(cur) + " / " + fmtNum(target)) +
      "</span></div>" +
      '<p style="margin:0;font-size:11.5px;color:#565a5c;">' +
      esc(PRIVACY_FOOT) +
      "</p>";
  }

  function trimLabel(s, maxLen) {
    var txt = String(s || "").trim();
    if (txt.length <= maxLen) return txt;
    return txt.slice(0, Math.max(4, maxLen - 1)).trim() + "…";
  }

  function renderFrontierCpmSignals(el, fr) {
    if (!fr || !fr.bid_economics_expansion) return;
    var be = fr.bid_economics_expansion;
    var planes = be.planes || [];
    var items = [];
    planes.forEach(function (pl) {
      if (!pl || !pl.bid_count) return;
      var color = pl.plane === "in_app_mobile" ? "#111111" : (pl.plane === "web_companion" ? "#8d7334" : "#52565e");
      items.push({
        label: pl.plane_label || pl.plane,
        sub: fmtNum(pl.bid_count) + " bid" + (Number(pl.bid_count) === 1 ? "" : "s") + " · " + fmtNum(pl.distinct_targets) + " target" + (Number(pl.distinct_targets) === 1 ? "" : "s") + " · med " + fmtUsd(pl.median_cpm_usd),
        value: Number(pl.mean_cpm_usd || 0),
        color: color,
      });
      var byCf = pl.by_child_flag || {};
      if (pl.plane === "in_app_mobile") {
        if (byCf.child_on && byCf.child_on.n >= 5) {
          items.push({
            label: "In-App Mobile · Child Flag ON",
            sub: fmtNum(byCf.child_on.n) + " bids with COPPA / ARU child signal active",
            value: Number(byCf.child_on.mean_cpm_usd || 0),
            color: "#067647",
          });
        }
        if (byCf.omitted && byCf.omitted.n >= 5) {
          items.push({
            label: "In-App Mobile · Child Flag Omitted",
            sub: fmtNum(byCf.omitted.n) + " bids sent without an explicit child flag",
            value: Number(byCf.omitted.mean_cpm_usd || 0),
            color: "#b42318",
          });
        }
        if (byCf.child_off && byCf.child_off.n >= 5) {
          items.push({
            label: "In-App Mobile · Child Flag OFF (small sample)",
            sub: fmtNum(byCf.child_off.n) + " bids w/ explicit flag OFF · med " + fmtUsd(byCf.child_off.median_cpm_usd) + " (438+955+41 = 1,434)",
            value: Number(byCf.child_off.mean_cpm_usd || 0),
            color: "#7f1d1d",
          });
        }
      }
    });
    if (!items.length) return;
    var maxV = Math.max.apply(null, items.map(function (i) { return i.value || 0; }).concat([1]));
    var built = buildHorizontalBarsSvg(items, maxV * 1.15, function (v) { return fmtUsd(v); });
    renderChartCard(el, {
      id: "chart-frontier-cpm-signals",
      eyebrow: "Deep Measurement Expansion · In-App Mobile vs. Web Planes",
      title: "Average winning auction CPM across mobile in-app and clean-room web probes",
      subtitle: "Mean winning bid per 1,000 impressions (USD), keeping in-app kids’ game telemetry strictly separate from web companion probes.",
      innerSvg: built.svg,
      svgHeight: built.height,
      csvHeaders: ["measurement_plane", "detail", "mean_cpm_usd"],
      csvRows: items.map(function (i) { return [i.label, i.sub, i.value]; }),
    });
  }

  function renderFrontierGpcOptout(el, fr) {
    if (!fr || !fr.consent_and_gpc_expansion) return;
    var gpc = fr.consent_and_gpc_expansion.colorado_gpc_experiment || {};
    var cs = fr.consent_and_gpc_expansion.consent_signals || {};
    var oc = gpc.outcome_counts || {};
    var totalSites = Number(gpc.paired_sites_tested || 0);
    var items = [];
    if (totalSites > 0) {
      items.push({
        label: "Auction Stopped Under GPC",
        sub: "Ad-tech traffic fell ≥90% under GPC",
        value: Number(oc.auction_stopped || 0),
        color: "#067647",
      });
      items.push({
        label: "Tracking Reduced Under GPC",
        sub: "Opt-out honored or IDs cut >30%",
        value: Number(oc.opt_out_honored_ids_stripped || 0) + Number(oc.tracking_reduced_without_explicit_usp || 0),
        color: "#175cd3",
      });
      items.push({
        label: "Opt-Out Set · IDs Persisted",
        sub: "Opt-out logged; IDs still sent",
        value: Number(oc.opt_out_recorded_ids_persisted || 0),
        color: "#8d7334",
      });
      items.push({
        label: "GPC Signal Ignored",
        sub: "No opt-out; tracking unchanged",
        value: Number(oc.opt_out_ignored || 0),
        color: "#b42318",
      });
      if (Number(oc.no_adtech_observed || 0) > 0) {
        items.push({
          label: "No Ad-Tech Observed",
          sub: "Zero ad-tech requests or ID cookies",
          value: Number(oc.no_adtech_observed || 0),
          color: "#667085",
        });
      }
    } else {
      var pc = cs.posture_counts || {};
      var tot = Math.max(1, Number(cs.total_requests_observed || 0));
      items.push({
        label: "No GDPR / Consent Signal Sent",
        sub: fmtNum(pc.no_signal || 0) + " of " + fmtNum(tot) + " observed ad-tech requests",
        value: Math.round(((pc.no_signal || 0) / tot) * 1000) / 10,
        color: "#b42318",
      });
      items.push({
        label: "Explicit Privacy Flag Present",
        sub: "Requests carrying gdpr=0/1, TCF v2, US Privacy, or Colorado GPP",
        value: Math.round(((tot - (pc.no_signal || 0)) / tot) * 1000) / 10,
        color: "#111111",
      });
    }
    var maxV = Math.max.apply(null, items.map(function (i) { return i.value || 0; }).concat([1]));
    var unitFn = totalSites > 0
      ? function (v) { return fmtNum(v) + " site" + (v === 1 ? "" : "s"); }
      : function (v) { return v.toFixed(1) + "%"; };
    var built = buildHorizontalBarsSvg(items, maxV * 1.2, unitFn);
    var vAsns = gpc.vantage_asns || [];
    var vantageLabels = [];
    if (vAsns.indexOf("AS393552") >= 0) vantageLabels.push("Longmont CO residential fiber (AS393552)");
    if (vAsns.indexOf("AS104") >= 0) vantageLabels.push("CU Boulder campus (AS104)");
    if (vAsns.indexOf("AS30058") >= 0) vantageLabels.push("Denver CO self-hosted exit (AS30058)");
    var vantageTxt = vantageLabels.length ? "Vantages: " + vantageLabels.join(" + ") + ". " : "";
    var reqOff = Number(gpc.total_avg_adtech_reqs_gpc_off || 0);
    var reqOn = Number(gpc.total_avg_adtech_reqs_gpc_on || 0);
    var deltaTxt = reqOff > 0 ? ("Ad-tech requests: " + fmtNum(Math.round(reqOff)) + " -> " + fmtNum(Math.round(reqOn)) + ". ") : "";
    renderChartCard(el, {
      id: "chart-frontier-gpc-optout",
      eyebrow: "Colorado Universal Opt-Out (GPC) · Clean-Room Browser A/B",
      title: totalSites > 0
        ? "How " + totalSites + " web sites responded when a Colorado browser sent Global Privacy Control (Sec-GPC: 1)"
        : "Privacy signal presence across observed ad-tech requests",
      subtitle: totalSites > 0
        ? vantageTxt + deltaTxt + "Paired zero-cookie browser visits (GPC off vs. GPC on), kept strictly separate from in-app mobile game audits."
        : "Aggregate privacy-signal presence across clean, banner-ignoring measurement sessions.",
      innerSvg: built.svg,
      svgHeight: built.height,
      csvHeaders: ["outcome", "detail", totalSites > 0 ? "sites_count" : "percent"],
      csvRows: items.map(function (i) { return [i.label, i.sub, i.value]; }),
    });
  }

  function renderFrontierEidPremium(el, fr) {
    if (!fr || !fr.bid_economics_expansion) return;
    var th = (fr.visualization_thresholds || {}).fe_econometric_bid_lift || {};
    var planes = fr.bid_economics_expansion.planes || [];
    var fittedPlane = null;
    for (var i = 0; i < planes.length; i++) {
      if (planes[i] && planes[i].plane !== "in_app_mobile" && planes[i].fe_model_fitted && planes[i].fe_coefficients && Object.keys(planes[i].fe_coefficients).length) {
        fittedPlane = planes[i];
        break;
      }
    }
    if (!fittedPlane) {
      for (var j = 0; j < planes.length; j++) {
        if (planes[j] && planes[j].fe_model_fitted && planes[j].fe_coefficients && Object.keys(planes[j].fe_coefficients).length) {
          fittedPlane = planes[j];
          break;
        }
      }
    }
    if (!fittedPlane) {
      var webBids = 0;
      planes.forEach(function (pl) {
        if (pl && pl.plane !== "in_app_mobile") webBids += Number(pl.bid_count || 0);
      });
      var minBids = Number(th.min_bids || 30);
      renderThresholdPendingCard(el, {
        eyebrow: "Econometric Fixed-Effects Bid Model · Auto-Activates at Threshold",
        title: "Within-site fixed-effects identifier bid premium (collecting evidence)",
        note: "This within-cell log-CPM regression activates automatically once at least " +
          minBids + " priced bids across 3+ targets with identifier variation populate in a single measurement plane. Mobile in-app and clean-room web planes are never pooled.",
        current: webBids,
        target: minBids,
        progressLabel: "Priced web bids collected toward econometric model threshold",
        progressText: fmtNum(webBids) + " / " + fmtNum(minBids) + " web bids",
      });
      return;
    }
    var coefLabels = {
      n_eid_sources: { label: "Each Additional EID Source", sub: "Per-EID within-cell shift" },
      has_uid2: { label: "UID2 Token Present", sub: "Within-cell vs. no UID2" },
      has_rampid: { label: "RampID Present", sub: "Within-cell vs. no RampID" },
      has_atype3: { label: "Person-Level ID (atype=3)", sub: "Within-cell on blank probe" },
      child_flag_on: { label: "Child Flag Active", sub: "Within-app vs. omitted" },
      child_flag_off: { label: "Child Flag Disabled", sub: "Within-app vs. omitted" },
      gpc_sent: { label: "Sec-GPC: 1 Opt-Out Sent", sub: "Within-site bid shift" },
    };
    var items = [];
    var isWebPlane = String(fittedPlane.plane || "").indexOf("web") >= 0;
    Object.keys(fittedPlane.fe_coefficients).forEach(function (k) {
      if (isWebPlane && (k === "child_flag_on" || k === "child_flag_off")) return;
      var c = fittedPlane.fe_coefficients[k];
      var eff = c && c.pct_effect != null ? c.pct_effect : (c && c.pct_lift != null ? c.pct_lift : null);
      if (eff == null) return;
      var meta = coefLabels[k] || { label: trimLabel(k, 26), sub: "Within-cell FE shift" };
      var rawVal = Number(eff);
      var pVal = Number(c.p_value != null ? c.p_value : 1);
      var ciLo = c.ci95_low_pct != null ? Number(c.ci95_low_pct) : null;
      var ciHi = c.ci95_high_pct != null ? Number(c.ci95_high_pct) : null;
      var sig = pVal < 0.05;
      var pTxt = pVal < 0.001 ? "p<0.001*" : ("p=" + pVal.toFixed(3) + (sig ? "*" : " (n.s.)"));
      items.push({
        label: meta.label,
        sub: meta.sub + " (" + pTxt + ")",
        rawLift: rawVal,
        ciLo: ciLo,
        ciHi: ciHi,
        sig: sig,
        color: !sig ? "#94a3b8" : (rawVal >= 0 ? "#8d7334" : "#067647"),
      });
    });
    if (!items.length) return;
    var loBound = Math.min(-25, Math.min.apply(null, items.map(function (it) { return it.ciLo != null ? Math.max(-100, it.ciLo) : it.rawLift; })));
    var hiBound = Math.max(25, Math.max.apply(null, items.map(function (it) { return it.ciHi != null ? Math.min(400, it.ciHi) : it.rawLift; })));
    var span = Math.max(40, hiBound - loBound);
    var plotX = 275, plotW = 420;
    function xPos(val) {
      var clamped = Math.max(loBound, Math.min(hiBound, val));
      return plotX + ((clamped - loBound) / span) * plotW;
    }
    var zeroX = xPos(0);
    var rowH = 54, topPad = 24;
    var svgH = topPad + items.length * rowH + 30;
    var svgParts = [];
    svgParts.push('<line x1="' + zeroX.toFixed(1) + '" y1="10" x2="' + zeroX.toFixed(1) + '" y2="' + (svgH - 22) + '" stroke="#111214" stroke-width="1.5" stroke-dasharray="3,3" />');
    svgParts.push('<text x="' + zeroX.toFixed(1) + '" y="' + (svgH - 6) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#334155">0% (No shift)</text>');
    items.forEach(function (it, idx) {
      var y = topPad + idx * rowH;
      svgParts.push('<text x="12" y="' + (y + 15) + '" font-size="13" font-weight="700" fill="#111214">' + esc(it.label) + '</text>');
      svgParts.push('<text x="12" y="' + (y + 31) + '" font-size="11" fill="#475569">' + esc(it.sub) + '</text>');
      var vx = xPos(it.rawLift);
      var bx = Math.min(zeroX, vx);
      var bw = Math.max(3, Math.abs(vx - zeroX));
      svgParts.push('<rect x="' + bx.toFixed(1) + '" y="' + (y + 6) + '" width="' + bw.toFixed(1) + '" height="18" rx="3" fill="' + it.color + '" opacity="' + (it.sig ? "0.95" : "0.65") + '" />');
      if (it.ciLo != null && it.ciHi != null) {
        var x1 = xPos(it.ciLo), x2 = xPos(it.ciHi);
        svgParts.push('<line x1="' + x1.toFixed(1) + '" y1="' + (y + 15) + '" x2="' + x2.toFixed(1) + '" y2="' + (y + 15) + '" stroke="#111214" stroke-width="1.5" />');
        svgParts.push('<line x1="' + x1.toFixed(1) + '" y1="' + (y + 10) + '" x2="' + x1.toFixed(1) + '" y2="' + (y + 20) + '" stroke="#111214" stroke-width="1.5" />');
        svgParts.push('<line x1="' + x2.toFixed(1) + '" y1="' + (y + 10) + '" x2="' + x2.toFixed(1) + '" y2="' + (y + 20) + '" stroke="#111214" stroke-width="1.5" />');
      }
      var lbl = (it.rawLift >= 0 ? "+" : "") + it.rawLift.toFixed(1) + "%";
      svgParts.push('<text x="' + (plotX + plotW + 10) + '" y="' + (y + 19) + '" font-size="12.5" font-weight="700" fill="' + (it.sig ? "#111214" : "#64748b") + '">' + esc(lbl) + '</text>');
    });
    var built = { svg: svgParts.join(""), height: svgH };
    renderChartCard(el, {
      id: "chart-frontier-eid-premium",
      eyebrow: "Fixed-Effects Bid Model · " + (fittedPlane.plane_label || fittedPlane.plane),
      title: "Estimated clearing-price shift associated with privacy & identity signals",
      subtitle: "Within-target, exchange, format, and size fixed-effects log-CPM regression with target-clustered standard errors (n = " + fmtNum(fittedPlane.bid_count) + " bids across " + fmtNum(fittedPlane.distinct_targets || 0) + " targets).",
      innerSvg: built.svg,
      svgHeight: built.height,
      csvHeaders: ["signal", "detail", "pct_cpm_effect"],
      csvRows: items.map(function (it) { return [it.label, it.sub, it.rawLift]; }),
    });
  }

  function renderFrontierRemoteAsns(el, fr) {
    if (!fr || !fr.adtech_infrastructure_expansion) return;
    var infra = fr.adtech_infrastructure_expansion;
    var th = (fr.visualization_thresholds || {}).offline_adtech_asns || {};
    var totTx = Number(infra.total_enriched_transactions || 0);
    var minTx = Number(th.min_enriched_tx || 100);
    var topAsns = infra.top_asns || [];
    if (totTx < minTx || !topAsns.length) {
      renderThresholdPendingCard(el, {
        eyebrow: "Offline Ad-Tech Infrastructure Map · Local GeoIP/ASN Bundle",
        title: "Remote ad-tech server networks (collecting enriched requests)",
        note: "Activates automatically once at least " + fmtNum(minTx) + " clean-room ad-tech transactions are resolved offline via KidAdLens’s local GeoLite2 and IP2Location databases.",
        current: totTx,
        target: minTx,
        progressLabel: "Offline-enriched ad-tech transactions collected",
        progressText: fmtNum(totTx) + " / " + fmtNum(minTx) + " requests",
      });
      return;
    }
    var palette = ["#111111", "#8d7334", "#175cd3", "#067647", "#b42318", "#52565e"];
    var items = topAsns.slice(0, 6).map(function (r, idx) {
      var orgRaw = String(r.asn_org || r.asn).replace(/,?\s*(Inc\.?|LLC|Corp\.?|Ltd\.?|SAS)\.?$/i, "");
      if (String(r.asn || "") === "AS396982") orgRaw = "Google Cloud";
      var shortOrg = trimLabel(orgRaw, 22);
      var ctry = r.country ? " (" + r.country + ")" : "";
      var tgtN = Number(r.distinct_targets || 0);
      return {
        label: trimLabel(shortOrg + ctry, 28),
        sub: String(r.asn || "") + " · " + fmtNum(tgtN) + " target" + (tgtN === 1 ? "" : "s") + " · " + Number(r.share_pct || 0).toFixed(1) + "%",
        value: Number(r.transactions || 0),
        color: palette[idx % palette.length],
      };
    });
    var maxV = Math.max.apply(null, items.map(function (it) { return it.value; }).concat([1]));
    var built = buildHorizontalBarsSvg(items, maxV * 1.2, function (v) { return fmtNum(v) + " reqs"; });
    renderChartCard(el, {
      id: "chart-frontier-remote-asns",
      eyebrow: "Offline GeoIP & ASN Infrastructure · Zero 3rd-Party APIs",
      title: "Top server networks receiving requests across mobile app and Colorado web telemetry",
      subtitle: fmtNum(totTx) + " requests resolved offline across " + fmtNum(infra.distinct_asns || 0) + " ASNs and " + fmtNum(infra.distinct_countries || 0) + " countries (" + Number(infra.non_us_share_pct || 0).toFixed(1) + "% non-US hops). No raw IPs published.",
      innerSvg: built.svg,
      svgHeight: built.height,
      csvHeaders: ["network", "detail", "requests_observed"],
      csvRows: items.map(function (it) { return [it.label, it.sub, it.value]; }),
    });
  }

  function renderFrontierIdentityAssertions(el, fr) {
    if (!fr || !fr.identity_assertions_expansion) return;
    var id = fr.identity_assertions_expansion;
    var th = (fr.visualization_thresholds || {}).unauthenticated_identity_assertions || {};
    var webEids = Number(th.current_web_eids || 0);
    var minEids = Number(th.min_web_eids || 50);
    if (!th.ready) {
      renderThresholdPendingCard(el, {
        eyebrow: "Unauthenticated Identity Assertions · Auto-Activates at Threshold",
        title: "OpenRTB identity types (atype / mm) on zero-cookie probes",
        note: "Activates automatically once at least " + fmtNum(minEids) + " clean-room web EID assertions (or 5+ person-level atype=3 assertions) populate.",
        current: webEids,
        target: minEids,
        progressLabel: "Clean-room web EID assertions collected",
        progressText: fmtNum(webEids) + " / " + fmtNum(minEids) + " EIDs",
      });
      return;
    }
    var mobileDevice = 0, webBrowser = 0, webDeterministic = 0, webPerson = 0;
    (id.by_plane_atype_mm || []).forEach(function (r) {
      var occ = Number(r.occurrences || 0);
      if (r.plane === "in_app_mobile") mobileDevice += occ;
      else {
        if (r.mm === "deterministic" || r.mm === "authenticated") webDeterministic += occ;
        if (r.atype === "browser_device") webBrowser += occ;
        if (r.atype === "person_level") webPerson += occ;
      }
    });
    var items = [
      {
        label: "In-App Mobile Device IDs",
        sub: "Mobile game flows (separate plane)",
        value: mobileDevice,
        color: "#111111",
      },
      {
        label: "Web Browser IDs (atype=1)",
        sub: "Sent on zero-cookie web visits",
        value: webBrowser,
        color: "#175cd3",
      },
      {
        label: "Web Deterministic Claims",
        sub: "mm=deterministic on blank probe",
        value: webDeterministic,
        color: "#8d7334",
      },
      {
        label: "Web Person-Level (atype=3)",
        sub: "Unauthenticated person-ID assertions",
        value: webPerson,
        color: "#b42318",
      },
    ];
    var maxV = Math.max.apply(null, items.map(function (it) { return it.value; }).concat([1]));
    var built = buildHorizontalBarsSvg(items, maxV * 1.2, function (v) { return fmtNum(v); });
    var asserters = id.top_asserters || [];
    var recurMap = id.cross_target_recurring_by_source || {};
    var recurKeys = Object.keys(recurMap);
    var detailParts = [];
    if (asserters.length) {
      var topA = asserters[0];
      var chainLabel = topA.source + (topA.inserter || topA.matcher ? " via " + [topA.inserter, topA.matcher].filter(Boolean).join(" / ") : "");
      detailParts.push("Top unauthenticated asserter: " + chainLabel + " (" + topA.atype + ", " + topA.mm + ").");
    }
    if (recurKeys.length) {
      detailParts.push("Cross-site recurring sources: " + recurKeys.slice(0, 3).map(function (k) { return k + " (" + recurMap[k] + ")"; }).join(", ") + ".");
    }
    var chainsN = Number(id.verified_end_to_end_chains_count || 0);
    if (chainsN > 0) {
      detailParts.push(fmtNum(chainsN) + " verified identity-reply -> priced-bid provenance chains.");
    }
    renderChartCard(el, {
      id: "chart-frontier-identity-assertions",
      eyebrow: "OpenRTB Identity Assertions · Never-Logged-In Probes",
      title: "Identifier assertions observed across mobile games and zero-cookie web probes",
      subtitle: fmtNum(id.clean_visit_distinct_ids || 0) + " distinct IDs hashed locally; " + fmtNum(id.clean_visit_recurring_2plus_scans || 0) + " recurred across 2+ clean visits (" + fmtNum(id.cross_site_or_app_recurring_ids || 0) + " cross-target). " + detailParts.join(" ") + " Zero raw or hashed IDs released.",
      innerSvg: built.svg,
      svgHeight: built.height,
      csvHeaders: ["assertion_class", "detail", "occurrences"],
      csvRows: items.map(function (it) { return [it.label, it.sub, it.value]; }),
    });
  }

  function renderFrontierDeceptiveUx(el, fr) {
    var ux = fr && (fr.deceptive_ux_expansion || fr.deceptive_ad_ux);
    if (!ux) return;
    var rows = ux.detail_rows || ux.by_event_type || ux.rows || [];
    if (!rows.length) return;
    var plainMap = {
      ad_stacking_overlap: "Stacked overlapping ad frames",
      invisible_click_shield: "Invisible click-trap overlay",
      microscopic_or_hidden_close: "Tiny or hidden Close button",
      tiny_close_target: "Tiny or hidden Close button",
      pixel_stuffing_ad_iframe: "Hidden 1×1 pixel ad frame",
      popunder_window_blur: "Pop-under window hijack",
      backstack_activity_popunder: "Back-stack ad pop-under",
      hidden_background_webview: "Hidden background ad window",
      zero_gesture_redirect: "Auto store redirect without a tap",
      obscured_skip_button: "Blocked or hidden video Skip button",
      mraid_custom_close_trap: "Fake Close button trap",
      wasm_evasion_in_ad: "Hidden ad-script evasion loader",
      webview_universal_file_access: "Unrestricted in-app file access",
      close_button_lockout_delay: "Forced wait before Close works",
      sdk_ad_refresh_ignores_background: "Background ads keep reloading",
      sdk_ad_refresh_ignores_visibility: "Hidden ads keep auto-reloading",
      sdk_background_ad_refresh: "Background ads keep reloading",
    };
    var grouped = {};
    var order = [];
    rows.forEach(function (r) {
      var planeRaw = String(r.plane || (Array.isArray(r.planes) && r.planes.length === 1 ? r.planes[0] : (Array.isArray(r.planes) && r.planes.every(function (p) { return p.indexOf("web") >= 0; }) ? "web_all" : (Array.isArray(r.planes) && r.planes.indexOf("web_kids_developer") >= 0 ? "web_all" : "mixed"))));
      var tierRaw = String(r.evidence_tier || r.verification_tier || (Number(r.verified_events || 0) > 0 ? "verified" : "static"));
      if (tierRaw === "static_indicator" && ux.detail_rows && ux.detail_rows.length) {
        if (Number(r.events_count || r.count || 0) < 5) return;
      }
      var et = String(r.event_type || r.label || "other");
      var cnt = Number(r.events_count != null ? r.events_count : (r.verified_events != null ? r.verified_events : (r.count || r.events || 0)));
      if (cnt <= 0) return;
      var pGroup = planeRaw === "in_app_mobile" ? "In-App Kids’ Games" : (planeRaw === "web_benchmark" ? "US Web Benchmark (separate plane)" : ((planeRaw === "web_companion" || planeRaw === "web_kids_developer") ? "Kids’ Web & Developer Sites" : "Web Probes"));
      var key = pGroup + "::" + et;
      if (!grouped[key]) {
        var rawLbl = plainMap[et] || ((et.indexOf("sdk_ad_refresh") >= 0 || String(r.event_label || "").toLowerCase().indexOf("ad-refresh") >= 0 || String(r.event_label || "").toLowerCase().indexOf("refresh") >= 0) ? "Background SDK ad-refresh timer" : String(r.event_label || et).replace(/_/g, " "));
        var lbl = rawLbl.charAt(0).toUpperCase() + rawLbl.slice(1);
        if (lbl.length > 40) lbl = lbl.slice(0, 38).replace(/\s+\S*$/, "");
        grouped[key] = { label: lbl, plane: pGroup, tier: tierRaw, value: 0 };
        order.push(key);
      }
      grouped[key].value += cnt;
    });
    var items = order.map(function (k) {
      var g = grouped[k];
      return {
        label: g.label,
        sub: g.plane + (g.tier.indexOf("static") >= 0 ? " · static SDK check" : " · verified live"),
        value: g.value,
        color: g.plane === "In-App Kids’ Games" ? "#b42318" : (g.plane.indexOf("Benchmark") >= 0 ? "#475569" : "#0277bd"),
      };
    }).sort(function (a, b) { return b.value - a.value; }).slice(0, 7);
    if (!items.length) return;
    var maxV = Math.max.apply(null, items.map(function (i) { return i.value; }).concat([1]));
    var rowH = 52, topPad = 18, barX = 335, barMaxW = 355;
    var svgH = topPad + items.length * rowH + 14;
    var parts = [];
    items.forEach(function (it, idx) {
      var y = topPad + idx * rowH;
      var w = Math.max(4, Math.round((it.value / maxV) * barMaxW));
      parts.push('<text x="16" y="' + (y + 15) + '" font-size="13" font-weight="700" fill="#111214">' + esc(it.label) + '</text>');
      parts.push('<text x="16" y="' + (y + 32) + '" font-size="11" fill="#475569">' + esc(it.sub) + '</text>');
      parts.push('<rect x="' + barX + '" y="' + (y + 8) + '" width="' + barMaxW + '" height="20" rx="4" fill="#f1f5f9" />');
      parts.push('<rect x="' + barX + '" y="' + (y + 8) + '" width="' + w + '" height="20" rx="4" fill="' + it.color + '" />');
      parts.push('<text x="' + (barX + barMaxW + 10) + '" y="' + (y + 23) + '" font-size="12.5" font-weight="700" fill="#111214">' + fmtNum(it.value) + '</text>');
    });
    renderChartCard(el, {
      id: "chart-frontier-deceptive-ux",
      eyebrow: "Deceptive Ad Behavior · Strictly Separated by Plane",
      title: "Verified deceptive ad layouts, click traps, and pop-unders",
      subtitle: "Red = In-App Mobile Kids’ Games (stacked ad frames, tiny close buttons, back-stack pop-unders); Blue = Web Developer & Companion Sites (invisible click shields, 1×1 pixel iframes). Apps and websites measured separately.",
      innerSvg: parts.join(""),
      svgHeight: svgH,
      csvHeaders: ["pattern", "plane_and_tier", "events"],
      csvRows: items.map(function (it) { return [it.label, it.sub, it.value]; }),
    });
  }
  function hydrateDatasetRowCounts() {
    var badges = document.querySelectorAll("[data-kl-ds-count]");
    if (!badges.length) return;
    fetchJson("datasets/manifest.json").then(function (man) {
      if (!man || !Array.isArray(man.datasets)) return;
      var byId = {};
      man.datasets.forEach(function (d) {
        if (d && d.id) byId[d.id] = d;
      });
      badges.forEach(function (el) {
        var did = el.getAttribute("data-kl-ds-count");
        var rec = byId[did];
        if (rec && rec.row_count != null) {
          el.textContent = fmtNum(rec.row_count) + " rows";
        }
      });
    });
  }

  function fetchJson(path) {
    return fetch(path)
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .catch(function () {
        return null;
      });
  }

  function bootCharts() {
    hydrateDatasetRowCounts();
    var targets = document.querySelectorAll("[data-kl-chart]");
    if (!targets.length) return;
    Promise.all([
      fetchJson("data/ad_economy.json"),
      fetchJson("data/network_trace.json"),
      fetchJson("data/app_stores.json"),
      fetchJson("data/project_progress.json"),
      fetchJson("data/frontier_aggregates.json"),
    ]).then(function (res) {
      var econ = res[0],
        net = res[1],
        stores = res[2],
        prog = res[3],
        frontier = res[4];
      targets.forEach(function (el) {
        var kind = el.getAttribute("data-kl-chart");
        if (kind === "cpm-paradox") renderCpmParadox(el, econ);
        else if (kind === "failure-modes") renderFailureModes(el, net);
        else if (kind === "store-comparison") renderStoreComparison(el, stores);
        else if (kind === "colorado-tiers") renderColoradoTiers(el, prog);
        else if (kind === "frontier-cpm-signals") renderFrontierCpmSignals(el, frontier);
        else if (kind === "frontier-eid-premium") renderFrontierEidPremium(el, frontier);
        else if (kind === "frontier-gpc-optout") renderFrontierGpcOptout(el, frontier);
        else if (kind === "frontier-remote-asns") renderFrontierRemoteAsns(el, frontier);
        else if (kind === "frontier-identity-assertions") renderFrontierIdentityAssertions(el, frontier);
        else if (kind === "frontier-deceptive-ux") renderFrontierDeceptiveUx(el, frontier);
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootCharts);
  } else {
    bootCharts();
  }
})();
