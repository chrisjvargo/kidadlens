
(function () {
  "use strict";

  var PRIVACY_FOOT =
    "Source: KidAdLens, University of Colorado Boulder (CMDI / APRD) · No individual impression data released.";

  var APA_CITE =
    "Vargo, C. J., & Rahman, M. S. (2026). KidAdLens: Children's Mobile Advertising Safety & COPPA Transparency. University of Colorado Boulder, CMDI. https://chrisjvargo.com/kidadlens/datasets.html";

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
    var font = "-apple-system, BlinkMacSystemFont, 'Inter', 'Helvetica Neue', Arial, sans-serif";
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
      '" fill="#ffffff" rx="10" />' +
      '<rect x="0" y="0" width="' +
      W +
      '" height="4" fill="#cfb87c" />' +
      '<text x="28" y="34" font-family="' +
      font +
      '" font-size="11" font-weight="700" letter-spacing="1.1" fill="#7a6021">' +
      esc(cfg.eyebrow.toUpperCase()) +
      "</text>" +
      '<text x="28" y="60" font-family="' +
      font +
      '" font-size="20" font-weight="750" fill="#111214">' +
      esc(cfg.title) +
      "</text>" +
      '<text x="28" y="80" font-family="' +
      font +
      '" font-size="13" fill="#4b4f58">' +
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
      '" stroke="#e5e2d9" stroke-width="1" />' +
      '<text x="28" y="' +
      (headerH + bodyH + 28) +
      '" font-family="' +
      font +
      '" font-size="11.5" fill="#595e68">' +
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
    var font = "-apple-system, BlinkMacSystemFont, 'Inter', 'Helvetica Neue', Arial, sans-serif";
    var labelX = 28;
    var barX = 278;
    var barMaxW = 425;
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
          '" font-size="13.5" font-weight="600" fill="#111214">' +
          esc(it.label) +
          "</text>" +
          (it.sub
            ? '<text x="' +
              labelX +
              '" y="' +
              (y + 33) +
              '" font-family="' +
              font +
              '" font-size="11" fill="#595e68">' +
              esc(it.sub) +
              "</text>"
            : "") +
          '<rect x="' +
          barX +
          '" y="' +
          (y + 5) +
          '" width="' +
          barMaxW +
          '" height="24" rx="5" fill="#f3f1ea" />' +
          '<rect x="' +
          barX +
          '" y="' +
          (y + 5) +
          '" width="' +
          w +
          '" height="24" rx="5" fill="' +
          it.color +
          '" />' +
          '<text x="' +
          (barX + w + 10) +
          '" y="' +
          (y + 22) +
          '" font-family="' +
          font +
          '" font-size="13.5" font-weight="700" fill="#111214">' +
          esc(formatVal(it.value, it)) +
          "</text>"
      );
    });
    return { svg: parts.join(""), height: topPad + items.length * rowH + 14 };
  }

  function renderCpmParadox(el, econ) {
    var hm = (econ && econ.headline_metrics) || {};
    var safe = Number(hm.child_safe_superawesome_avg_cpm_usd || 10.72);
    var overall = Number(hm.overall_avg_cpm_usd || 6.27);
    var median = Number(hm.overall_median_cpm_usd || 4.55);
    var gamb = Number(hm.gambling_advertiser_avg_cpm_usd || 0.76);
    var items = [
      { label: "Kid-Safe Contextual (SuperAwesome)", sub: "COPPA-compliant · zero behavioral tracking", value: safe, color: "#067647" },
      { label: "All Measured Kids’ Game Bids (Avg)", sub: fmtNum(hm.total_real_bids_analyzed || 1030) + " real bids · waterfall floors excluded", value: overall, color: "#111214" },
      { label: "All Measured Kids’ Game Bids (Median)", sub: "Typical clearing price per 1,000 views", value: median, color: "#6e737d" },
      { label: "Gambling & Betting Ads in Kids’ Games", sub: "Slipping into unguarded slots for pennies", value: gamb, color: "#b42318" },
    ];
    var built = buildHorizontalBarsSvg(items, Math.max(safe, overall) * 1.12, function (v) {
      return fmtUsd(v) + " CPM";
    });
    renderChartCard(el, {
      id: "chart-cpm-paradox",
      eyebrow: "The Kids’ Ad Economy · Real Auction Telemetry",
      title: "Kid-safe contextual networks bid more than gambling ads inside kids’ games",
      subtitle: "Average winning auction bid per 1,000 ad views (USD CPM) across verified kids’ game auctions.",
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
    var ignored = Number(cbf.ignored_by_exchange_dsp || 55);
    var override = Number(cbf.false_flag_and_mediation_override || 10);
    var appOff = Number(cbf.false_or_missing_flag_by_app || 2);
    var total = Math.max(1, ignored + override + appOff);
    var items = [
      {
        label: "Exchange / SDK v13 Safety-Switch Trap",
        sub: fmtNum(obf.ignored_by_exchange_dsp || 2357) + " verified deliveries · KI-001 (AppLovin)",
        value: ignored,
        color: "#b42318",
      },
      {
        label: "Adult Key / Mediation Override",
        sub: fmtNum(obf.false_flag_and_mediation_override || 235) + " verified deliveries · KI-002 (Unity / Kayzen)",
        value: override,
        color: "#8f7430",
      },
      {
        label: "Child-Mode Explicit Leak / Flag Omitted",
        sub: fmtNum(obf.false_or_missing_flag_by_app || 3) + " verified deliveries · KI-003 (Google AdMob)",
        value: appOff,
        color: "#175cd3",
      },
    ];
    var built = buildHorizontalBarsSvg(items, Math.max(ignored, override, appOff) * 1.15, function (v) {
      return v + " paths (" + Math.round((v / total) * 100) + "%)";
    });
    renderChartCard(el, {
      id: "chart-failure-modes",
      eyebrow: "COPPA Signal Forensics · Verified Fault Breakdown",
      title: "Most inappropriate ads reach kids through broken exchange safety switches",
      subtitle: "Verified ad delivery paths (" + total + " total) grouped by the exact technical point where child protection broke.",
      innerSvg: built.svg,
      svgHeight: built.height,
      csvHeaders: ["failure_mechanism", "context", "verified_paths", "share_pct"],
      csvRows: items.map(function (i) {
        return [i.label, i.sub, i.value, Math.round((i.value / total) * 100)];
      }),
    });
  }

  function renderStoreComparison(el, storesDoc) {
    var st = (storesDoc && storesDoc.stores) || {};
    var gp = st.google_play || {};
    var ap = st.apple_app_store || {};
    var items = [
      {
        label: "Google Play — Audience Audited",
        sub: fmtNum(gp.apps_scored || 150) + " of " + fmtNum(gp.apps_total || 494) + " core Android games scored",
        value: Number(gp.scored_audience_pct || 86.2),
        color: "#111214",
      },
      {
        label: "Apple App Store — Audience Audited",
        sub: fmtNum(ap.apps_scored || 196) + " of " + fmtNum(ap.apps_total || 324) + " core iOS games scored",
        value: Number(ap.scored_audience_pct || 78.1),
        color: "#52565e",
      },
      {
        label: "Google Play — Weighted Safety Score",
        sub: fmtNum(gp.coppa_flagged_apps || 117) + " apps with privacy flags · " + fmtNum(gp.confirmed_harmful_apps || 3) + " confirmed harmful",
        value: Number(gp.audience_weighted_score || 44),
        color: "#8f7430",
      },
      {
        label: "Apple App Store — Weighted Safety Score",
        sub: fmtNum(ap.coppa_flagged_apps || 195) + " apps with privacy flags · " + fmtNum(ap.confirmed_harmful_apps || 8) + " confirmed harmful",
        value: Number(ap.audience_weighted_score || 49),
        color: "#175cd3",
      },
    ];
    var built = buildHorizontalBarsSvg(items, 100, function (v, it) {
      return it.label.indexOf("Score") >= 0 ? v + " / 100" : v.toFixed(1) + "%";
    });
    renderChartCard(el, {
      id: "chart-store-comparison",
      eyebrow: "App Store Ecosystem Health · Google Play vs. Apple",
      title: "Both kids’ app stores average below 50/100 on audience-weighted safety",
      subtitle: "Share of core kids’ app audience scored so far and audience-weighted safety scores (0–100) across both stores.",
      innerSvg: built.svg,
      svgHeight: built.height,
      csvHeaders: ["metric", "detail", "value"],
      csvRows: items.map(function (i) {
        return [i.label, i.sub, i.value];
      }),
    });
  }

  function renderColoradoTiers(el, prog) {
    var ov = (prog && prog.overall) || {};
    var kp = (prog && prog.kpis) || {};
    var covPct = Number(kp.co_kid_app_coverage_pct != null ? kp.co_kid_app_coverage_pct : (ov.co_kid_app_coverage_pct || 50.33));
    var percSkips = kp.perceptual_skips_live != null ? kp.perceptual_skips_live : (ov.perceptual_skips_live || 125160);
    var coppaDone = kp.coppa_code_investigations_done != null ? kp.coppa_code_investigations_done : (ov.coppa_code_investigations_done || 294);
    var items = [
      {
        label: "Colorado Kid App Exposure Covered",
        sub: "Weighted by Colorado child installs · Continuous 3-tier cycle",
        value: covPct,
        color: "#067647",
      },
      {
        label: "Exact + Visual Dedup Efficiency",
        sub: fmtNum(percSkips) + " visual skips stretch fixed CU Boulder GPU capacity",
        value: Number(ov.memo_short_circuit_pct || 73.1),
        color: "#175cd3",
      },
      {
        label: "Core Apps Byte-Verified In-Game",
        sub: fmtNum(ov.apps_byte_verified_exhaustive || 561) + " of 1,000 core apps @ 100% request/response parity",
        value: Math.round(((ov.apps_byte_verified_exhaustive || 561) / 1000) * 1000) / 10,
        color: "#111214",
      },
      {
        label: "Deep COPPA Binary Investigations",
        sub: fmtNum(coppaDone) + " static SDK & child-flag audits completed",
        value: Math.round((coppaDone / 1000) * 1000) / 10,
        color: "#8f7430",
      },
    ];
    var built = buildHorizontalBarsSvg(items, 100, function (v) {
      return v.toFixed(1) + "%";
    });
    renderChartCard(el, {
      id: "chart-colorado-tiers",
      eyebrow: "Responsible Local Inference · Colorado 3-Tier Coverage",
      title: "Local university GPU screening stretches fixed compute across Colorado’s kids’ apps",
      subtitle: "Live audit milestones powered by open-weights multimodal models running strictly on CU Boulder hardware.",
      innerSvg: built.svg,
      svgHeight: built.height,
      csvHeaders: ["metric", "detail", "percent"],
      csvRows: items.map(function (i) {
        return [i.label, i.sub, i.value];
      }),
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
    var targets = document.querySelectorAll("[data-kl-chart]");
    if (!targets.length) return;
    Promise.all([
      fetchJson("data/ad_economy.json"),
      fetchJson("data/network_trace.json"),
      fetchJson("data/app_stores.json"),
      fetchJson("data/project_progress.json"),
    ]).then(function (res) {
      var econ = res[0],
        net = res[1],
        stores = res[2],
        prog = res[3];
      targets.forEach(function (el) {
        var kind = el.getAttribute("data-kl-chart");
        if (kind === "cpm-paradox") renderCpmParadox(el, econ);
        else if (kind === "failure-modes") renderFailureModes(el, net);
        else if (kind === "store-comparison") renderStoreComparison(el, stores);
        else if (kind === "colorado-tiers") renderColoradoTiers(el, prog);
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootCharts);
  } else {
    bootCharts();
  }
})();
