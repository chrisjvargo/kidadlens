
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
    var safe = Number(hm.child_safe_superawesome_avg_cpm_usd || 10.72);
    var overall = Number(hm.overall_avg_cpm_usd || 6.27);
    var median = Number(hm.overall_median_cpm_usd || 4.55);
    var gamb = Number(hm.gambling_advertiser_avg_cpm_usd || 0.36);
    var items = [
      { label: "Kid-Safe Contextual (SuperAwesome)", sub: "COPPA-safe · zero behavioral tracking", value: safe, color: "#065f46" },
      { label: "All Measured Kids’ Game Bids (Avg)", sub: fmtNum(hm.total_real_bids_analyzed || 1030) + " real bids · waterfall floors excluded", value: overall, color: "#111111" },
      { label: "All Measured Kids’ Game Bids (Median)", sub: "Typical clearing price per 1,000 views", value: median, color: "#565a5c" },
      { label: "Gambling & Loan Ads in Kids’ Games", sub: "Winning unguarded slots for pennies", value: gamb, color: "#b71c1c" },
    ];
    var built = buildHorizontalBarsSvg(items, Math.max(safe, overall) * 1.12, function (v) {
      return fmtUsd(v) + " CPM";
    });
    renderChartCard(el, {
      id: "chart-cpm-paradox",
      eyebrow: "The Kids’ Ad Economy · Real Auction Telemetry",
      title: "Kid-safe ads pay 30× more than adult gambling and loan ads",
      subtitle: "Average winning auction bid per 1,000 views (USD CPM) across verified kids’ game auctions.",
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
        sub: fmtNum(obf.false_flag_and_mediation_override || 235) + " verified deliveries · KI-002 (Unity / Kayzen)",
        value: override,
        color: "#8d7334",
      },
      {
        label: "Toddler App Flag Left OFF",
        sub: fmtNum(obf.false_or_missing_flag_by_app || 3) + " verified deliveries · KI-003 (Google AdMob)",
        value: appOff,
        color: "#0277bd",
      },
    ];
    var built = buildHorizontalBarsSvg(items, Math.max(ignored, override, appOff) * 1.15, function (v) {
      return v + " paths (" + Math.round((v / total) * 100) + "%)";
    });
    renderChartCard(el, {
      id: "chart-failure-modes",
      eyebrow: "COPPA Signal Forensics · Verified Fault Breakdown",
      title: "AppLovin’s missing child-safety switch drives 83% of verified bad-ad paths",
      subtitle: "Verified ad delivery paths (" + total + " total) grouped by where child protection broke.",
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
        color: "#111111",
      },
      {
        label: "Apple App Store — Audience Audited",
        sub: fmtNum(ap.apps_scored || 196) + " of " + fmtNum(ap.apps_total || 324) + " core iOS games scored",
        value: Number(ap.scored_audience_pct || 78.1),
        color: "#565a5c",
      },
      {
        label: "Google Play — Weighted Safety Score",
        sub: fmtNum(gp.coppa_flagged_apps || 117) + " apps with privacy flags · " + fmtNum(gp.confirmed_harmful_apps || 3) + " confirmed harmful",
        value: Number(gp.audience_weighted_score || 44),
        color: "#8d7334",
      },
      {
        label: "Apple App Store — Weighted Safety Score",
        sub: fmtNum(ap.coppa_flagged_apps || 195) + " apps with privacy flags · " + fmtNum(ap.confirmed_harmful_apps || 8) + " confirmed harmful",
        value: Number(ap.audience_weighted_score || 49),
        color: "#0277bd",
      },
    ];
    var built = buildHorizontalBarsSvg(items, 100, function (v, it) {
      return it.label.indexOf("Score") >= 0 ? v + " / 100" : v.toFixed(1) + "%";
    });
    renderChartCard(el, {
      id: "chart-store-comparison",
      eyebrow: "App Store Ecosystem Health · Google Play vs. Apple",
      title: "Both kids’ app stores score below 50/100 on audience-weighted safety",
      subtitle: "Share of core kids’ app audience scored so far and audience-weighted safety scores (0–100).",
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
    var covPct = Number(kp.co_kid_app_coverage_pct != null ? kp.co_kid_app_coverage_pct : (ov.co_kid_app_coverage_pct || 93.94));
    var percSkips = kp.perceptual_skips_live != null ? kp.perceptual_skips_live : (ov.perceptual_skips_live || 125160);
    var coppaDone = kp.coppa_code_investigations_done != null ? kp.coppa_code_investigations_done : (ov.coppa_code_investigations_done || 294);
    var items = [
      {
        label: "Colorado Kid App Exposure Covered",
        sub: "Deduplicated across Android & iOS · Continuous 3-tier cycle",
        value: covPct,
        color: "#065f46",
      },
      {
        label: "Exact + Visual Dedup Efficiency",
        sub: fmtNum(percSkips) + " visual skips stretch fixed CU Boulder hardware",
        value: Number(ov.memo_short_circuit_pct || 73.1),
        color: "#0277bd",
      },
      {
        label: "Core Apps Byte-Verified In-Game",
        sub: fmtNum(ov.apps_byte_verified_exhaustive || 561) + " of 1,000 core apps @ 100% wire parity",
        value: Math.round(((ov.apps_byte_verified_exhaustive || 561) / 1000) * 1000) / 10,
        color: "#111111",
      },
      {
        label: "Deep COPPA Binary Audits",
        sub: fmtNum(coppaDone) + " static SDK & child-flag audits completed",
        value: Math.round((coppaDone / 1000) * 1000) / 10,
        color: "#8d7334",
      },
    ];
    var built = buildHorizontalBarsSvg(items, 100, function (v) {
      return v.toFixed(1) + "%";
    });
    renderChartCard(el, {
      id: "chart-colorado-tiers",
      eyebrow: "Colorado 3-Tier Coverage · CU Boulder Lab",
      title: "Deduplicated screening covers 93.9% of Colorado kids’ installs on university hardware",
      subtitle: "Live audit milestones powered by open-weights multimodal review running strictly in Boulder.",
      innerSvg: built.svg,
      svgHeight: built.height,
      csvHeaders: ["metric", "detail", "percent"],
      csvRows: items.map(function (i) {
        return [i.label, i.sub, i.value];
      }),
    });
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
    renderChartCard(el, {
      id: "chart-frontier-gpc-optout",
      eyebrow: "Colorado Universal Opt-Out (GPC) · Clean-Room Browser A/B",
      title: totalSites > 0
        ? "How " + totalSites + " web sites responded when a Colorado browser sent Global Privacy Control (Sec-GPC: 1)"
        : "Privacy signal presence across observed ad-tech requests",
      subtitle: totalSites > 0
        ? "Paired zero-cookie browser visits (GPC off vs. GPC on) from Colorado across kids’ companion sites and US ad-supported benchmarks. Separate from in-app mobile game audits."
        : "Aggregate privacy-signal presence across clean, banner-ignoring measurement sessions.",
      innerSvg: built.svg,
      svgHeight: built.height,
      csvHeaders: ["outcome", "detail", totalSites > 0 ? "sites_count" : "percent"],
      csvRows: items.map(function (i) { return [i.label, i.sub, i.value]; }),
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
        else if (kind === "frontier-gpc-optout") renderFrontierGpcOptout(el, frontier);
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootCharts);
  } else {
    bootCharts();
  }
})();
