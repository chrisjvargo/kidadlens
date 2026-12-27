
(function () {
  "use strict";

  var ROOT_ID = "soc-root";
  var SVGNS = "http://www.w3.org/2000/svg";
  var SCHEMA_ID = "kidadlens-social-feed/1";

  function root() {
    return document.getElementById(ROOT_ID);
  }

  function selfDelete() {
    var el0 = root();
    if (el0 && el0.parentNode) el0.parentNode.removeChild(el0);
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = String(text);
    return node;
  }

  function fmt(n) {
    var v = Number(n || 0);
    if (!isFinite(v)) v = 0;
    return v.toLocaleString("en-US");
  }

  function isStr(v) {
    return typeof v === "string" && v.length > 0;
  }

  function validDoc(d) {
    if (!d || d.schema !== SCHEMA_ID) return false;
    if (!Array.isArray(d.platforms) || d.platforms.length < 1) return false;
    if (!Array.isArray(d.cards) || !Array.isArray(d.code_findings)) return false;
    if (!Array.isArray(d.measured_zeros)) return false;
    if (!d.summary || typeof d.summary !== "object") return false;
    if (!d.labels || typeof d.labels !== "object") return false;
    var L = d.labels;
    if (!isStr(L.chart_footer) || !isStr(L.chart_title) || !isStr(L.account_note)) return false;
    if (!L.tiers || typeof L.tiers !== "object") return false;
    if (!L.category_names || typeof L.category_names !== "object") return false;
    var okPlat = d.platforms.every(function (p) {
      return p && isStr(p.id) && isStr(p.label) && isStr(p.status);
    });
    if (!okPlat) return false;
    return d.cards.every(function (c) {
      return c && isStr(c.card_id) && isStr(c.brand) && isStr(c.image_path) && !!L.tiers[c.tier];
    });
  }

  function stampKpis(d) {
    var s = d.summary;
    var m = {
      "soc-cards-count": s.ads_seen,
      "soc-advertisers-count": s.unique_advertisers,
      "soc-findings-count": s.code_findings
    };
    Object.keys(m).forEach(function (id) {
      var node = document.getElementById(id);
      if (node) node.textContent = fmt(m[id]);
    });
    var cards = Array.isArray(d.cards) ? d.cards : [];
    var nAlc = cards.filter(function (c) { return c.category_id === "alcohol"; }).length;
    var nGamb = cards.filter(function (c) { return c.category_id === "gambling"; }).length;
    var nOtherRest = cards.filter(function (c) { return c.category_id !== "other" && c.category_id !== "alcohol" && c.category_id !== "gambling"; }).length;
    var nBase = cards.filter(function (c) { return c.category_id === "other"; }).length;
    var harmN = nAlc + nGamb + nOtherRest;
    var h1 = document.getElementById("soc-hero-title");
    if (h1 && s.ads_seen > 0) {
      var hParts = [];
      if (nAlc > 0) hParts.push(fmt(nAlc) + " alcohol");
      if (nGamb > 0) hParts.push(fmt(nGamb) + " sportsbook");
      if (nOtherRest > 0) hParts.push(fmt(nOtherRest) + " other restricted");
      h1.textContent = harmN > 0
        ? "Our adult Instagram test phone saw " + fmt(s.ads_seen) + " ads (" + hParts.join(" + ") + "). TikTok feed not yet tested."
        : "Our adult (21+) Instagram lab account saw " + fmt(s.ads_seen) + " ads; TikTok feed not yet observed.";
    }
    var lead = document.getElementById("soc-hero-lead");
    if (lead && s.ads_seen > 0) {
      var rDesc = [];
      if (nAlc > 0) rDesc.push(fmt(nAlc) + " Modelo beer Story " + (nAlc === 1 ? "ad" : "ads"));
      if (nGamb > 0) rDesc.push(fmt(nGamb) + " FanDuel sportsbook Story " + (nGamb === 1 ? "ad" : "ads"));
      if (nOtherRest > 0) rDesc.push(fmt(nOtherRest) + " other restricted " + (nOtherRest === 1 ? "ad" : "ads"));
      lead.textContent = "Instagram and TikTok are 13+—kids under 13 should not have an account. On our adult test phone, Instagram showed " + (rDesc.length ? rDesc.join(" and ") + " plus " : "") + fmt(nBase) + " everyday brand ads. TikTok’s live feed is not tested yet.";
    }
    var cSub = document.getElementById("soc-cards-sub");
    if (cSub && s.ads_seen > 0) {
      var kParts = [];
      if (nAlc > 0) kParts.push(fmt(nAlc) + " beer Story " + (nAlc === 1 ? "ad" : "ads"));
      if (nGamb > 0) kParts.push(fmt(nGamb) + " sportsbook " + (nGamb === 1 ? "ad" : "ads"));
      if (nOtherRest > 0) kParts.push(fmt(nOtherRest) + " other restricted");
      kParts.push(fmt(nBase) + " everyday ads");
      cSub.textContent = kParts.join(" + ") + " (screen-recorded on our lab phone)";
    }
    var baseBrands = [];
    var seenB = {};
    cards.forEach(function (c) {
      if (c.category_id === "other") {
        var b = String(c.display_brand || c.brand || "").trim();
        if (b && !seenB[b.toLowerCase()]) { seenB[b.toLowerCase()] = 1; baseBrands.push(b); }
      }
    });
    var advSub = document.getElementById("soc-advertisers-sub");
    if (advSub && s.unique_advertisers > 0) {
      var leadBrands = [];
      if (nAlc > 0) leadBrands.push("Modelo (21+ beer)");
      if (nGamb > 0) leadBrands.push("FanDuel (21+ sportsbook)");
      if (baseBrands.length) leadBrands.push(baseBrands[0]);
      var rem = Math.max(0, Number(s.unique_advertisers) - leadBrands.length);
      advSub.textContent = leadBrands.join(", ") + (rem > 0 ? " +" + fmt(rem) + " more" : "");
    }
    var secSub = document.getElementById("soc-section-sub");
    if (secSub && s.ads_seen > 0) {
      var sParts = [];
      if (nAlc > 0) sParts.push(fmt(nAlc) + " alcohol Story " + (nAlc === 1 ? "ad" : "ads") + " (Modelo via @bleacherreport)");
      if (nGamb > 0) sParts.push(fmt(nGamb) + " sportsbook Story " + (nGamb === 1 ? "ad" : "ads") + " (FanDuel)");
      var bPreview = baseBrands.slice(0, 2).join(", ") + (baseBrands.length > 2 ? " +" + (baseBrands.length - 2) + " more" : "");
      sParts.push(fmt(nBase) + " baseline ads" + (bPreview ? " (" + bPreview + ")" : ""));
      secSub.textContent = sParts.join(" + ") + ". TikTok: 0 live sessions yet.";
    }
    var chips = document.getElementById("soc-summary-chips");
    if (chips && s.ads_seen > 0) {
      chips.textContent = "";
      chips.appendChild(el("span", nAlc > 0 ? "kl-soc-chip kl-soc-chip--harm" : "kl-soc-chip kl-soc-chip--muted", "Alcohol (21+): " + fmt(nAlc) + (nAlc > 0 ? " (Modelo)" : "")));
      chips.appendChild(el("span", nGamb > 0 ? "kl-soc-chip kl-soc-chip--harm" : "kl-soc-chip kl-soc-chip--muted", "Gambling (21+): " + fmt(nGamb) + (nGamb > 0 ? " (FanDuel)" : "")));
      chips.appendChild(el("span", "kl-soc-chip", "Baseline: " + fmt(nBase) + " (" + fmt(baseBrands.length) + " brands)"));
      if (nOtherRest > 0) {
        chips.appendChild(el("span", "kl-soc-chip kl-soc-chip--harm", "Other Restricted: " + fmt(nOtherRest)));
      }
    }
  }

  function renderNote(d) {
    var host = document.getElementById("soc-account-note");
    if (host) {
      host.textContent = "";
      host.appendChild(el("p", "kl-lead", d.labels.account_note));
    }
    var strip = document.getElementById("soc-platforms");
    if (!strip) return;
    strip.textContent = "";
    d.platforms.forEach(function (p) {
      var card = el("div", "kl-ops-card");
      card.appendChild(el("span", "kl-ops-val", p.label));
      card.appendChild(el("span", "kl-ops-label", p.age_band ? p.label + " · " + p.age_band : p.label));
      card.appendChild(el("span", "kl-ops-sub", p.status));
      strip.appendChild(card);
    });
    var covHost = document.getElementById("soc-coverage-strip");
    var cov = (d.sources && d.sources.coverage) ? d.sources.coverage : null;
    if (covHost && cov) {
      covHost.textContent = "";
      [
        [fmt(cov.sessions || 0), "Instagram sessions", "authenticated natural feed runs"],
        [fmt(cov.flows_scanned || 0), "Network flows logged", "isolated social forensics lane"],
        [fmt(cov.frames_vlm_screened || 0), "Screenshots checked", fmt(cov.frames_captured || 0) + " captured · " + fmt(cov.clips_captured || 0) + " video clips"],
        [fmt(cov.tls_pinned_rejects || 0), "Encrypted app connections", "verified visually on screen when app blocks network inspection"]
      ].forEach(function (item) {
        var c = el("div", "kl-ops-card");
        c.appendChild(el("span", "kl-ops-val", item[0]));
        c.appendChild(el("span", "kl-ops-label", item[1]));
        c.appendChild(el("span", "kl-ops-sub", item[2]));
        covHost.appendChild(c);
      });
    }
  }

  function svgEl(tag, attrs) {
    var node = document.createElementNS(SVGNS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        node.setAttribute(k, String(attrs[k]));
      });
    }
    return node;
  }

  function svgText(x, y, size, fill, anchor, weight) {
    return svgEl("text", {
      x: x, y: y, "font-size": size, fill: fill,
      "text-anchor": anchor || "start",
      "font-weight": weight || "400",
      "font-family": "Roboto, 'Helvetica Neue', Arial, sans-serif"
    });
  }

  function categoryCounts(d) {
    var names = d.labels.category_names;
    var counts = {};
    Object.keys(names).forEach(function (k) {
      counts[k] = 0;
    });
    d.cards.forEach(function (c) {
      var k = c.category_id;
      if (counts[k] === undefined) counts[k] = 0;
      counts[k] += 1;
    });
    return counts;
  }

  function buildSvg(counts, names, titleText) {
    var keys = Object.keys(names);
    var rows = Math.max(keys.length, 1);
    var h = 46 * rows + 56;
    var svg = svgEl("svg", {
      viewBox: "0 0 860 " + h,
      "class": "kl-chart-svg",
      role: "img",
      "aria-label": titleText
    });
    var maxV = 0;
    keys.forEach(function (k) {
      maxV = Math.max(maxV, counts[k] || 0);
    });
    var scaleMax = Math.max(1, maxV);
    var barX = 290;
    var barMaxW = 470;
    keys.forEach(function (k, i) {
      var y = 24 + i * 46;
      var v = counts[k] || 0;
      var w = v > 0 ? Math.max(8, Math.round((barMaxW * v) / scaleMax)) : 2;
      svg.appendChild(svgEl("rect", { x: barX, y: y, width: barMaxW, height: 26, rx: 4, fill: "#f1f5f9" }));
      if (v > 0) {
        var barFill = k === "other" ? "#64748b" : "#b42318";
        svg.appendChild(svgEl("rect", { x: barX, y: y, width: w, height: 26, rx: 4, fill: barFill }));
      }
      var lab = svgText(16, y + 18, 14, "#111214", "start", "600");
      lab.textContent = names[k];
      svg.appendChild(lab);
      var val = svgText(barX + (v > 0 ? w + 12 : 12), y + 18, 14, "#111214", "start", "700");
      val.textContent = fmt(v) + (v === 1 ? " ad" : " ads");
      svg.appendChild(val);
    });
    return svg;
  }

  function downloadBlob(name, blob) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 4000);
  }

  function standaloneSvg(svg) {
    var clone = svg.cloneNode(true);
    clone.setAttribute("xmlns", SVGNS);
    clone.setAttribute("width", "820");
    var src = new XMLSerializer().serializeToString(clone);
    return '<?xml version="1.0" encoding="UTF-8"?>' + src;
  }

  function trayButton(action, label) {
    var b = el("button", "kl-tray-btn", label);
    b.type = "button";
    b.setAttribute("data-action", action);
    return b;
  }

  function csvFromCounts(counts) {
    var lines = ["category,ads_observed"];
    Object.keys(counts).forEach(function (k) {
      lines.push('"' + String(k).replace(/"/g, '""') + '",' + counts[k]);
    });
    return lines.join("\n") + "\n";
  }

  function wireTray(card, svg, counts, d) {
    var toast = el("div", "kl-chart-toast");
    toast.setAttribute("aria-live", "polite");
    toast.hidden = true;
    card.appendChild(toast);
    function flash(msg) {
      toast.textContent = msg;
      toast.hidden = false;
      clearTimeout(toast._t);
      toast._t = setTimeout(function () {
        toast.hidden = true;
      }, 2400);
    }
    card.querySelector('[data-action="svg"]').addEventListener("click", function () {
      downloadBlob("kidadlens-social-chart.svg",
        new Blob([standaloneSvg(svg)], { type: "image/svg+xml;charset=utf-8" }));
      flash("SVG downloaded.");
    });
    card.querySelector('[data-action="png"]').addEventListener("click", function () {
      var src = standaloneSvg(svg);
      var img = new Image();
      img.onload = function () {
        var canvas = document.createElement("canvas");
        canvas.width = 1640;
        canvas.height = Math.round((img.height || 400) * 2);
        var ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(function (blob) {
          if (blob) {
            downloadBlob("kidadlens-social-chart.png", blob);
            flash("PNG downloaded (2×).");
          }
        });
      };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(src);
    });
    card.querySelector('[data-action="csv"]').addEventListener("click", function () {
      downloadBlob("kidadlens-social-chart.csv",
        new Blob([csvFromCounts(counts)], { type: "text/csv;charset=utf-8" }));
      flash("CSV downloaded.");
    });
    card.querySelector('[data-action="cite"]').addEventListener("click", function () {
      var cite = "KidAdLens, CU Boulder CMDI. " + d.labels.chart_title + ". " + window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cite).then(function () {
          flash("Citation copied.");
        });
      } else {
        flash("KidAdLens CU Boulder");
      }
    });
    card.querySelector('[data-action="share"]').addEventListener("click", function () {
      var url = window.location.origin + window.location.pathname + "#soc-chart";
      if (navigator.share) {
        navigator.share({ title: d.labels.chart_title, url: url }).catch(function () {});
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          flash("Chart link copied.");
        });
      }
    });
  }

  function renderChart(d) {
    var host = document.getElementById("soc-chart");
    if (!host) return;
    host.textContent = "";
    var counts = categoryCounts(d);
    var card = el("div", "kl-chart-card");
    card.id = "soc-chart-card";
    card.setAttribute("data-chart-id", "soc-chart");

    var head = el("div", "kl-chart-head");
    head.appendChild(el("span", "kl-eyebrow", d.labels.chart_eyebrow));
    head.appendChild(el("h3", "kl-chart-title", d.labels.chart_title));
    head.appendChild(el("p", "kl-chart-sub", d.labels.chart_headline));
    card.appendChild(head);

    var body = el("div", "kl-chart-body");
    var svg = buildSvg(counts, d.labels.category_names, d.labels.chart_title);
    body.appendChild(svg);
    card.appendChild(body);

    var foot = el("div", "kl-chart-foot");
    foot.appendChild(el("p", "kl-chart-source", d.labels.chart_footer));
    var tray = el("div", "kl-chart-tray");
    tray.setAttribute("role", "group");
    tray.setAttribute("aria-label", "Export chart");
    tray.appendChild(trayButton("png", "PNG (2×)"));
    tray.appendChild(trayButton("svg", "SVG"));
    tray.appendChild(trayButton("csv", "CSV"));
    tray.appendChild(trayButton("cite", "Copy Cite"));
    tray.appendChild(trayButton("share", "Share"));
    foot.appendChild(tray);
    card.appendChild(foot);

    host.appendChild(card);
    wireTray(card, svg, counts, d);
  }

  function renderCards(d) {
    var host = document.getElementById("soc-cards");
    if (!host) return;
    host.textContent = "";
    if (!d.cards.length) {
      host.appendChild(el("p", "kl-empty-state", d.labels.cards_empty));
      return;
    }
    var grid = el("div", "kl-card-grid" + (d.cards.length === 4 ? " kl-social-grid-4" : ""));
    grid.id = "social-cards-grid";
    d.cards.forEach(function (c) {
      var art = el("article", "kl-card");
      var img = el("img", "kl-creative-img soc-card-media");
      img.src = c.image_path;
      img.loading = "eager";
      img.width = 360;
      img.height = 640;
      img.alt = c.brand + " — " + (d.labels.tiers[c.tier] || "");
      art.appendChild(img);
      art.appendChild(el("span", "kl-card-brand", c.display_brand || c.brand));
      if (c.caption) { art.appendChild(el("p", "kl-soc-caption", c.caption)); }
      var catLabel = d.labels.category_names[c.category_id] || "";
      art.appendChild(el("span", c.category_id === "other" ? "kl-badge kl-badge--neutral" : "kl-badge kl-badge--harm", catLabel));
      art.appendChild(el("span", "kl-note-caption", (c.category_id === "other" ? "Routine general-audience ad (not harmful) · " : "Age-restricted promotion · ") + (d.labels.tiers[c.tier] || "")));
      if (Array.isArray(c.apps) && c.apps.length) {
        art.appendChild(el("span", "kl-note-caption", c.apps.join(", ")));
      }
      grid.appendChild(art);
    });
    host.appendChild(grid);
  }

  function renderFindings(d) {
    var host = document.getElementById("soc-findings");
    if (!host) return;
    host.textContent = "";
    if (!d.code_findings.length) {
      host.appendChild(el("p", "kl-empty-state", d.labels.findings_empty));
      return;
    }
    var list = el("ul", "kl-check-list");
    d.code_findings.forEach(function (f) {
      var li = el("li");
      li.appendChild(el("strong", null, f.title));
      li.appendChild(el("p", "kl-mb-1", f.plain_language));
      if (f.parent_impact) { li.appendChild(el("p", "kl-soc-parent-impact", f.parent_impact)); }
      var platLbl = f.platform === "tiktok" ? "TikTok (Android APK)" : (f.platform === "instagram" ? "Instagram (Android APK)" : String(f.platform || ""));
      var row = el("div", "kl-label-row");
      row.appendChild(el("span", "kl-badge kl-badge--colisten", platLbl));
      row.appendChild(el("span", "kl-badge kl-badge--neutral", d.labels.tiers[f.evidence_tier] || d.labels.static_note));
      row.appendChild(el("span", "kl-note-caption", f.statute_hook));
      li.appendChild(row);
      list.appendChild(li);
    });
    host.appendChild(list);
  }

  function renderZeros(d) {
    var host = document.getElementById("soc-zeros");
    if (!host) return;
    host.textContent = "";
    host.appendChild(el("p", "kl-muted", d.labels.zeros_note));
    var list = el("ul", "kl-check-list");
    d.measured_zeros.forEach(function (z) {
      var li = el("li");
      li.appendChild(el("strong", null, z.surface));
      li.appendChild(el("p", "kl-mb-0", z.statement));
      list.appendChild(li);
    });
    host.appendChild(list);
  }

  function render(d) {
    stampKpis(d);
    renderNote(d);
    renderChart(d);
    renderCards(d);
    renderFindings(d);
    renderZeros(d);
  }

  function boot() {
    if (!root()) return;
    fetch("data/social_feed.json", { cache: "no-store" })
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (d) {
        if (!validDoc(d)) {
          selfDelete();
          return;
        }
        render(d);
      })
      .catch(function () {
        selfDelete();
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
