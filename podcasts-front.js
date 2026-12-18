
(function () {
  "use strict";

  var ROOT_ID = "pod-root";
  var SCHEMA_ID = "kidadlens-podcasts-feed/1";
  var SVGNS = "http://www.w3.org/2000/svg";
  var activeFilter = "audited";
  var searchQuery = "";
  var feedData = null;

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
    var map = {
      "pod-shows-audited": fmtNum(s.shows_audited),
      "pod-shows-cataloged": fmtNum(s.shows_cataloged) + " ranked US Kids & Family shows cataloged",
      "pod-episodes-pulled": fmtNum(s.episodes_pulled),
      "pod-episodes-transcribed": fmtNum(s.episodes_transcribed) + " transcribed via CPU Parakeet ASR",
      "pod-splices-confirmed": fmtNum(s.paired_splices_confirmed),
      "pod-ads-verified": fmtNum(s.ads_verified),
      "pod-high-harm-sub": fmtNum(s.high_harm_ads) + " high-harm adult · " + fmtNum(s.unique_advertisers) + " advertisers",
    };
    Object.keys(map).forEach(function (id) {
      var node = document.getElementById(id);
      if (node) node.textContent = map[id];
    });
  }

  function renderScopeNote(d) {
    var host = document.getElementById("pod-scope-note");
    if (!host) return;
    host.textContent = "";
    var box = el("div", "kl-callout");
    box.appendChild(el("p", "kl-mb-0", d.labels.scope_note));
    host.appendChild(box);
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
    head.appendChild(el("h2", "kl-chart-title", d.labels.chart_title));
    head.appendChild(el("p", "kl-chart-sub", d.labels.chart_sub));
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
    if (!d.cards.length) {
      host.appendChild(el("p", "kl-empty-state", d.labels.cards_empty));
      return;
    }
    var grid = el("div", "kl-card-grid");
    d.cards.forEach(function (c) {
      var art = el("article", "kl-card");
      art.style.display = "flex";
      art.style.flexDirection = "column";
      art.style.gap = "8px";

      var topRow = el("div", "kl-label-row");
      var badgeCls = c.child_appropriateness === "high_harm_adult" ? "kl-badge kl-badge--harm" : "kl-badge";
      topRow.appendChild(el("span", badgeCls, c.appropriateness_label));
      topRow.appendChild(el("span", "kl-badge", c.category_label));
      if (c.dynamic_splice_confirmed) {
        topRow.appendChild(el("span", "kl-badge", "Dynamic Splice Proved"));
      }
      art.appendChild(topRow);

      art.appendChild(el("h3", "kl-card-brand", c.advertiser));
      art.appendChild(el("p", "kl-card-sub kl-mb-0", c.show_name + " — " + c.episode_title));
      art.appendChild(el("p", "kl-note-caption kl-mb-0",
        "Window " + fmtTime(c.start_s) + "–" + fmtTime(c.end_s) + " (" + c.slot.replace("_", "-") + ") · " +
        (c.dai_vendors.length ? c.dai_vendors.join(", ") : "Direct RSS")
      ));

      if (c.evidence_quote) {
        var bq = el("blockquote", "kl-callout kl-mb-0", "“" + c.evidence_quote + "”");
        bq.style.fontSize = "0.9rem";
        bq.style.padding = "8px 12px";
        art.appendChild(bq);
      }

      if (c.audio_clip_path) {
        var audio = document.createElement("audio");
        audio.controls = true;
        audio.preload = "none";
        audio.src = c.audio_clip_path;
        audio.style.width = "100%";
        audio.setAttribute("aria-label", "Audio clip of " + c.advertiser + " ad inside " + c.show_name);
        art.appendChild(audio);
      }

      art.appendChild(el("span", "kl-note-caption",
        "Corroborated: " + c.planes.join(" + ") + " · SHA-256 " + String(c.audio_clip_sha256 || "").slice(0, 12) + "…"
      ));
      grid.appendChild(art);
    });
    host.appendChild(grid);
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

    var tbody = document.createElement("tbody");
    rows.slice(0, 120).forEach(function (r) {
      var tr = document.createElement("tr");
      tr.appendChild(el("td", null, r.apple_chart_rank ? "#" + r.apple_chart_rank : "—"));
      var tdShow = document.createElement("td");
      tdShow.appendChild(el("strong", null, r.name));
      if (r.artist) {
        tdShow.appendChild(document.createElement("br"));
        tdShow.appendChild(el("span", "kl-note-caption", r.artist + (r.primary_genre ? " · " + r.primary_genre : "")));
      }
      tr.appendChild(tdShow);
      tr.appendChild(el("td", null, r.audience_tier === "direct_kids" ? "Direct Kids" : "Family"));
      var vendors = (r.dai_vendors || []).concat(r.tracker_vendors || []);
      tr.appendChild(el("td", null, vendors.length ? vendors.join(", ") : (r.feed_host || "—")));
      tr.appendChild(el("td", null, fmtNum(r.pulls_count)));
      tr.appendChild(el("td", null, r.hop_count_max > 0 ? String(r.hop_count_max) : "—"));
      tr.appendChild(el("td", null, r.dynamic_splice_confirmed ? "Confirmed" : (r.pulls_count > 0 ? "Static / Same bytes" : "Pending")));
      tr.appendChild(el("td", null, r.pulls_count > 0 ? fmtNum(r.ads_verified_count) : "Pending"));
      tbody.appendChild(tr);
    });
    tbl.appendChild(tbody);
    wrap.appendChild(tbl);
    host.appendChild(wrap);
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
