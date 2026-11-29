
(function () {
  "use strict";

  var TRACE = null;
  var STATE = {
    view: "graph", // "graph" | "matrix"
    fault: "all",
    harm: "all",
    buyerType: "all",
    search: "",
    emphasizePainpoints: false,
    showOccPills: true,
    showThumbs: true,
    focus: null, // { type: "node"|"edge"|"card", id: string, mode: "full"|"upstream"|"downstream"|"painpoints", label: string }
    hoverTarget: null,
  };

  var SVG_NS = "http://www.w3.org/2000/svg";
  var NODE_W = 212;
  var NODE_H = 74;
  var COL_GAP = 42;
  var PAD_X = 22;
  var PAD_Y = 24;
  var ROW_GAP = 16;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function fmtCpm(val) {
    if (val == null || isNaN(Number(val))) return null;
    return "$" + Number(val).toFixed(2) + " CPM";
  }

  function showToast(msg) {
    var el = document.getElementById("kl-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { el.classList.remove("is-visible"); }, 2400);
  }

  function copyText(text, msg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { showToast(msg || "Copied to clipboard"); }).catch(function () { showToast("Copy ready"); });
    } else {
      showToast(msg || "Citation prepared");
    }
  }

  function downloadJsonFile(obj, filename) {
    try {
      var blob = new Blob([JSON.stringify(obj, null, 2) + "\n"], { type: "application/json;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showToast("Downloaded " + filename);
    } catch (_e) {
      copyText(JSON.stringify(obj, null, 2), "Copied JSON to clipboard");
    }
  }

  function getFilteredChains() {
    if (!TRACE) return [];
    var q = STATE.search.trim().toLowerCase();
    var nodeMap = {};
    (TRACE.graph.nodes || []).forEach(function (n) { nodeMap[n.id] = n; });

    return (TRACE.chains || []).filter(function (ch) {
      if (STATE.fault !== "all" && ch.fault_class !== STATE.fault) return false;
      if (STATE.harm !== "all" && ch.harm_group !== STATE.harm) return false;
      var sc = ch.supply_chain || {};
      var tr = sc.transparency || {};
      var da = sc.delivery_artifacts || {};
      if (STATE.buyerType !== "all" && tr.buyer_type !== STATE.buyerType) return false;
      if (q) {
        var hay = [
          ch.brand, ch.category_label, ch.fault_label,
          ch.app && ch.app.app_title, ch.app && ch.app.store_id, ch.app && ch.app.publisher,
          tr.developer_domain, tr.legal_seller_name, tr.direct_seller_id, tr.relationship,
          da.creative_id, da.adomain, da.ad_unit_id, da.dsp_seat_id,
        ].concat(
          (da.cdn_hosts || []),
          (da.tracker_hosts || []),
          (ch.node_ids || []).map(function (nid) { return (nodeMap[nid] && nodeMap[nid].label) || nid; })
        ).join(" ").toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      if (STATE.focus) {
        var f = STATE.focus;
        if (f.type === "card" && ch.card_id !== f.id) return false;
        if (f.type === "node" && (ch.node_ids || []).indexOf(f.id) < 0) return false;
        if (f.type === "edge" && (ch.edge_ids || []).indexOf(f.id) < 0) return false;
      }
      return true;
    });
  }

  function buildVisibleGraph(chains) {
    var nodeMap = {};
    var edgeMap = {};
    (TRACE.graph.nodes || []).forEach(function (n) { nodeMap[n.id] = n; });
    (TRACE.graph.edges || []).forEach(function (e) { edgeMap[e.id] = e; });

    var focusMode = STATE.focus ? STATE.focus.mode : "full";
    var focusId = STATE.focus ? STATE.focus.id : null;
    var focusStage = focusId && nodeMap[focusId] ? nodeMap[focusId].stage : null;

    var visNodeOcc = {};
    var visNodeChains = {};
    var visEdgeOcc = {};
    var visEdgeChains = {};

    chains.forEach(function (ch) {
      var nids = ch.node_ids || [];
      var eids = ch.edge_ids || [];
      var blameN = new Set(ch.blame_node_ids || []);
      var blameE = new Set(ch.blame_edge_ids || []);

      nids.forEach(function (nid) {
        var n = nodeMap[nid];
        if (!n) return;
        if (focusStage != null) {
          if (focusMode === "upstream" && n.stage > focusStage) return;
          if (focusMode === "downstream" && n.stage < focusStage) return;
        }
        if (focusMode === "painpoints" && !blameN.has(nid) && nid !== focusId) return;
        visNodeOcc[nid] = (visNodeOcc[nid] || 0) + ch.occurrences;
        (visNodeChains[nid] = visNodeChains[nid] || []).push(ch.chain_id);
      });

      eids.forEach(function (eid) {
        var e = edgeMap[eid];
        if (!e) return;
        if (!visNodeOcc[e.from] || !visNodeOcc[e.to]) return;
        if (focusMode === "painpoints" && !blameE.has(eid)) return;
        visEdgeOcc[eid] = (visEdgeOcc[eid] || 0) + ch.occurrences;
        (visEdgeChains[eid] = visEdgeChains[eid] || []).push(ch.chain_id);
      });
    });

    var nodes = Object.keys(visNodeOcc).map(function (nid) {
      return Object.assign({}, nodeMap[nid], {
        vis_occurrences: visNodeOcc[nid],
        vis_chain_ids: visNodeChains[nid] || [],
      });
    });

    var outTotals = {};
    Object.keys(visEdgeOcc).forEach(function (eid) {
      var e = edgeMap[eid];
      outTotals[e.from] = (outTotals[e.from] || 0) + visEdgeOcc[eid];
    });

    var edges = Object.keys(visEdgeOcc).map(function (eid) {
      var e = edgeMap[eid];
      var denom = Math.max(1, outTotals[e.from] || 1);
      return Object.assign({}, e, {
        vis_occurrences: visEdgeOcc[eid],
        vis_share_pct: Math.round((1000 * visEdgeOcc[eid]) / denom) / 10,
        vis_chain_ids: visEdgeChains[eid] || [],
      });
    });

    return { nodes: nodes, edges: edges };
  }

  function computeLayout(nodes, edges, canvasWidth) {
    var byStage = [[], [], [], [], []];
    nodes.forEach(function (n) {
      if (byStage[n.stage]) byStage[n.stage].push(n);
    });

    byStage.forEach(function (col) {
      col.sort(function (a, b) {
        if (a.telemetry_boundary !== b.telemetry_boundary) return a.telemetry_boundary ? 1 : -1;
        if (b.vis_occurrences !== a.vis_occurrences) return b.vis_occurrences - a.vis_occurrences;
        return a.label.localeCompare(b.label);
      });
    });

    var adj = {};
    edges.forEach(function (e) {
      (adj[e.from] = adj[e.from] || []).push(e.to);
      (adj[e.to] = adj[e.to] || []).push(e.from);
    });
    for (var sweep = 0; sweep < 2; sweep++) {
      var order = sweep % 2 === 0 ? [1, 2, 3, 4] : [3, 2, 1, 0];
      order.forEach(function (st) {
        var rank = {};
        byStage.forEach(function (col) {
          col.forEach(function (n, idx) { rank[n.id] = idx; });
        });
        byStage[st].sort(function (a, b) {
          var na = (adj[a.id] || []).filter(function (id) { return rank[id] !== undefined; });
          var nb = (adj[b.id] || []).filter(function (id) { return rank[id] !== undefined; });
          var ba = na.length ? na.reduce(function (s, id) { return s + rank[id]; }, 0) / na.length : rank[a.id];
          var bb = nb.length ? nb.reduce(function (s, id) { return s + rank[id]; }, 0) / nb.length : rank[b.id];
          if (Math.abs(ba - bb) > 0.05) return ba - bb;
          return b.vis_occurrences - a.vis_occurrences;
        });
      });
    }

    var maxRows = Math.max.apply(null, byStage.map(function (c) { return c.length; }).concat([1]));
    var innerH = Math.max(460, PAD_Y * 2 + maxRows * NODE_H + Math.max(0, maxRows - 1) * ROW_GAP);
    var usableW = Math.max(1160, canvasWidth);
    var colSlotW = usableW / 5;
    var nodeW = Math.min(NODE_W, Math.max(185, Math.floor(colSlotW - 36)));

    var pos = {};
    byStage.forEach(function (col, st) {
      var colH = col.length * NODE_H + Math.max(0, col.length - 1) * ROW_GAP;
      var y0 = Math.max(PAD_Y, Math.round((innerH - colH) / 2));
      var x = Math.round(st * colSlotW + (colSlotW - nodeW) / 2);
      col.forEach(function (n, idx) {
        pos[n.id] = { x: x, y: y0 + idx * (NODE_H + ROW_GAP), w: nodeW, h: NODE_H };
      });
    });

    return { pos: pos, width: usableW, height: innerH };
  }

  function edgeColor(e) {
    if (e.is_painpoint || e.signal_state === "painpoint") return "#b42318";
    if (e.signal_state === "intact") return "#067647";
    if (e.signal_state === "telemetry_boundary") return "#8c929d";
    return "#b54708";
  }

  function edgeWidth(occ, maxOcc) {
    var denom = Math.log1p(Math.max(1, maxOcc));
    var ratio = denom > 0 ? Math.log1p(Math.max(1, occ)) / denom : 0.5;
    return Math.round((3 + ratio * 14) * 10) / 10;
  }

  function renderStageHeaders() {
    var el = document.getElementById("kl-stage-headers");
    if (!el || !TRACE) return;
    el.innerHTML = (TRACE.stages || []).map(function (st) {
      return '<div class="kl-stage-head">' +
        '<span class="kl-stage-title">' + esc(st.title) + '</span>' +
        '<span class="kl-stage-sub">' + esc(st.subtitle) + '</span>' +
      '</div>';
    }).join("");
  }

  function renderFocusBanner() {
    var banner = document.getElementById("net-focus-banner");
    var txt = document.getElementById("net-focus-text");
    if (!banner || !txt) return;
    if (!STATE.focus) {
      banner.classList.remove("is-visible");
      return;
    }
    var modeLabel = {
      full: "Full chain(s)",
      upstream: "Upstream trace (who fed this)",
      downstream: "Downstream trace (bad ads delivered)",
      painpoints: "Red blame painpoints on path",
    }[STATE.focus.mode] || "Isolated chain";
    txt.textContent = modeLabel + " — " + STATE.focus.label;
    banner.classList.add("is-visible");
  }

  function applySpotlight(activeChainIds, emphasizeOnlyPainpoints) {
    var svg = document.getElementById("kl-graph-svg");
    var layer = document.getElementById("kl-node-layer");
    if (!svg || !layer) return;

    var chainSet = activeChainIds ? new Set(activeChainIds) : null;
    layer.querySelectorAll(".kl-node").forEach(function (el) {
      var cids = (el.getAttribute("data-chains") || "").split(",").filter(Boolean);
      var isPP = el.classList.contains("is-painpoint");
      var hit = chainSet ? cids.some(function (id) { return chainSet.has(id); }) : (!emphasizeOnlyPainpoints || isPP);
      el.classList.toggle("is-dim", !hit);
      el.classList.toggle("is-hot", !!chainSet && hit);
    });
    svg.querySelectorAll(".kl-edge-group").forEach(function (el) {
      var cids = (el.getAttribute("data-chains") || "").split(",").filter(Boolean);
      var isPP = el.getAttribute("data-painpoint") === "1";
      var hit = chainSet ? cids.some(function (id) { return chainSet.has(id); }) : (!emphasizeOnlyPainpoints || isPP);
      el.classList.toggle("is-dim", !hit);
      el.classList.toggle("is-hot", !!chainSet && hit);
    });
  }

  function positionPopover(el, clientX, clientY) {
    var pad = 14;
    el.style.left = "0px";
    el.style.top = "0px";
    var rect = el.getBoundingClientRect();
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var x = clientX + 16;
    var y = clientY + 14;
    if (x + rect.width + pad > vw) x = Math.max(pad, clientX - rect.width - 16);
    if (y + rect.height + pad > vh) y = Math.max(pad, vh - rect.height - pad);
    el.style.left = Math.round(x) + "px";
    el.style.top = Math.round(y) + "px";
  }

  function showNodeHover(node, ev) {
    var card = document.getElementById("kl-hover-card");
    if (!card) return;
    card.classList.toggle("is-painpoint", !!node.is_painpoint);
    var blameHtml = node.is_painpoint
      ? '<div class="kl-hover-blame"><strong>PRIMARY BLAME (' + esc(node.painpoint_badge || "SAFETY BROKEN") + '):</strong> ' +
        esc((node.painpoint_reasons && node.painpoint_reasons[0]) || "Child-safety protection broke at this company.") + '</div>'
      : "";
    var cpm = fmtCpm(node.avg_cpm_usd);
    var techLines = (node.wire_signals || []).slice(0, 3);
    var hosts = (node.wire_hosts || []).slice(0, 3).join(", ");
    var iabLines = [];
    if (node.developer_domain && node.app_ads_txt_entries) {
      iabLines.push("IAB app-ads.txt: " + node.developer_domain + " (" + Number(node.app_ads_txt_entries).toLocaleString("en-US") + " authorized lines)");
    }
    if (node.dsp_account_ids && node.dsp_account_ids.length) {
      iabLines.push("Buyer seat ID(s): #" + node.dsp_account_ids.slice(0, 3).join(", #"));
    }
    var researcherHtml = (techLines.length || hosts || iabLines.length)
      ? '<div class="kl-hover-tech">' +
          '<div class="kl-hover-tech-label">Researcher Wire &amp; IAB Supply Telemetry</div>' +
          iabLines.map(function (t) { return '<div style="color:#cfb87c;">• ' + esc(t) + '</div>'; }).join("") +
          techLines.map(function (t) { return '<div>• ' + esc(t) + '</div>'; }).join("") +
          (hosts ? '<div><strong>Hosts:</strong> <code>' + esc(hosts) + '</code></div>' : "") +
        '</div>'
      : "";
    card.innerHTML =
      '<div class="kl-hover-kicker">' + esc(node.role) + '</div>' +
      '<div class="kl-hover-title">' + esc(node.label) + '</div>' +
      blameHtml +
      '<div class="kl-hover-diff">' +
        '<div><strong>What came in:</strong> ' + esc(node.signal_in || "—") + '</div>' +
        '<div><strong>What went out:</strong> ' + esc(node.signal_out || "—") + '</div>' +
      '</div>' +
      researcherHtml +
      '<div class="kl-hover-meta">' +
        '<span><strong>' + Number(node.vis_occurrences || node.occurrences).toLocaleString("en-US") + '×</strong> caught</span>' +
        '<span><strong>' + Number(node.cards_count || 0) + '</strong> bad ad' + (node.cards_count === 1 ? "" : "s") + '</span>' +
        (cpm ? '<span>Avg <strong>' + esc(cpm) + '</strong></span>' : "") +
      '</div>' +
      '<div class="kl-hover-hint">Click to isolate this path or inspect full wire receipts</div>';
    card.classList.add("is-visible");
    positionPopover(card, ev.clientX, ev.clientY);
  }

  function showEdgeHover(edge, nodeLookup, ev) {
    var card = document.getElementById("kl-hover-card");
    if (!card) return;
    var src = nodeLookup[edge.from];
    var dst = nodeLookup[edge.to];
    card.classList.toggle("is-painpoint", !!edge.is_painpoint);
    var blameHtml = edge.is_painpoint
      ? '<div class="kl-hover-blame"><strong>WHERE PROTECTION BROKE:</strong> ' +
        esc((edge.painpoint_reasons && edge.painpoint_reasons[0]) || "The child-safety flag was turned off, overridden, or ignored at this handoff.") + '</div>'
      : "";
    var cpm = fmtCpm(edge.avg_cpm_usd);
    var hosts = (edge.wire_hosts || []).slice(0, 3).join(", ");
    var techLines = (edge.wire_signals || []).slice(0, 2);
    var researcherHtml = (techLines.length || hosts)
      ? '<div class="kl-hover-tech">' +
          '<div class="kl-hover-tech-label">Researcher Wire Telemetry</div>' +
          techLines.map(function (t) { return '<div>• ' + esc(t) + '</div>'; }).join("") +
          (hosts ? '<div><strong>Wire Hosts:</strong> <code>' + esc(hosts) + '</code></div>' : "") +
        '</div>'
      : "";
    card.innerHTML =
      '<div class="kl-hover-kicker">AD-CALL HANDOFF · LINE THICKNESS = FREQUENCY</div>' +
      '<div class="kl-hover-title">' + esc(src ? src.label : edge.from) + ' → ' + esc(dst ? dst.label : edge.to) + '</div>' +
      blameHtml +
      '<div class="kl-hover-diff">' +
        '<div><strong>Times Observed:</strong> ' + Number(edge.vis_occurrences || edge.occurrences).toLocaleString("en-US") + '× (' + esc(edge.vis_share_pct) + '% of source volume)</div>' +
        '<div><strong>Entering handoff:</strong> ' + esc(edge.signal_in || "—") + '</div>' +
        '<div><strong>Leaving handoff:</strong> ' + esc(edge.signal_out || "—") + '</div>' +
      '</div>' +
      researcherHtml +
      '<div class="kl-hover-meta">' +
        '<span><strong>' + Number(edge.cards_count || 0) + '</strong> verified bad ad' + (edge.cards_count === 1 ? "" : "s") + '</span>' +
        (cpm ? '<span>Avg <strong>' + esc(cpm) + '</strong></span>' : "") +
      '</div>' +
      '<div class="kl-hover-hint">Click to isolate path, open wire diff, or copy citation</div>';
    card.classList.add("is-visible");
    positionPopover(card, ev.clientX, ev.clientY);
  }

  function hideHover() {
    var card = document.getElementById("kl-hover-card");
    if (card) card.classList.remove("is-visible");
  }

  function hideCtxMenu() {
    var menu = document.getElementById("kl-ctx-menu");
    if (menu) menu.classList.remove("is-visible");
  }

  function openCtxMenu(title, kicker, items, ev) {
    hideHover();
    var menu = document.getElementById("kl-ctx-menu");
    if (!menu) return;
    menu.innerHTML = "";
    var head = document.createElement("div");
    head.className = "kl-ctx-head";
    head.innerHTML = '<div class="kl-ctx-head-kicker">' + esc(kicker) + '</div><div class="kl-ctx-head-title">' + esc(title) + '</div>';
    menu.appendChild(head);

    items.forEach(function (it) {
      if (it.sep) {
        var sep = document.createElement("div");
        sep.className = "kl-ctx-sep";
        menu.appendChild(sep);
        return;
      }
      var el;
      if (it.href) {
        el = document.createElement("a");
        el.href = it.href;
      } else {
        el = document.createElement("button");
        el.type = "button";
        el.addEventListener("click", function () {
          hideCtxMenu();
          if (it.onClick) it.onClick();
        });
      }
      el.className = "kl-ctx-item" + (it.danger ? " is-danger" : "");
      el.setAttribute("role", "menuitem");
      el.innerHTML = '<span>' + esc(it.label) + '</span>' + (it.badge ? '<span style="font-size:0.74rem;color:#6e737d;">' + esc(it.badge) + '</span>' : "");
      menu.appendChild(el);
    });

    menu.classList.add("is-visible");
    positionPopover(menu, ev.clientX, ev.clientY);
  }

  function openNodeMenu(node, ev) {
    var items = [
      {
        label: "Isolate Full Chain(s)",
        badge: (node.vis_chain_ids || []).length + " path" + ((node.vis_chain_ids || []).length === 1 ? "" : "s"),
        onClick: function () {
          STATE.focus = { type: "node", id: node.id, mode: "full", label: node.label };
          renderAll();
        },
      },
      {
        label: "Trace Upstream (Who fed this?)",
        onClick: function () {
          STATE.focus = { type: "node", id: node.id, mode: "upstream", label: node.label };
          renderAll();
        },
      },
      {
        label: "Trace Downstream (Bad ads delivered)",
        onClick: function () {
          STATE.focus = { type: "node", id: node.id, mode: "downstream", label: node.label };
          renderAll();
        },
      },
      {
        label: "Highlight Red Painpoints on Path",
        danger: true,
        onClick: function () {
          STATE.focus = { type: "node", id: node.id, mode: "painpoints", label: node.label };
          renderAll();
        },
      },
      { sep: true },
      {
        label: "Inspect COPPA & Wire Evidence",
        badge: "Drawer →",
        onClick: function () { openEvidenceDrawer("node", node); },
      },
    ];
    if (TRACE && node.chain_ids && node.chain_ids.length) {
      var firstChain = (TRACE.chains || []).find(function (c) { return c.chain_id === node.chain_ids[0]; });
      if (firstChain && firstChain.supply_chain) {
        items.push({
          label: "Inspect Programmatic Supply Path (IAB schain)",
          badge: "schain →",
          onClick: function () { openSupplyChainDrawer(firstChain); },
        });
      }
    }
    items.push(
      {
        label: "Copy Forensic Summary",
        onClick: function () {
          var summary = [
            "KidAdLens COPPA Network Trace — " + node.label + " (" + node.role + ")",
            "Status: " + (node.is_painpoint ? "RED BLAME PAINPOINT [" + node.painpoint_badge + "]" : node.signal_state),
            "Observed positive occurrences: " + node.occurrences + "x across " + node.cards_count + " verified bad creative(s)",
            "Signal IN: " + node.signal_in,
            "Signal OUT: " + node.signal_out,
            "Wire signals: " + (node.wire_signals || []).join(" | "),
            "Receipts: " + (node.receipts || []).join(", "),
          ].join("\n");
          copyText(summary, "Copied node forensic summary");
        },
      }
    );
    if (node.findings_anchor) {
      items.push({ sep: true });
      items.push({ label: "Jump to Creative Card on Findings →", href: node.findings_anchor });
    } else if (node.card_ids && node.card_ids.length === 1) {
      items.push({ sep: true });
      items.push({ label: "Jump to Creative Card on Findings →", href: "index.html#card-" + encodeURIComponent(node.card_ids[0]) });
    }
    openCtxMenu(node.label, node.role, items, ev);
  }

  function openEdgeMenu(edge, nodeLookup, ev) {
    var src = nodeLookup[edge.from];
    var dst = nodeLookup[edge.to];
    var title = (src ? src.label : edge.from) + " → " + (dst ? dst.label : edge.to);
    var firstFault = (edge.fault_classes && edge.fault_classes[0]) || "all";
    var items = [
      {
        label: "Isolate End-to-End Chain(s) Using This Tie",
        badge: (edge.vis_chain_ids || []).length + " path" + ((edge.vis_chain_ids || []).length === 1 ? "" : "s"),
        onClick: function () {
          STATE.focus = { type: "edge", id: edge.id, mode: "full", label: title };
          renderAll();
        },
      },
      {
        label: "Inspect Wire Receipt & COPPA Signal Diff",
        badge: "Drawer →",
        onClick: function () { openEvidenceDrawer("edge", edge, nodeLookup); },
      },
      {
        label: "Filter Graph to This Fault Class",
        danger: !!edge.is_painpoint,
        onClick: function () {
          STATE.fault = firstFault;
          syncFilterPills();
          renderAll();
        },
      },
      { sep: true },
      {
        label: "Copy Forensic Citation",
        onClick: function () {
          var cit = [
            "KidAdLens COPPA Tie Citation: " + title,
            "Tie strength: " + edge.occurrences + " observed confirmed positive occurrences (" + edge.share_of_source_pct + "% of source)",
            "Painpoint: " + (edge.is_painpoint ? "YES — " + (edge.painpoint_reasons || []).join(" ") : "No (" + edge.signal_state + ")"),
            "Signal diff: [" + edge.signal_in + "] -> [" + edge.signal_out + "]",
            "Wire hosts: " + (edge.wire_hosts || []).join(", "),
            "Receipts: " + (edge.receipts || []).join(", "),
          ].join("\n");
          copyText(cit, "Copied forensic tie citation");
        },
      },
    ];
    openCtxMenu(title, "AD-CALL TIE · " + edge.occurrences + "× OBSERVED", items, ev);
  }

  function openEvidenceDrawer(kind, obj, nodeLookup) {
    var drawer = document.getElementById("kl-evidence-drawer");
    var backdrop = document.getElementById("kl-drawer-backdrop");
    var kicker = document.getElementById("drawer-kicker");
    var title = document.getElementById("drawer-title");
    var body = document.getElementById("drawer-body");
    if (!drawer || !body) return;

    var lookup = nodeLookup || {};
    if (!Object.keys(lookup).length && TRACE) {
      (TRACE.graph.nodes || []).forEach(function (n) { lookup[n.id] = n; });
    }

    var heading = kind === "edge"
      ? ((lookup[obj.from] ? lookup[obj.from].label : obj.from) + " → " + (lookup[obj.to] ? lookup[obj.to].label : obj.to))
      : obj.label;
    kicker.textContent = kind === "edge"
      ? ("AD-CALL TIE FORENSICS · " + obj.occurrences + "× OBSERVED")
      : (String(obj.role || "ENTITY").toUpperCase() + " · " + obj.occurrences + "× OBSERVED");
    title.textContent = heading;

    var sections = [];

    if (obj.is_painpoint) {
      sections.push(
        '<div class="kl-drawer-section is-painpoint">' +
          '<h4 style="color:#912018;">Red Blame Painpoint Verdict</h4>' +
          '<p style="margin:0;font-weight:600;">' + esc((obj.painpoint_reasons || []).join(" ") || "COPPA child-safety guardrail broke here.") + '</p>' +
        '</div>'
      );
    }

    sections.push(
      '<div class="kl-drawer-section">' +
        '<h4>COPPA Signal Handoff</h4>' +
        '<div style="display:grid;gap:0.4rem;">' +
          '<div><strong>Signal Entering:</strong> ' + esc((obj.signal_in_all || [obj.signal_in]).filter(Boolean).join(" · ")) + '</div>' +
          '<div><strong>Signal Leaving:</strong> ' + esc((obj.signal_out_all || [obj.signal_out]).filter(Boolean).join(" · ")) + '</div>' +
          '<div><strong>Observed Occurrences:</strong> ' + Number(obj.occurrences || 0).toLocaleString("en-US") + ' confirmed positive ' +
            (obj.share_of_source_pct != null ? '(' + esc(obj.share_of_source_pct) + '% of source bad-ad share)' : '') + '</div>' +
          (obj.avg_cpm_usd != null ? '<div><strong>Avg Winning Auction Bid:</strong> ' + esc(fmtCpm(obj.avg_cpm_usd)) + '</div>' : '') +
        '</div>' +
      '</div>'
    );

    if (obj.wire_signals && obj.wire_signals.length) {
      sections.push(
        '<div class="kl-drawer-section">' +
          '<h4>Measured Wire &amp; Telemetry Evidence</h4>' +
          '<ul class="kl-drawer-list">' +
            obj.wire_signals.map(function (ws) { return '<li>' + esc(ws) + '</li>'; }).join("") +
          '</ul>' +
        '</div>'
      );
    }

    if (obj.coppa_findings && obj.coppa_findings.length) {
      sections.push(
        '<div class="kl-drawer-section">' +
          '<h4>Recorded COPPA / SB 24-041 Findings</h4>' +
          '<ul class="kl-drawer-list">' +
            obj.coppa_findings.map(function (f) {
              return '<li><strong>' + esc(f.class) + '</strong> (' + esc(f.tier) + '): ' + esc(f.evidence_detail) + '</li>';
            }).join("") +
          '</ul>' +
        '</div>'
      );
    }

    var linkedCards = (obj.card_ids || []).map(function (cid) { return lookup["cr:" + cid]; }).filter(Boolean);
    if (linkedCards.length) {
      sections.push(
        '<div class="kl-drawer-section">' +
          '<h4>Linked Confirmed Bad Creatives (' + linkedCards.length + ')</h4>' +
          '<div style="display:grid;gap:0.55rem;">' +
            linkedCards.map(function (cr) {
              return '<a href="' + esc(cr.findings_anchor) + '" style="display:flex;align-items:center;gap:0.65rem;text-decoration:none;color:inherit;padding:0.4rem;border:1px solid #e5e2d9;border-radius:8px;background:#fff;">' +
                (cr.image_path ? '<img src="' + esc(cr.image_path) + '" alt="' + esc(cr.brand) + '" style="width:52px;height:36px;object-fit:cover;border-radius:5px;background:#141519;flex-shrink:0;" />' : '') +
                '<div style="min-width:0;">' +
                  '<div style="font-weight:700;font-size:0.86rem;">' + esc(cr.brand) + ' <span style="font-weight:500;color:#6e737d;">· ' + esc(cr.category_label) + '</span></div>' +
                  '<div style="font-size:0.76rem;color:#175cd3;">View card on Findings →</div>' +
                '</div>' +
              '</a>';
            }).join("") +
          '</div>' +
        '</div>'
      );
    }

    sections.push(
      '<div class="kl-drawer-section">' +
        '<h4>Wire Hosts, Sessions &amp; Parity Receipts</h4>' +
        '<div style="display:grid;gap:0.35rem;font-size:0.8rem;">' +
          (obj.wire_hosts && obj.wire_hosts.length ? '<div><strong>Hosts:</strong> <code>' + esc(obj.wire_hosts.join(", ")) + '</code></div>' : '') +
          (obj.receipts && obj.receipts.length ? '<div><strong>Receipts / Replay Bodies:</strong> <code>' + esc(obj.receipts.join(", ")) + '</code></div>' : '') +
          (obj.sessions && obj.sessions.length ? '<div><strong>Capture Sessions:</strong> <code>' + esc(obj.sessions.join(", ")) + '</code></div>' : '') +
          (obj.sha256 ? '<div><strong>Creative SHA-256:</strong> <code>' + esc(obj.sha256) + '</code></div>' : '') +
        '</div>' +
      '</div>'
    );

    sections.push(
      '<div>' +
        '<button type="button" class="kl-pill is-active" id="btn-copy-drawer-json">Copy Structured JSON Receipt</button>' +
      '</div>'
    );

    body.innerHTML = sections.join("");
    var copyBtn = document.getElementById("btn-copy-drawer-json");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        copyText(JSON.stringify(obj, null, 2), "Copied structured JSON receipt");
      });
    }

    backdrop.classList.add("is-visible");
    drawer.classList.add("is-open");
  }

  function openSupplyChainDrawer(chain) {
    var drawer = document.getElementById("kl-evidence-drawer");
    var backdrop = document.getElementById("kl-drawer-backdrop");
    var kicker = document.getElementById("drawer-kicker");
    var title = document.getElementById("drawer-title");
    var body = document.getElementById("drawer-body");
    if (!drawer || !body || !chain) return;

    var sc = chain.supply_chain || {};
    var tr = sc.transparency || {};
    var da = sc.delivery_artifacts || {};
    var hops = sc.hops_detailed || [];
    var cpm = fmtCpm(da.clearing_cpm_usd != null ? da.clearing_cpm_usd : chain.observed_cpm_usd);

    kicker.textContent = "PROGRAMMATIC SUPPLY PATH (IAB SCHAIN) · " + Number(chain.occurrences || 0).toLocaleString("en-US") + "× OBSERVED";
    title.textContent = (chain.app ? chain.app.app_title : "") + " → " + chain.brand + " (" + chain.category_label + ")";

    var badges = [];
    if (tr.app_ads_txt_verified) badges.push('<span class="kl-schain-tag is-verified">app-ads.txt ✓</span>');
    if (tr.relationship) badges.push('<span class="kl-schain-tag is-direct">' + esc(tr.relationship) + '</span>');
    if (tr.sellers_json_verified) badges.push('<span class="kl-schain-tag is-verified">sellers.json ✓</span>');
    if (tr.buyer_type === "third_party_dsp") badges.push('<span class="kl-schain-tag is-warn">3rd-Party DSP</span>');
    else if (tr.buyer_type === "first_party_direct") badges.push('<span class="kl-schain-tag is-warn">First-Party Direct</span>');
    else badges.push('<span class="kl-schain-tag is-opaque">S2S Hidden Buyer · complete=0</span>');

    var roleLabels = {
      publisher: "Publisher / Kids’ App",
      mediation: "In-App Mediation",
      mediation_exchange: "Mediation & Exchange",
      exchange: "Ad Exchange / SSP",
      dsp_buyer: "3rd-Party DSP Buyer",
      first_party_dsp: "First-Party Direct Network",
      s2s_opaque_buyer: "Server-to-Server Opacity Boundary",
    };

    var ladderHtml = hops.map(function (h) {
      var stCls = h.role === "s2s_opaque_buyer"
        ? "kl-schain-step is-opaque"
        : (h.sellers_json_verified ? "kl-schain-step is-verified" : (h.relationship === "DIRECT" ? "kl-schain-step is-direct" : "kl-schain-step"));
      var kv = [];
      if (h.asi) kv.push('<span>asi: <code>' + esc(h.asi) + '</code></span>');
      if (h.sid) kv.push('<span>sid: <code>' + esc(h.sid) + '</code></span>');
      kv.push('<span>hp: <code>' + esc(h.hp) + '</code></span>');
      if (h.relationship) kv.push('<span>rel: <code>' + esc(h.relationship) + '</code></span>');
      if (h.seller_type) kv.push('<span>type: <code>' + esc(h.seller_type) + '</code></span>');
      if (h.ad_unit_id) kv.push('<span>ad_unit: <code>' + esc(h.ad_unit_id) + '</code></span>');
      if (h.clearing_cpm_usd != null) kv.push('<span>bid: <code>' + esc(fmtCpm(h.clearing_cpm_usd)) + '</code></span>');
      return '<div class="' + stCls + '">' +
        '<div class="kl-schain-step-head">' +
          '<strong>Hop ' + esc(h.hop) + ' · ' + esc(roleLabels[h.role] || h.role) + '</strong>' +
          '<span style="font-size:0.7rem;color:#475467;">' + esc(h.verified_via || "") + '</span>' +
        '</div>' +
        '<div style="font-weight:700;color:#111214;">' + esc(h.name || h.asi || "Unknown") +
          (h.domain && String(h.name || "").toLowerCase().indexOf(String(h.domain).toLowerCase()) < 0 ? ' <span style="font-weight:500;color:#667085;">(' + esc(h.domain) + ')</span>' : '') + '</div>' +
        '<div class="kl-schain-kv">' + kv.join("") + '</div>' +
        (h.note ? '<div style="margin-top:0.3rem;font-size:0.75rem;color:#475467;">' + esc(h.note) + '</div>' : '') +
      '</div>';
    }).join("");

    var artLines = [];
    if (da.creative_id) artLines.push('<div><strong>Creative ID:</strong> <code>' + esc(da.creative_id) + '</code></div>');
    if (da.adomain) artLines.push('<div><strong>Advertiser Domain:</strong> <code>' + esc(da.adomain) + '</code></div>');
    if (da.dsp_seat_id) artLines.push('<div><strong>Buyer Seat ID:</strong> <code>#' + esc(da.dsp_seat_id) + '</code></div>');
    if (da.ad_unit_id) artLines.push('<div><strong>Ad Unit / Placement:</strong> <code>' + esc(da.ad_unit_id) + '</code></div>');
    if (da.ad_format) artLines.push('<div><strong>Ad Format:</strong> <code>' + esc(da.ad_format) + '</code></div>');
    if (cpm) artLines.push('<div><strong>Measured Clearing Bid:</strong> <code>' + esc(cpm) + '</code></div>');
    if (da.cdn_hosts && da.cdn_hosts.length) artLines.push('<div><strong>Creative CDN Hosts:</strong> <code>' + esc(da.cdn_hosts.join(", ")) + '</code></div>');
    if (da.tracker_hosts && da.tracker_hosts.length) artLines.push('<div><strong>Impression/Click Trackers:</strong> <code>' + esc(da.tracker_hosts.join(", ")) + '</code></div>');
    if (da.skadnetwork_id) artLines.push('<div><strong>SKAdNetwork ID:</strong> <code>' + esc(da.skadnetwork_id) + '</code></div>');
    if (tr.app_ads_txt_url) {
      artLines.push('<div><strong>Developer app-ads.txt:</strong> <a href="' + esc(tr.app_ads_txt_url) + '" target="_blank" rel="noopener noreferrer" style="color:#175cd3;">' + esc(tr.app_ads_txt_url) + '</a> (' + Number(tr.app_ads_txt_total_entries || 0).toLocaleString("en-US") + ' lines)</div>');
    }
    if (tr.legal_seller_name) {
      artLines.push('<div><strong>Verified Legal Seller (sellers.json):</strong> ' + esc(tr.legal_seller_name) + '</div>');
    }

    var sections = [];
    sections.push(
      '<div style="display:flex;flex-wrap:wrap;gap:0.4rem;">' + badges.join("") + '</div>'
    );
    sections.push(
      '<div class="kl-drawer-section">' +
        '<h4>Reconstructed Supply Path (Hop by Hop)</h4>' +
        '<div class="kl-schain-ladder">' + ladderHtml + '</div>' +
      '</div>'
    );
    sections.push(
      '<div class="kl-drawer-section">' +
        '<h4>Wire Artifacts &amp; IAB Identity Verification</h4>' +
        '<div style="display:grid;gap:0.35rem;font-size:0.8rem;">' + (artLines.join("") || '<div>Verified via session capture</div>') + '</div>' +
      '</div>'
    );
    sections.push(
      '<div class="kl-drawer-section">' +
        '<h4>S2S Opacity &amp; Completeness Disclosure</h4>' +
        '<p style="margin:0;font-size:0.8rem;color:#344054;line-height:1.45;">' + esc(tr.s2s_opacity_boundary || "No literal OpenRTB schain object was emitted to the handset (complete=0).") + '</p>' +
      '</div>'
    );
    sections.push(
      '<div class="kl-drawer-section">' +
        '<h4>IAB OpenRTB schain-Aligned JSON Object</h4>' +
        '<pre class="kl-drawer-code">' + esc(JSON.stringify(sc.schain || {}, null, 2)) + '</pre>' +
      '</div>'
    );
    sections.push(
      '<div style="display:flex;flex-wrap:wrap;gap:0.5rem;">' +
        '<button type="button" class="kl-pill is-active" id="btn-copy-schain-obj">Copy IAB schain JSON</button>' +
        '<button type="button" class="kl-pill" id="btn-dl-schain-obj">Download Full Per-Ad JSON</button>' +
        '<a class="kl-pill" href="' + esc((chain.evidence && chain.evidence.findings_anchor) || "index.html") + '" style="text-decoration:none;">Findings Card →</a>' +
      '</div>'
    );

    body.innerHTML = sections.join("");
    var copyBtn = document.getElementById("btn-copy-schain-obj");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        copyText(JSON.stringify(sc.schain || {}, null, 2), "Copied IAB schain JSON");
      });
    }
    var dlBtn = document.getElementById("btn-dl-schain-obj");
    if (dlBtn) {
      dlBtn.addEventListener("click", function () {
        var safeId = String(chain.chain_id || "ad").replace(/[^a-zA-Z0-9._-]+/g, "_");
        downloadJsonFile(sc, "kidadlens_schain_" + safeId + ".json");
      });
    }

    backdrop.classList.add("is-visible");
    drawer.classList.add("is-open");
  }

  function closeEvidenceDrawer() {
    var drawer = document.getElementById("kl-evidence-drawer");
    var backdrop = document.getElementById("kl-drawer-backdrop");
    if (drawer) drawer.classList.remove("is-open");
    if (backdrop) backdrop.classList.remove("is-visible");
  }

  function renderGraphView(chains) {
    var canvas = document.getElementById("kl-graph-canvas");
    var inner = document.getElementById("kl-graph-inner");
    var svg = document.getElementById("kl-graph-svg");
    var layer = document.getElementById("kl-node-layer");
    if (!canvas || !inner || !svg || !layer) return;

    var vis = buildVisibleGraph(chains);
    var nodes = vis.nodes;
    var edges = vis.edges;

    if (!nodes.length) {
      inner.style.height = "260px";
      svg.innerHTML = "";
      layer.innerHTML = '<div style="padding:3rem;text-align:center;color:#52565e;">No confirmed positive chains match the current filter. <button class="kl-pill" id="btn-empty-reset" type="button" style="margin-left:0.5rem;">Reset Filters</button></div>';
      var rbtn = document.getElementById("btn-empty-reset");
      if (rbtn) rbtn.addEventListener("click", resetFilters);
      return;
    }

    var shellW = canvas.parentElement ? canvas.parentElement.clientWidth : 1240;
    var layout = computeLayout(nodes, edges, Math.max(1160, shellW));
    inner.style.height = layout.height + "px";
    canvas.style.width = layout.width + "px";
    svg.setAttribute("viewBox", "0 0 " + layout.width + " " + layout.height);
    svg.innerHTML = "";
    layer.innerHTML = "";

    var nodeLookup = {};
    nodes.forEach(function (n) { nodeLookup[n.id] = n; });
    var maxOcc = Math.max.apply(null, edges.map(function (e) { return e.vis_occurrences; }).concat([1]));

    edges.forEach(function (e) {
      var p1 = layout.pos[e.from];
      var p2 = layout.pos[e.to];
      if (!p1 || !p2) return;
      var x1 = p1.x + p1.w;
      var y1 = p1.y + p1.h / 2;
      var x2 = p2.x;
      var y2 = p2.y + p2.h / 2;
      var dx = Math.max(40, (x2 - x1) * 0.48);
      var dStr = "M " + x1 + " " + y1 + " C " + (x1 + dx) + " " + y1 + ", " + (x2 - dx) + " " + y2 + ", " + x2 + " " + y2;

      var col = edgeColor(e);
      var sw = edgeWidth(e.vis_occurrences, maxOcc);

      var g = document.createElementNS(SVG_NS, "g");
      g.setAttribute("class", "kl-edge-group" + (e.is_painpoint ? " is-painpoint-pulse" : ""));
      g.setAttribute("data-edge-id", e.id);
      g.setAttribute("data-chains", (e.vis_chain_ids || []).join(","));
      g.setAttribute("data-painpoint", e.is_painpoint ? "1" : "0");

      var hit = document.createElementNS(SVG_NS, "path");
      hit.setAttribute("class", "kl-edge-hit");
      hit.setAttribute("d", dStr);
      hit.setAttribute("stroke-width", String(Math.max(18, sw + 10)));
      g.appendChild(hit);

      var path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("class", "kl-edge-path");
      path.setAttribute("d", dStr);
      path.setAttribute("stroke", col);
      path.setAttribute("stroke-width", String(sw));
      path.setAttribute("stroke-opacity", e.is_painpoint ? "0.78" : (e.signal_state === "telemetry_boundary" ? "0.45" : "0.52"));
      if (e.signal_state === "telemetry_boundary") {
        path.setAttribute("stroke-dasharray", "6 5");
      }
      g.appendChild(path);

      if (e.is_painpoint) {
        var flow = document.createElementNS(SVG_NS, "path");
        flow.setAttribute("class", "kl-edge-flow");
        flow.setAttribute("d", dStr);
        flow.setAttribute("stroke", "#fee4e2");
        flow.setAttribute("stroke-width", String(Math.max(2, Math.min(4, sw * 0.35))));
        g.appendChild(flow);
      }

      if (STATE.showOccPills) {
        var mx = 0.125 * x1 + 0.375 * (x1 + dx) + 0.375 * (x2 - dx) + 0.125 * x2;
        var my = 0.125 * y1 + 0.375 * y1 + 0.375 * y2 + 0.125 * y2;
        var lbl = e.vis_occurrences + "×";
        var pw = Math.max(30, lbl.length * 7.5 + 12);

        var rect = document.createElementNS(SVG_NS, "rect");
        rect.setAttribute("class", "kl-edge-pill-bg");
        rect.setAttribute("x", String(Math.round(mx - pw / 2)));
        rect.setAttribute("y", String(Math.round(my - 9.5)));
        rect.setAttribute("width", String(pw));
        rect.setAttribute("height", "19");
        rect.setAttribute("fill", e.is_painpoint ? "#b42318" : "#ffffff");
        rect.setAttribute("stroke", col);
        g.appendChild(rect);

        var txt = document.createElementNS(SVG_NS, "text");
        txt.setAttribute("class", "kl-edge-pill-text");
        txt.setAttribute("x", String(Math.round(mx)));
        txt.setAttribute("y", String(Math.round(my)));
        txt.setAttribute("fill", e.is_painpoint ? "#ffffff" : "#111214");
        txt.textContent = lbl;
        g.appendChild(txt);
      }

      g.addEventListener("mouseenter", function (ev) {
        applySpotlight(e.vis_chain_ids, false);
        showEdgeHover(e, nodeLookup, ev);
      });
      g.addEventListener("mousemove", function (ev) {
        var card = document.getElementById("kl-hover-card");
        if (card && card.classList.contains("is-visible")) positionPopover(card, ev.clientX, ev.clientY);
      });
      g.addEventListener("mouseleave", function () {
        hideHover();
        applySpotlight(null, STATE.emphasizePainpoints);
      });
      g.addEventListener("click", function (ev) {
        ev.stopPropagation();
        openEdgeMenu(e, nodeLookup, ev);
      });
      g.addEventListener("contextmenu", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        openEdgeMenu(e, nodeLookup, ev);
      });

      svg.appendChild(g);
    });

    nodes.forEach(function (n) {
      var p = layout.pos[n.id];
      if (!p) return;
      var cls = ["kl-node"];
      if (n.is_painpoint) cls.push("is-painpoint");
      else if (n.telemetry_boundary || n.signal_state === "telemetry_boundary") cls.push("is-boundary");
      else if (n.signal_state === "intact") cls.push("is-intact");
      else cls.push("is-downstream");
      if (STATE.focus && STATE.focus.type === "node" && STATE.focus.id === n.id) cls.push("is-focused");

      var chipCls = n.is_painpoint ? "kl-sig-red"
        : (n.telemetry_boundary ? "kl-sig-slate"
        : (n.signal_state === "intact" ? "kl-sig-green" : "kl-sig-amber"));
      var chipLabel = n.is_painpoint ? (n.painpoint_badge || "SAFETY BROKEN")
        : (n.telemetry_boundary ? "HIDDEN AUCTION"
        : (n.signal_state === "intact" ? "KIDS’ FLAG ON" : (n.stage === 4 ? n.category_label : "AFTER BREAK")));

      var mediaHtml = "";
      if (n.stage === 0 && n.icon) {
        mediaHtml = '<img class="kl-node-icon" src="' + esc(n.icon) + '" alt="" />';
      } else if (n.stage === 4 && STATE.showThumbs && n.image_path) {
        mediaHtml = '<img class="kl-node-thumb" src="' + esc(n.image_path) + '" alt="" />';
      }

      var div = document.createElement("div");
      div.className = cls.join(" ");
      div.style.left = p.x + "px";
      div.style.top = p.y + "px";
      div.style.width = p.w + "px";
      div.style.height = p.h + "px";
      div.setAttribute("data-node-id", n.id);
      div.setAttribute("data-chains", (n.vis_chain_ids || []).join(","));
      div.setAttribute("tabindex", "0");
      div.setAttribute("role", "button");
      div.setAttribute("title", n.label + " — " + (n.subtitle || n.role) + " (" + n.vis_occurrences + "×)");

      var subText = n.subtitle || n.role;
      if (n.stage === 0 && n.developer_domain && n.app_ads_txt_entries) {
        subText = n.developer_domain + " · app-ads.txt";
      }

      div.innerHTML =
        '<div class="kl-node-top">' +
          mediaHtml +
          '<div class="kl-node-titles">' +
            '<div class="kl-node-name" title="' + esc(n.label) + '">' + esc(n.label) + '</div>' +
            '<div class="kl-node-sub" title="' + esc(subText) + '">' + esc(subText) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="kl-node-foot">' +
          '<span class="kl-sig-chip ' + chipCls + '">' + esc(chipLabel) + '</span>' +
          '<span class="kl-occ-tag">' + Number(n.vis_occurrences).toLocaleString("en-US") + '×</span>' +
        '</div>';

      div.addEventListener("mouseenter", function (ev) {
        applySpotlight(n.vis_chain_ids, false);
        showNodeHover(n, ev);
      });
      div.addEventListener("mousemove", function (ev) {
        var card = document.getElementById("kl-hover-card");
        if (card && card.classList.contains("is-visible")) positionPopover(card, ev.clientX, ev.clientY);
      });
      div.addEventListener("mouseleave", function () {
        hideHover();
        applySpotlight(null, STATE.emphasizePainpoints);
      });
      div.addEventListener("click", function (ev) {
        ev.stopPropagation();
        openNodeMenu(n, ev);
      });
      div.addEventListener("contextmenu", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        openNodeMenu(n, ev);
      });
      div.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          var r = div.getBoundingClientRect();
          openNodeMenu(n, { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
        }
      });

      layer.appendChild(div);
    });

    applySpotlight(null, STATE.emphasizePainpoints);
  }

  function renderMatrixView(chains) {
    var list = document.getElementById("net-matrix-list");
    if (!list || !TRACE) return;
    var nodeMap = {};
    (TRACE.graph.nodes || []).forEach(function (n) { nodeMap[n.id] = n; });

    if (!chains.length) {
      list.innerHTML = '<div class="kl-panel" style="text-align:center;color:#52565e;">No confirmed positive chains match the current filter.</div>';
      return;
    }

    list.innerHTML = chains.map(function (ch) {
      var cpm = fmtCpm(ch.observed_cpm_usd);
      var sc = ch.supply_chain || {};
      var tr = sc.transparency || {};
      var da = sc.delivery_artifacts || {};
      var schainNodes = (sc.schain && sc.schain.nodes) || [];
      var hopsHtml = (ch.hops || []).map(function (h) {
        var n = nodeMap[h.node_id] || { label: h.label || h.node_id, role: "" };
        var bCls = h.status === "painpoint" ? "kl-hop-box is-painpoint"
          : (h.status === "intact" ? "kl-hop-box is-intact"
          : (h.status === "telemetry_boundary" ? "kl-hop-box is-boundary" : "kl-hop-box"));
        var badge = h.status === "painpoint"
          ? '<span class="kl-sig-chip kl-sig-red">' + esc(h.painpoint_badge || "FAULT") + '</span>'
          : (h.status === "intact" ? '<span class="kl-sig-chip kl-sig-green">INTACT</span>'
          : (h.status === "telemetry_boundary" ? '<span class="kl-sig-chip kl-sig-slate">S2S</span>' : '<span class="kl-sig-chip kl-sig-amber">AFTER BREAK</span>'));
        var metaHint = "";
        if (h.stage === 0 && tr.developer_domain) {
          metaHint = "asi: " + tr.developer_domain;
        } else if (h.stage === 2 && tr.direct_seller_id) {
          metaHint = (tr.relationship ? tr.relationship + " · " : "") + "sid: " + String(tr.direct_seller_id).slice(0, 18) + (String(tr.direct_seller_id).length > 18 ? "…" : "");
        } else if (h.stage === 3) {
          if (tr.buyer_type === "s2s_opaque") metaHint = "S2S hidden · complete=0";
          else if (da.dsp_seat_id) metaHint = "seat #" + da.dsp_seat_id;
          else if (tr.buyer_type === "first_party_direct") metaHint = "first-party direct";
        } else if (h.stage === 4 && da.creative_id) {
          metaHint = "crid: " + da.creative_id;
        }
        return '<div class="' + bCls + '" data-inspect-node="' + esc(h.node_id) + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:0.3rem;margin-bottom:0.25rem;">' +
            '<strong style="font-size:0.8rem;">' + esc(n.label) + '</strong>' + badge +
          '</div>' +
          '<div style="color:#52565e;line-height:1.35;">' + esc(h.signal_out) + '</div>' +
          (metaHint ? '<div class="kl-hop-meta">' + esc(metaHint) + '</div>' : '') +
        '</div>';
      }).join("");

      var scTags = [];
      if (tr.app_ads_txt_verified) scTags.push('<span class="kl-schain-tag is-verified">app-ads.txt ✓</span>');
      if (tr.relationship) scTags.push('<span class="kl-schain-tag is-direct">' + esc(tr.relationship) + '</span>');
      if (tr.sellers_json_verified) scTags.push('<span class="kl-schain-tag is-verified">sellers.json ✓</span>');
      if (tr.buyer_type === "s2s_opaque") scTags.push('<span class="kl-schain-tag is-opaque">S2S Hidden · complete=0</span>');
      else if (tr.buyer_type === "first_party_direct") scTags.push('<span class="kl-schain-tag is-warn">First-Party Direct</span>');
      else scTags.push('<span class="kl-schain-tag is-warn">3rd-Party DSP (' + schainNodes.length + ' hops)</span>');

      var metaBits = [];
      if (tr.legal_seller_name) metaBits.push('<span><strong>Seller:</strong> ' + esc(tr.legal_seller_name) + '</span>');
      if (da.ad_unit_id) metaBits.push('<span><strong>Ad Unit:</strong> <code>' + esc(da.ad_unit_id) + '</code></span>');
      if (da.cdn_hosts && da.cdn_hosts.length) metaBits.push('<span><strong>CDN:</strong> <code>' + esc(da.cdn_hosts.slice(0, 2).join(", ")) + '</code></span>');
      if (da.tracker_hosts && da.tracker_hosts.length) metaBits.push('<span><strong>Trackers:</strong> <code>' + esc(da.tracker_hosts.slice(0, 2).join(", ")) + '</code></span>');

      return '<article class="kl-chain-card">' +
        '<div class="kl-chain-top">' +
          '<div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">' +
            (ch.image_path ? '<img src="' + esc(ch.image_path) + '" alt="' + esc(ch.brand) + '" style="width:52px;height:36px;object-fit:cover;border-radius:6px;background:#141519;border:1px solid #e5e2d9;" />' : '') +
            '<div>' +
              '<div style="font-weight:750;font-size:1rem;">' + esc(ch.app.app_title) + ' → ' + esc(ch.brand) + ' <span style="font-weight:600;color:#6e737d;">(' + esc(ch.category_label) + ')</span></div>' +
              '<div style="font-size:0.8rem;color:#b42318;font-weight:650;">' + esc(ch.fault_label) + (cpm ? ' · ' + esc(cpm) : '') + '</div>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">' +
            '<span class="kl-occ-tag" style="font-size:0.82rem;padding:0.25rem 0.6rem;">' + Number(ch.occurrences).toLocaleString("en-US") + '× observed</span>' +
            '<button type="button" class="kl-pill is-active" data-inspect-schain="' + esc(ch.chain_id) + '">Inspect schain</button>' +
            '<button type="button" class="kl-pill" data-copy-schain="' + esc(ch.chain_id) + '">Copy JSON</button>' +
            '<button type="button" class="kl-pill" data-focus-card="' + esc(ch.card_id) + '">Trace in Graph</button>' +
            '<a class="kl-pill" href="' + esc(ch.evidence.findings_anchor) + '" style="text-decoration:none;">Findings Card →</a>' +
          '</div>' +
        '</div>' +
        '<div class="kl-chain-hops">' + hopsHtml + '</div>' +
        '<div class="kl-schain-strip">' + scTags.join("") + metaBits.join("") + '</div>' +
      '</article>';
    }).join("");

    var chainById = {};
    chains.forEach(function (c) { chainById[c.chain_id] = c; });

    list.querySelectorAll("[data-inspect-schain]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cid = btn.getAttribute("data-inspect-schain");
        if (chainById[cid]) openSupplyChainDrawer(chainById[cid]);
      });
    });
    list.querySelectorAll("[data-copy-schain]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cid = btn.getAttribute("data-copy-schain");
        var ch = chainById[cid];
        if (ch && ch.supply_chain) {
          copyText(JSON.stringify(ch.supply_chain.schain || ch.supply_chain, null, 2), "Copied IAB schain JSON for " + ch.brand);
        }
      });
    });
    list.querySelectorAll("[data-focus-card]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cid = btn.getAttribute("data-focus-card");
        var cr = nodeMap["cr:" + cid];
        STATE.focus = { type: "card", id: cid, mode: "full", label: cr ? cr.brand : cid };
        STATE.view = "graph";
        syncFilterPills();
        renderAll();
      });
    });
    list.querySelectorAll("[data-inspect-node]").forEach(function (box) {
      box.addEventListener("click", function () {
        var nid = box.getAttribute("data-inspect-node");
        if (nodeMap[nid]) openEvidenceDrawer("node", nodeMap[nid], nodeMap);
      });
    });
  }

  function renderFaultCards() {
    var wrap = document.getElementById("net-fault-cards");
    if (!wrap || !TRACE) return;
    var s = TRACE.summary || {};
    var cbf = s.chains_by_fault || {};
    var obf = s.occurrences_by_fault || {};
    wrap.innerHTML = (TRACE.fault_legend || []).map(function (fl) {
      var nChains = cbf[fl.id] || 0;
      var nOcc = obf[fl.id] || 0;
      return '<div class="kl-panel" style="border-top:3px solid #b42318;">' +
        '<div style="font-size:0.72rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#b42318;margin-bottom:0.25rem;">Blame: ' + esc(fl.blame_owner) + '</div>' +
        '<h3 style="margin-bottom:0.45rem;">' + esc(fl.label) + '</h3>' +
        '<p style="margin:0 0 0.75rem;font-size:0.9rem;color:#52565e;">' + esc(fl.description) + '</p>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;">' +
          '<span style="font-size:0.82rem;font-weight:700;">' + nChains + ' chain' + (nChains === 1 ? '' : 's') + ' · ' + Number(nOcc).toLocaleString("en-US") + '× observed</span>' +
          '<button type="button" class="kl-pill" data-jump-fault="' + esc(fl.id) + '">Filter Graph →</button>' +
        '</div>' +
      '</div>';
    }).join("");

    wrap.querySelectorAll("[data-jump-fault]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        STATE.fault = btn.getAttribute("data-jump-fault") || "all";
        STATE.focus = null;
        syncFilterPills();
        renderAll();
        var g = document.getElementById("net-graph-view");
        if (g) g.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  function formatNameList(names) {
    if (!names || !names.length) return "";
    if (names.length === 1) return names[0];
    if (names.length === 2) return names[0] + " and " + names[1];
    return names.slice(0, -1).join(", ") + ", and " + names[names.length - 1];
  }

  function renderNarrativeLead() {
    var el = document.getElementById("net-narrative-lead");
    if (!el || !TRACE) return;
    var s = TRACE.summary || {};
    var abf = s.apps_by_fault || {};
    var anbf = s.app_names_by_fault || {};
    var obf = s.occurrences_by_fault || {};
    var nApps = Number(s.distinct_apps || 0);
    var nCards = Number(s.confirmed_cards || 0);
    var nOcc = Number(s.total_occurrences || 0);
    var nOff = Number(abf.any_flag_off_by_app || 0);
    var nMedOver = Number(abf.false_flag_and_mediation_override || 0);
    var nToddlerOff = Number(abf.false_or_missing_flag_by_app || 0);
    var nIgn = Number(abf.ignored_by_exchange_dsp || 0);
    var nDsps = Number(s.distinct_dsps || 0);
    var occIgn = Number(obf.ignored_by_exchange_dsp || 0);
    var offNames = formatNameList(anbf.any_flag_off_by_app || []);
    var ignNames = formatNameList(anbf.ignored_by_exchange_dsp || []);

    el.innerHTML =
      "So far, we have caught <strong>" + nApps + " kids’ apps</strong> delivering <strong>" + nCards +
      " verified gambling, alcohol, loan, or adult ads</strong> across <strong>" + nOcc.toLocaleString("en-US") +
      " confirmed impressions</strong>. <strong>" + nOff + " apps</strong>" +
      (offNames ? " (" + esc(offNames) + ")" : "") +
      " left the kids’ safety flag turned off, while <strong>" + nIgn + " iOS games</strong> ship <strong>AppLovin SDK v13</strong>, " +
      "which removed the child-safety switch (<code>aru</code>) and cleared <strong>" + occIgn.toLocaleString("en-US") +
      "</strong> adult fills across <strong>" + nDsps + " ad-buying brokers</strong> with zero server-side 4+ age gating. " +
      "<a href=\"stories.html\" style=\"font-weight:700;color:#b42318;\">Read Story #1 &amp; take action \u2192</a>";
  }

  function renderSummaryStats() {
    var s = (TRACE && TRACE.summary) || {};
    var cbf = s.chains_by_fault || {};
    var obf = s.occurrences_by_fault || {};
    var abf = s.apps_by_fault || {};
    var elChains = document.getElementById("net-stat-chains");
    var elChainsSub = document.getElementById("net-stat-chains-sub");
    var elOcc = document.getElementById("net-stat-occ");
    var elIgn = document.getElementById("net-stat-ignored");
    var elIgnSub = document.getElementById("net-stat-ignored-sub");
    var elFalse = document.getElementById("net-stat-false");
    var elFalseSub = document.getElementById("net-stat-false-sub");

    if (elChains) elChains.textContent = String(s.confirmed_chains || 0);
    if (elChainsSub) elChainsSub.textContent = (s.confirmed_cards || 0) + " verified bad ads across " + (s.distinct_apps || 0) + " kids’ apps";
    if (elOcc) elOcc.textContent = Number(s.total_occurrences || 0).toLocaleString("en-US") + "×";
    if (elIgn) elIgn.textContent = String(abf.ignored_by_exchange_dsp || 0) + " apps · " + String(cbf.ignored_by_exchange_dsp || 0) + " paths";
    if (elIgnSub) elIgnSub.textContent = Number(obf.ignored_by_exchange_dsp || 0).toLocaleString("en-US") + "× fills via AppLovin SDK v13 safety-switch trap (zero 4+/<13 gating)";
    var falseApps = Number(abf.any_flag_off_by_app || 0);
    var falseChains = (cbf.false_flag_and_mediation_override || 0) + (cbf.false_or_missing_flag_by_app || 0);
    var falseOcc = (obf.false_flag_and_mediation_override || 0) + (obf.false_or_missing_flag_by_app || 0);
    if (elFalse) elFalse.textContent = String(falseApps) + " apps · " + String(falseChains) + " paths";
    if (elFalseSub) elFalseSub.textContent = Number(falseOcc).toLocaleString("en-US") + "× deliveries after the app left the kids’ flag OFF";

    var scs = s.supply_chain_summary || {};
    var tot = Number(scs.total_chains || s.confirmed_chains || 0);
    if (tot > 0) {
      var pAppAds = document.getElementById("sc-pill-appads");
      var pSellers = document.getElementById("sc-pill-sellers");
      var pBuyers = document.getElementById("sc-pill-buyers");
      var pS2s = document.getElementById("sc-pill-s2s");
      if (pAppAds) pAppAds.textContent = (scs.app_ads_txt_verified_chains || 0) + "/" + tot + " app-ads.txt verified";
      if (pSellers) pSellers.textContent = (scs.sellers_json_verified_chains || 0) + "/" + tot + " sellers.json verified";
      if (pBuyers) pBuyers.textContent = (scs.resolved_buyer_chains || 0) + "/" + tot + " buyer resolved (" + (scs.third_party_dsp_chains || 0) + " DSP · " + (scs.first_party_direct_chains || 0) + " direct)";
      if (pS2s) pS2s.textContent = (scs.s2s_opaque_buyer_chains || 0) + "/" + tot + " hidden S2S buyer (complete=0)";
      var t3p = document.getElementById("sc-tbl-3p");
      var t1p = document.getElementById("sc-tbl-1p");
      var tS2s = document.getElementById("sc-tbl-s2s");
      if (t3p) t3p.innerHTML = "<strong>" + Number(scs.third_party_dsp_chains || 0).toLocaleString("en-US") + "</strong>";
      if (t1p) t1p.innerHTML = "<strong>" + Number(scs.first_party_direct_chains || 0).toLocaleString("en-US") + "</strong>";
      if (tS2s) tS2s.innerHTML = "<strong>" + Number(scs.s2s_opaque_buyer_chains || 0).toLocaleString("en-US") + "</strong>";
    }
  }

  function syncFilterPills() {
    document.querySelectorAll(".kl-pill[data-view]").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-view") === STATE.view);
    });
    document.querySelectorAll(".kl-pill[data-fault]").forEach(function (b) {
      var val = b.getAttribute("data-fault");
      b.classList.toggle("is-active", val === STATE.fault && val === "all");
      b.classList.toggle("is-red-active", val === STATE.fault && val !== "all");
    });
    document.querySelectorAll(".kl-pill[data-harm]").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-harm") === STATE.harm);
    });
    document.querySelectorAll(".kl-pill[data-buyer-type]").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-buyer-type") === STATE.buyerType);
    });
  }

  function resetFilters() {
    STATE.fault = "all";
    STATE.harm = "all";
    STATE.buyerType = "all";
    STATE.search = "";
    STATE.focus = null;
    STATE.emphasizePainpoints = false;
    var sInput = document.getElementById("net-search");
    if (sInput) sInput.value = "";
    var ppChk = document.getElementById("chk-painpoints");
    if (ppChk) ppChk.checked = false;
    syncFilterPills();
    renderAll();
  }

  function renderAll() {
    hideHover();
    hideCtxMenu();
    renderFocusBanner();
    var chains = getFilteredChains();
    var gSec = document.getElementById("net-graph-view");
    var mSec = document.getElementById("net-matrix-view");
    if (gSec) gSec.style.display = STATE.view === "graph" ? "block" : "none";
    if (mSec) mSec.style.display = STATE.view === "matrix" ? "block" : "none";
    if (STATE.view === "graph") renderGraphView(chains);
    else renderMatrixView(chains);
  }

  function applyQueryParams() {
    var params = new URLSearchParams(window.location.search);
    var cardId = params.get("card");
    var nodeId = params.get("node");
    var fault = params.get("fault");
    var nodeMap = {};
    (TRACE.graph.nodes || []).forEach(function (n) { nodeMap[n.id] = n; });

    if (fault && ["ignored_by_exchange_dsp", "false_flag_and_mediation_override", "false_or_missing_flag_by_app"].indexOf(fault) >= 0) {
      STATE.fault = fault;
    }
    if (cardId && nodeMap["cr:" + cardId]) {
      var cr = nodeMap["cr:" + cardId];
      STATE.focus = { type: "card", id: cardId, mode: "full", label: cr.brand + " (" + cr.category_label + ")" };
    } else if (nodeId && nodeMap[nodeId]) {
      STATE.focus = { type: "node", id: nodeId, mode: "full", label: nodeMap[nodeId].label };
    }
  }

  function bindControls() {
    document.querySelectorAll(".kl-pill[data-view]").forEach(function (b) {
      b.addEventListener("click", function () {
        STATE.view = b.getAttribute("data-view") || "graph";
        syncFilterPills();
        renderAll();
      });
    });
    document.querySelectorAll(".kl-pill[data-fault]").forEach(function (b) {
      b.addEventListener("click", function () {
        STATE.fault = b.getAttribute("data-fault") || "all";
        syncFilterPills();
        renderAll();
      });
    });
    document.querySelectorAll(".kl-pill[data-harm]").forEach(function (b) {
      b.addEventListener("click", function () {
        STATE.harm = b.getAttribute("data-harm") || "all";
        syncFilterPills();
        renderAll();
      });
    });
    document.querySelectorAll(".kl-pill[data-buyer-type]").forEach(function (b) {
      b.addEventListener("click", function () {
        STATE.buyerType = b.getAttribute("data-buyer-type") || "all";
        syncFilterPills();
        renderAll();
      });
    });
    var btnDlSchain = document.getElementById("btn-download-schain");
    if (btnDlSchain) {
      btnDlSchain.addEventListener("click", function () {
        var visible = getFilteredChains();
        downloadJsonFile({
          schema: "kidadlens-ad-schain-bundle/1",
          generated_utc: (TRACE && TRACE.generated_utc) || "",
          privacy_boundary: "Aggregate verified delivery paths and IAB app-ads.txt/sellers.json reconstructions only; no individual impression logs or device identifiers.",
          count: visible.length,
          supply_chains: visible.map(function (c) { return c.supply_chain; }),
        }, "kidadlens_programmatic_supply_chains.json");
      });
    }
    var btnOpenMatrix = document.getElementById("btn-open-matrix-schain");
    if (btnOpenMatrix) {
      btnOpenMatrix.addEventListener("click", function () {
        STATE.view = "matrix";
        syncFilterPills();
        renderAll();
        var m = document.getElementById("net-matrix-view");
        if (m) m.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
    var sInput = document.getElementById("net-search");
    if (sInput) {
      sInput.addEventListener("input", function () {
        STATE.search = sInput.value || "";
        renderAll();
      });
    }
    var btnReset = document.getElementById("btn-reset-view");
    if (btnReset) btnReset.addEventListener("click", resetFilters);
    var btnClear = document.getElementById("btn-clear-focus");
    if (btnClear) {
      btnClear.addEventListener("click", function () {
        STATE.focus = null;
        renderAll();
      });
    }
    var chkPP = document.getElementById("chk-painpoints");
    if (chkPP) {
      chkPP.addEventListener("change", function () {
        STATE.emphasizePainpoints = !!chkPP.checked;
        applySpotlight(null, STATE.emphasizePainpoints);
      });
    }
    var chkOcc = document.getElementById("chk-occ-pills");
    if (chkOcc) {
      chkOcc.addEventListener("change", function () {
        STATE.showOccPills = !!chkOcc.checked;
        renderAll();
      });
    }
    var chkTh = document.getElementById("chk-thumbs");
    if (chkTh) {
      chkTh.addEventListener("change", function () {
        STATE.showThumbs = !!chkTh.checked;
        renderAll();
      });
    }

    var dClose = document.getElementById("drawer-close");
    var dBack = document.getElementById("kl-drawer-backdrop");
    if (dClose) dClose.addEventListener("click", closeEvidenceDrawer);
    if (dBack) dBack.addEventListener("click", closeEvidenceDrawer);

    document.addEventListener("click", function (ev) {
      var menu = document.getElementById("kl-ctx-menu");
      if (menu && !menu.contains(ev.target)) hideCtxMenu();
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") {
        hideCtxMenu();
        hideHover();
        closeEvidenceDrawer();
      }
    });
    var resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (TRACE && STATE.view === "graph") renderAll();
      }, 160);
    });
  }

  fetch("data/network_trace.json", { cache: "no-store" })
    .then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(function (doc) {
      TRACE = doc;
      bindControls();
      applyQueryParams();
      renderStageHeaders();
      renderNarrativeLead();
      renderSummaryStats();
      renderFaultCards();
      syncFilterPills();
      renderAll();
    })
    .catch(function (err) {
      var layer = document.getElementById("kl-node-layer");
      if (layer) layer.innerHTML = '<p style="padding:2rem;color:#b42318;">Unable to load COPPA network trace (' + esc(err && err.message) + ').</p>';
    });
})();
