
(function () {
  "use strict";

  var ROOT_ID = "pod-root";
  var SCHEMA_ID = "kidadlens-podcasts-feed/1";
  var SVGNS = "http://www.w3.org/2000/svg";
  var activeFilter = "direct_kids";
  var activeStratum = "direct_kids";
  var visibleCardLimit = 12;
  var visibleLedgerLimit = 20;
  var searchQuery = "";
  var feedData = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  }

  function svgEl(tag, attrs) {
    var n = document.createElementNS(SVGNS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        n.setAttribute(k, String(attrs[k]));
      });
    }
    return n;
  }

  function fmtNum(v) {
    return Number(v || 0).toLocaleString("en-US");
  }

  function fmtTime(sec) {
    var s = Math.max(0, Math.floor(Number(sec || 0)));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ":" + (r < 10 ? "0" + r : String(r));
  }

  function validDoc(d) {
    return (
      d &&
      typeof d === "object" &&
      d.schema === SCHEMA_ID &&
      d.isolation === "kids_podcasts_dai_only" &&
      d.summary &&
      Array.isArray(d.shows_ledger) &&
      Array.isArray(d.cards) &&
      Array.isArray(d.measured_zeros)
    );
  }

  function stampKpis(d) {
    var s = d.summary;
    var dkAud = s.direct_kids_shows_audited != null ? s.direct_kids_shows_audited : s.direct_kids_shows;
    var dkAds = s.direct_kids_ads_verified != null ? s.direct_kids_ads_verified : 0;
    var dkHH = s.direct_kids_high_harm_ads != null ? s.direct_kids_high_harm_ads : 0;
    var coHH = s.co_listen_high_harm_ads != null ? s.co_listen_high_harm_ads : s.high_harm_ads;
    var swShows = s.shows_with_splices != null ? s.shows_with_splices : ((s.direct_kids_splices_confirmed || 0) + (s.co_listen_splices_confirmed || 0));
    var map = {
      "pod-shows-audited": fmtNum(s.shows_audited),
      "pod-shows-cataloged": fmtNum(dkAud) + " Direct Kids + " + fmtNum(s.co_listen_shows_audited || s.family_co_listen_shows) + " Co-Listen audited (" + fmtNum(s.shows_cataloged) + " cataloged)",
      "pod-episodes-pulled": fmtNum(dkAud),
      "pod-episodes-transcribed": fmtNum(dkHH) + " high-harm adult ads across " + fmtNum(dkAds) + " clips (" + fmtNum(Math.max(0, (s.direct_kids_shows || dkAud) - dkAud)) + " cataloged shows pending test)",
      "pod-splices-confirmed": fmtNum(swShows),
      "pod-splices-sub": fmtNum(s.direct_kids_splices_confirmed || 0) + " Direct Kids + " + fmtNum(s.co_listen_splices_confirmed || 0) + " Co-Listen (" + fmtNum(s.paired_splices_confirmed) + " episodes)",
      "pod-ads-verified": fmtNum(s.ads_verified),
      "pod-high-harm-sub": fmtNum(dkAds) + " Direct Kids (" + fmtNum(dkHH) + " high-harm) · " + fmtNum(s.co_listen_ads_verified || 0) + " Co-Listen (" + fmtNum(coHH) + " high-harm)",
    };
    Object.keys(map).forEach(function (id) {
      var node = document.getElementById(id);
      if (node) node.textContent = map[id];
    });
    var dkBtn = document.querySelector('#pod-exhibit-tabs [data-stratum="direct_kids"]');
    if (dkBtn) dkBtn.textContent = "Direct Kids’ Shows (" + fmtNum(dkAds) + " ads · " + fmtNum(dkHH) + " high-harm adult)";
    var coBtn = document.querySelector('#pod-exhibit-tabs [data-stratum="family_co_listen"]');
    if (coBtn) coBtn.textContent = "Co-Listen & Adult Benchmark (" + fmtNum(s.co_listen_ads_verified || 0) + " ads · " + fmtNum(coHH) + " adult high-harm)";
    var dkAdWord = dkHH === 1 ? "ad" : "ads";
    var h1 = document.getElementById("pod-hero-title");
    if (h1) h1.textContent = "Kids’ podcasts had " + fmtNum(dkHH) + " high-harm adult " + dkAdWord + ". Co-listen shows had " + fmtNum(coHH) + ".";
    var lead = document.querySelector(".kl-hero .kl-lead");
    if (lead) {
      lead.textContent = dkHH > 0
        ? "We tested " + fmtNum(dkAud) + " of " + fmtNum(s.direct_kids_shows || 174) + " kids’ shows and " + fmtNum(s.co_listen_shows_audited || 239) + " co-listen shows in Colorado. Kids’ shows had " + fmtNum(dkHH) + " high-harm adult " + dkAdWord + ". Co-listen shows had " + fmtNum(coHH) + " (news, politics, true crime, and 1 parenting show)."
        : "We tested " + fmtNum(dkAud) + " of " + fmtNum(s.direct_kids_shows || 174) + " direct kids’ shows apart from " + fmtNum(s.co_listen_shows_audited || 239) + " co-listen shows in Colorado. Direct kids’ shows had 0 high-harm adult ads. All " + fmtNum(coHH) + " high-harm adult ads ran on co-listen shows (news, politics, true crime, and 1 parenting show listed in Apple’s Kids & Family genre).";
    }
    var pGuide = document.getElementById("pod-parent-guide");
    if (pGuide && !document.getElementById("pod-parent-show-search")) {
      var sBox = document.createElement("div");
      sBox.style.cssText = "margin:0.85rem 0 0;padding:0.75rem 0.9rem;background:#f8f6f0;border:1px solid #e2d8bd;border-radius:8px;";
      sBox.innerHTML =
        '<label for="pod-parent-show-search" style="display:block;font-weight:750;font-size:0.9rem;color:#111;margin-bottom:0.35rem;">Check your child’s podcast across all ' + fmtNum(s.shows_audited || 383) + ' audited shows</label>' +
        '<input type="search" id="pod-parent-show-search" class="kl-net-search" placeholder="Search a podcast (e.g., Brains On!, Wow in the World, The Daily)…" style="width:100%;max-width:520px;background:#fff;" />' +
        '<div id="pod-parent-search-out" style="margin-top:0.5rem;font-size:0.86rem;color:#334155;"></div>';
      pGuide.appendChild(sBox);
      var inp = document.getElementById("pod-parent-show-search");
      var outEl = document.getElementById("pod-parent-search-out");
      if (inp && outEl) {
        inp.addEventListener("input", function () {
          var q = String(inp.value || "").trim().toLowerCase();
          if (q.length < 2) { outEl.innerHTML = ""; return; }
          var hits = (d.shows_ledger || []).filter(function (r) {
            return (String(r.name || "").toLowerCase().indexOf(q) >= 0) || (String(r.artist || "").toLowerCase().indexOf(q) >= 0);
          }).slice(0, 6);
          if (!hits.length) {
            outEl.textContent = "Not in our " + fmtNum(s.shows_audited || 410) + "-show Colorado catalog yet. Use Report an Ad to request a podcast check.";
            return;
          }
          outEl.innerHTML = hits.map(function (r) {
            var tierLbl = r.audience_tier === "direct_kids" ? "Direct Kids’ Show" : "Co-Listen / General Show";
            var pulls = Number(r.pulls_count || 0);
            if (pulls <= 0) {
              return '<div style="padding:0.3rem 0;border-bottom:1px solid #e5e7eb;"><strong>' + esc(r.name) + '</strong> (' + esc(tierLbl) + ') · <strong style="color:#475569;">Cataloged — pending Colorado audit</strong></div>';
            }
            var hh = Number(r.high_harm_count || 0);
            var badge = hh > 0
              ? '<strong style="color:#b42318;">' + hh + ' high-harm adult ad' + (hh === 1 ? '' : 's') + ' caught</strong>'
              : '<strong style="color:#065f46;">0 high-harm adult ads caught</strong>';
            return '<div style="padding:0.3rem 0;border-bottom:1px solid #e5e7eb;"><strong>' + esc(r.name) + '</strong> (' + esc(tierLbl) + ') · ' + badge + ' · ' + fmtNum(r.ads_verified_count || 0) + ' ad clips checked</div>';
          }).join("");
        });
      }
    }
    var pc1 = document.querySelector("#pod-parent-guide .kl-parent-action-card p");
    if (pc1) {
      var dkt = s.direct_kids_by_tier || {};
      var nFam = dkt.child_or_family != null ? dkt.child_or_family : Math.max(0, dkAds - 46 - dkHH);
      var nAdu = dkt.routine_adult != null ? dkt.routine_adult : Math.max(0, dkAds - nFam - dkHH);
      pc1.innerHTML = "Across " + fmtNum(dkAud) + " audited Direct Kids’ podcasts (" + fmtNum(dkAds) + " clips verified), we caught <strong>" + fmtNum(dkHH) + " high-harm adult " + dkAdWord + "</strong> (" + fmtNum(nFam) + " were kids/family/general sponsors; " + fmtNum(nAdu) + " were routine adult/parent services like insurance or healthcare, clearly tagged below). Keep adult news, politics, and true-crime shows off family car playlists.";
    }
    var pc2 = document.getElementById("pod-parent-splices") || document.querySelectorAll("#pod-parent-guide .kl-parent-action-card p")[1];
    if (pc2 && s.direct_kids_splices_confirmed != null) {
      pc2.textContent = fmtNum(s.direct_kids_splices_confirmed) + " direct kids’ shows swap ads dynamically; ads can change on re-download.";
    }
  }

  function renderScopeNote(d) {
    var host = document.getElementById("pod-scope-note");
    if (!host) return;
    host.textContent = "";
    var s = d.summary || {};
    var coHH = s.co_listen_high_harm_ads != null ? s.co_listen_high_harm_ads : (s.high_harm_ads || 0);
    var cat = s.high_harm_by_category || {};
    var catParts = [];
    if (cat.gambling) catParts.push(cat.gambling + " gambling/sportsbooks");
    if (cat.pharma) catParts.push(cat.pharma + " Rx pharma/telehealth");
    if (cat.alcohol) catParts.push(cat.alcohol + " alcohol");
    if (cat.tobacco_nicotine) catParts.push(cat.tobacco_nicotine + " tobacco/nicotine");
    if (cat.mature) catParts.push(cat.mature + " mature");
    var dkHHs = s.direct_kids_high_harm_ads != null ? s.direct_kids_high_harm_ads : 0;
    var totHHs = s.high_harm_ads != null ? s.high_harm_ads : (dkHHs + coHH);
    var scopeSentence = dkHHs > 0
      ? "We downloaded kids’ and co-listen podcast episodes from Colorado and checked every audio ad inserted into the stream. We caught " + fmtNum(totHHs) + " high-harm adult ads total (" + (catParts.join(", ") || "gambling, Rx pharma, alcohol") + "): " + fmtNum(dkHHs) + " dynamically spliced into a dedicated kids’ show and " + fmtNum(coHH) + " on family co-listen shows (True Crime, Politics, Daily News, and 1 co-listen parenting show)."
      : "We downloaded kids’ and co-listen podcast episodes from Colorado and checked every audio ad inserted into the stream. Dedicated kids’ shows had 0 high-harm adult ads; all " + fmtNum(coHH) + " high-harm adult ads (" + (catParts.join(", ") || "gambling, Rx pharma, alcohol") + ") ran on family co-listen shows (True Crime, Politics, Daily News, and 1 co-listen parenting show).";
    host.appendChild(el("p", "kl-pod-scope", scopeSentence));
    var det = document.createElement("details");
    det.className = "kl-mt-1";
    var sum = document.createElement("summary");
    sum.textContent = "Technical methodology (for researchers & journalists)";
    det.appendChild(sum);
    det.appendChild(el("p", "kl-note-caption kl-mt-1", d.labels.scope_note));
    host.appendChild(det);
  }

  function buildDaiSvg(rows, title) {
    var width = 760;
    var rowH = 34;
    var topPad = 16;
    var leftW = 210;
    var rightW = 92;
    var barMax = width - leftW - rightW;
    var list = rows.length ? rows : [{ vendor: "No DAI hops recorded yet", pull_count: 0, show_count: 0, share_pct: 0 }];
    var height = topPad + list.length * rowH + 16;
    var maxVal = Math.max.apply(null, list.map(function (r) { return Number(r.pull_count || 0); }).concat([1]));

    var svg = svgEl("svg", {
      viewBox: "0 0 " + width + " " + height,
      role: "img",
      "aria-label": title,
      class: "kl-chart-svg",
      width: width,
      height: height,
    });
    svg.style.width = "100%";
    svg.style.height = "auto";
    svg.style.display = "block";

    list.forEach(function (r, idx) {
      var y = topPad + idx * rowH;
      var lbl = svgEl("text", {
        x: leftW - 12,
        y: y + 18,
        "text-anchor": "end",
        fill: "#111827",
        "font-size": "13",
        "font-weight": "600",
        "font-family": "Roboto, system-ui, sans-serif",
      });
      lbl.textContent = String(r.vendor || "").slice(0, 28);
      svg.appendChild(lbl);

      svg.appendChild(svgEl("rect", {
        x: leftW,
        y: y + 4,
        width: barMax,
        height: 20,
        rx: 3,
        fill: "#eceef2",
      }));

      var w = Math.max(r.pull_count > 0 ? 4 : 0, Math.round((Number(r.pull_count || 0) / maxVal) * barMax));
      svg.appendChild(svgEl("rect", {
        x: leftW,
        y: y + 4,
        width: w,
        height: 20,
        rx: 3,
        fill: idx === 0 ? "#cfb87c" : "#111827",
      }));

      var val = svgEl("text", {
        x: leftW + barMax + 10,
        y: y + 18,
        fill: "#374151",
        "font-size": "12",
        "font-weight": "700",
        "font-family": "Roboto, system-ui, sans-serif",
      });
      val.textContent = fmtNum(r.pull_count) + " (" + r.share_pct + "%)";
      svg.appendChild(val);
    });
    return svg;
  }

  function standaloneSvg(svg) {
    var clone = svg.cloneNode(true);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", "760");
    return '<?xml version="1.0" encoding="UTF-8"?>' + new XMLSerializer().serializeToString(clone);
  }

  function downloadBlob(name, blob) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  function trayBtn(action, label) {
    var b = el("button", "kl-tray-btn", label);
    b.type = "button";
    b.setAttribute("data-action", action);
    return b;
  }

  function renderChart(d) {
    var host = document.getElementById("pod-dai-chart");
    if (!host) return;
    host.textContent = "";
    var card = el("div", "kl-chart-card");
    card.id = "kl-chart-podcasts-dai";
    card.setAttribute("data-chart-id", "kl-chart-podcasts-dai");

    var head = el("div", "kl-chart-head");
    head.appendChild(el("span", "kl-eyebrow", d.labels.chart_eyebrow));
    var dkPulls = (d.shows_ledger || []).filter(function (r) { return r.audience_tier === "direct_kids"; }).reduce(function (a, r) { return a + Number(r.pulls_count || 0); }, 0);
    var coPulls = (d.shows_ledger || []).filter(function (r) { return r.audience_tier !== "direct_kids"; }).reduce(function (a, r) { return a + Number(r.pulls_count || 0); }, 0);
    var totPulls = dkPulls + coPulls;
    var cTitle = "Dynamic Ad Insertion (DAI) & hosting servers across Kids’ & Co-Listen pulls (n = " + fmtNum(totPulls) + ")";
    var cSub = "Combined episode pulls across both podcast groups (" + fmtNum(dkPulls) + " Direct Kids + " + fmtNum(coPulls) + " Co-Listen; excludes unmapped/direct-host residual pulls).";
    head.appendChild(el("h2", "kl-chart-title", cTitle));
    head.appendChild(el("p", "kl-chart-sub", cSub));
    card.appendChild(head);

    var body = el("div", "kl-chart-body");
    var svg = buildDaiSvg(d.dai_breakdown || [], d.labels.chart_title);
    body.appendChild(svg);
    card.appendChild(body);

    var foot = el("div", "kl-chart-foot");
    foot.appendChild(el("p", "kl-chart-source", d.labels.chart_footer));
    foot.appendChild(el("p", "kl-chart-privacy", "Aggregate public podcast measurements only — no individual impression, listener, child, or device data."));

    var tray = el("div", "kl-chart-tray");
    var btnSvg = trayBtn("svg", "SVG");
    var btnPng = trayBtn("png", "PNG");
    var btnCsv = trayBtn("csv", "CSV");
    var btnCite = trayBtn("cite", "Cite");
    tray.appendChild(btnSvg);
    tray.appendChild(btnPng);
    tray.appendChild(btnCsv);
    tray.appendChild(btnCite);
    foot.appendChild(tray);
    card.appendChild(foot);

    var toast = el("div", "kl-chart-toast");
    toast.setAttribute("aria-live", "polite");
    toast.hidden = true;
    card.appendChild(toast);
    function flash(msg) {
      toast.textContent = msg;
      toast.hidden = false;
      clearTimeout(toast._t);
      toast._t = setTimeout(function () { toast.hidden = true; }, 2400);
    }

    btnSvg.addEventListener("click", function () {
      downloadBlob("kidadlens-podcasts-dai.svg", new Blob([standaloneSvg(svg)], { type: "image/svg+xml;charset=utf-8" }));
      flash("SVG downloaded.");
    });
    btnPng.addEventListener("click", function () {
      var img = new Image();
      img.onload = function () {
        var canvas = document.createElement("canvas");
        canvas.width = 1520;
        canvas.height = Math.round((img.height || 360) * 2);
        var ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(function (blob) {
          if (blob) {
            downloadBlob("kidadlens-podcasts-dai.png", blob);
            flash("PNG downloaded (2×).");
          }
        });
      };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(standaloneSvg(svg));
    });
    btnCsv.addEventListener("click", function () {
      var lines = ["vendor,pull_count,show_count,share_pct"];
      (d.dai_breakdown || []).forEach(function (r) {
        lines.push('"' + String(r.vendor || "").replace(/"/g, '""') + '",' + r.pull_count + "," + r.show_count + "," + r.share_pct);
      });
      downloadBlob("kidadlens-podcasts-dai.csv", new Blob([lines.join("\n") + "\n"], { type: "text/csv;charset=utf-8" }));
      flash("CSV downloaded.");
    });
    btnCite.addEventListener("click", function () {
      var cite = "KidAdLens, CU Boulder CMDI. " + d.labels.chart_title + ". " + window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cite).then(function () { flash("Citation copied."); });
      } else {
        flash(cite);
      }
    });

    host.appendChild(card);
  }

  function renderCards(d) {
    var host = document.getElementById("pod-cards");
    if (!host) return;
    host.textContent = "";
    var filtered = (d.cards || []).filter(function (c) {
      if (activeStratum === "direct_kids") return c.audience_tier === "direct_kids";
      return c.audience_tier !== "direct_kids";
    });
    var _dkHHc = Number((d.summary && d.summary.direct_kids_high_harm_ads) || 0);
    var _coHHc = Number((d.summary && (d.summary.co_listen_high_harm_ads != null ? d.summary.co_listen_high_harm_ads : d.summary.high_harm_ads)) || 0);
    if (activeStratum === "family_co_listen") {
      var note = el("p", "kl-device-note kl-mb-1",
        "General-audience / co-listen benchmark: These shows are general-audience / co-listen news, politics, and true-crime podcasts — NOT direct kids’ podcasts. " + fmtNum(_coHHc) + " high-harm adult ads (gambling, Rx pharma, alcohol, tobacco/nicotine, mature) appeared in this benchmark stratum (versus " + fmtNum(_dkHHc) + " in Direct Kids’ Shows).");
      host.appendChild(note);
    } else {
      var goodNote = el("p", "kl-device-note kl-mb-1",
        "Direct Kids’ Shows: Showing verified commercial and sponsor ads observed inside dedicated children’s podcasts (" + fmtNum(_dkHHc) + " high-harm adult " + (_dkHHc === 1 ? "ad" : "ads") + " observed across " + fmtNum(filtered.length) + " verified clips).");
      host.appendChild(goodNote);
    }
    if (!filtered.length) {
      host.appendChild(el("p", "kl-empty-state", "No audio exhibits in this stratum yet."));
      return;
    }
    var ordered = filtered;
    if (activeStratum === "direct_kids") {
      var hhFirst = filtered.filter(function (c) { return c.child_appropriateness === "high_harm_adult"; });
      var kidsNext = filtered.filter(function (c) { return c.child_appropriateness !== "adult_general" && c.child_appropriateness !== "high_harm_adult"; });
      var parentRest = filtered.filter(function (c) { return c.child_appropriateness === "adult_general"; });
      var deduped = [], seenSB = {}, dupTail = [];
      hhFirst.concat(kidsNext, parentRest).forEach(function (c) {
        var sb = String(c.advertiser || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
        if (!seenSB[sb]) { seenSB[sb] = 1; deduped.push(c); } else { dupTail.push(c); }
      });
      ordered = deduped.concat(dupTail);
    }
    var shown = ordered.slice(0, visibleCardLimit);
    var grid = el("div", "kl-card-grid");
    shown.forEach(function (c) {
      var art = el("article", "kl-card");
      art.style.display = "flex";
      art.style.flexDirection = "column";
      art.style.gap = "8px";

      var topRow = el("div", "kl-label-row");
      var isKids = c.audience_tier === "direct_kids";
      topRow.appendChild(el("span", isKids ? "kl-badge kl-badge--kids" : "kl-badge kl-badge--colisten", isKids ? "Direct Kids’ Show" : "Co-Listen / Adult Show"));
      var badgeCls = c.child_appropriateness === "high_harm_adult" ? "kl-badge kl-badge--harm" : "kl-badge kl-badge--neutral";
      topRow.appendChild(el("span", badgeCls, c.appropriateness_label));
      topRow.appendChild(el("span", "kl-badge", c.category_label));
      if (c.dynamic_splice_confirmed === true) {
        topRow.appendChild(el("span", "kl-badge", "Live Ad Swap Confirmed"));
      }
      art.appendChild(topRow);

      art.appendChild(el("strong", null, (c.advertiser || "Sponsor") + (c.product_or_service ? " — " + c.product_or_service : "")));
      art.appendChild(el("p", "kl-note-caption kl-mb-0", (c.show_name || "") + (c.primary_genre ? " · " + c.primary_genre : "") + (c.episode_title ? " — " + (c.episode_title.length > 84 ? c.episode_title.slice(0, 82).replace(/\s+\S*$/, "") + "…" : c.episode_title) : "")));

      if (c.evidence_quote) {
        var qEl = el("blockquote", "kl-mb-0", "“" + c.evidence_quote + "”");
        qEl.style.margin = "2px 0";
        qEl.style.paddingLeft = "10px";
        qEl.style.borderLeft = "3px solid #cfb87c";
        qEl.style.fontSize = "0.86rem";
        art.appendChild(qEl);
        art.appendChild(el("span", "kl-note-caption", "Auto-transcribed excerpt · " + fmtTime(c.start_s) + "–" + fmtTime(c.end_s) + " (" + String(c.slot || "").replace("_", "-") + ")"));
      }

      if (c.audio_clip_path) {
        var audio = document.createElement("audio");
        audio.controls = true;
        audio.preload = "none";
        audio.src = c.audio_clip_path;
        audio.style.width = "100%";
        audio.style.height = "34px";
        art.appendChild(audio);
      }

      var plainPlanes = Array.isArray(c.plane_labels) && c.plane_labels.length ? c.plane_labels.map(function (pl) { return String(pl).replace(/Paired Splice Diff/gi, "Swapped between downloads").replace(/DAI Wire Chain/gi, "Dynamic ad server verified"); }).join(" · ") : "Verified Audio Clip";
      art.appendChild(el("span", "kl-note-caption", plainPlanes));
      grid.appendChild(art);
    });
    host.appendChild(grid);

    if (filtered.length > shown.length) {
      var moreWrap = el("div", "kl-mt-1");
      var rem = filtered.length - shown.length;
      var moreBtn = el("button", "kl-btn-secondary", "Show 12 more clips (" + fmtNum(rem) + " remaining)");
      moreBtn.type = "button";
      moreBtn.addEventListener("click", function () {
        visibleCardLimit += 12;
        renderCards(d);
      });
      moreWrap.appendChild(moreBtn);
      host.appendChild(moreWrap);
    }
  }

  function renderLedger() {
    var host = document.getElementById("pod-ledger-table");
    if (!host || !feedData) return;
    host.textContent = "";

    var q = searchQuery.trim().toLowerCase();
    var rows = (feedData.shows_ledger || []).filter(function (r) {
      if (activeFilter === "audited" && r.pulls_count <= 0) return false;
      if (activeFilter === "spliced" && !r.dynamic_splice_confirmed) return false;
      if (activeFilter === "ads" && r.ads_verified_count <= 0) return false;
      if (activeFilter === "direct_kids" && r.audience_tier !== "direct_kids") return false;
      if (q) {
        var hay = [r.name, r.artist, r.primary_genre, r.feed_host].concat(r.dai_vendors || [], r.tracker_vendors || []).join(" ").toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    host.appendChild(el("p", "kl-note-caption kl-mb-1", "Showing " + fmtNum(rows.length) + " shows"));
    if (!rows.length) {
      host.appendChild(el("p", "kl-empty-state", "No shows match this filter."));
      return;
    }

    var wrap = el("div", "kl-table-wrap");
    var tbl = el("table", "kl-table");
    var thead = document.createElement("thead");
    var hr = document.createElement("tr");
    ["Rank", "Podcast Show", "Tier", "DAI / Ad-Tech Vendors", "Pulls", "Hops", "Dynamic Splice", "Verified Ads"].forEach(function (h) {
      hr.appendChild(el("th", null, h));
    });
    thead.appendChild(hr);
    tbl.appendChild(thead);

    var nameFreq = {};
    (feedData.shows_ledger || []).forEach(function (x) {
      var k = String(x.name || "").trim().toLowerCase();
      nameFreq[k] = (nameFreq[k] || 0) + 1;
    });
    var tbody = document.createElement("tbody");
    rows.slice(0, visibleLedgerLimit).forEach(function (r) {
      var tr = document.createElement("tr");
      tr.appendChild(el("td", null, r.apple_chart_rank ? "#" + r.apple_chart_rank : "—"));
      var tdShow = document.createElement("td");
      var nmKey = String(r.name || "").trim().toLowerCase();
      var dispName = r.name + (nameFreq[nmKey] > 1 && r.show_id ? " (" + String(r.show_id).replace(/^apple:/i, "Apple ID ") + ")" : "");
      tdShow.appendChild(el("strong", null, dispName));
      if (r.artist) {
        tdShow.appendChild(document.createElement("br"));
        tdShow.appendChild(el("span", "kl-note-caption", r.artist + (r.primary_genre ? " · " + r.primary_genre : "")));
      }
      tr.appendChild(tdShow);
      tr.appendChild(el("td", null, r.audience_tier === "direct_kids" ? "Direct Kids" : "Co-Listen / Adult"));
      var vendors = (r.dai_vendors || []).concat(r.tracker_vendors || []);
      tr.appendChild(el("td", null, vendors.length ? vendors.join(", ") : (r.feed_host || "—")));
      tr.appendChild(el("td", null, fmtNum(r.pulls_count)));
      tr.appendChild(el("td", null, r.hop_count_max > 0 ? String(r.hop_count_max) : "—"));
      tr.appendChild(el("td", null, r.dynamic_splice_confirmed ? "Confirmed" : (r.pulls_count > 0 ? "Same Audio Across Downloads" : "Pending")));
      tr.appendChild(el("td", null, r.pulls_count > 0 ? fmtNum(r.ads_verified_count) : "Pending"));
      tbody.appendChild(tr);
    });
    tbl.appendChild(tbody);
    wrap.appendChild(tbl);
    host.appendChild(wrap);
    if (rows.length > visibleLedgerLimit) {
      var lMoreWrap = el("div", "kl-mt-1");
      var lMoreBtn = el("button", "kl-btn-secondary", "Show 20 more shows (" + fmtNum(rows.length - visibleLedgerLimit) + " remaining)");
      lMoreBtn.type = "button";
      lMoreBtn.addEventListener("click", function () {
        visibleLedgerLimit += 20;
        renderLedger();
      });
      lMoreWrap.appendChild(lMoreBtn);
      host.appendChild(lMoreWrap);
    }
  }

  function renderZeros(d) {
    var host = document.getElementById("pod-zeros");
    if (!host) return;
    host.textContent = "";
    host.appendChild(el("p", "kl-muted", d.labels.zeros_note));
    var list = el("ul", "kl-check-list");
    d.measured_zeros.forEach(function (z) {
      var li = document.createElement("li");
      li.appendChild(el("strong", null, z.surface));
      li.appendChild(el("p", "kl-mb-0", z.statement));
      list.appendChild(li);
    });
    host.appendChild(list);
  }

  function wireControls() {
    var tabBtns = document.querySelectorAll("#pod-exhibit-tabs [data-stratum]");
    tabBtns.forEach(function (tb) {
      tb.addEventListener("click", function () {
        activeStratum = tb.getAttribute("data-stratum") || "direct_kids";
        visibleCardLimit = 12;
        tabBtns.forEach(function (b) {
          var act = b === tb;
          b.classList.toggle("is-active", act);
          b.setAttribute("aria-selected", act ? "true" : "false");
        });
        if (feedData) renderCards(feedData);
      });
    });
    var inp = document.getElementById("pod-search");
    if (inp) {
      inp.addEventListener("input", function () {
        searchQuery = inp.value || "";
        renderLedger();
      });
    }
    var btns = document.querySelectorAll("#pod-controls [data-filter]");
    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeFilter = btn.getAttribute("data-filter") || "audited";
        btns.forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        renderLedger();
      });
    });
  }

  function boot() {
    var rootNode = document.getElementById(ROOT_ID);
    if (!rootNode) return;
    wireControls();
    fetch("data/podcasts_feed.json", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!validDoc(d)) {
          rootNode.textContent = "";
          rootNode.appendChild(el("p", "kl-empty-state", "Podcast DAI feed is initializing."));
          return;
        }
        feedData = d;
        stampKpis(d);
        renderScopeNote(d);
        renderChart(d);
        renderCards(d);
        renderLedger();
        renderZeros(d);
      })
      .catch(function () {
        rootNode.textContent = "";
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
