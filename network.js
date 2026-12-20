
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
    showOccPills: false,
    showThumbs: true,
    focus: null, // { type: "node"|"edge"|"card", id: string, mode: "full"|"upstream"|"downstream"|"painpoints", label: string }
    hoverTarget: null,
  };

  var SVG_NS = "http://www.w3.org/2000/svg";
  var NODE_W = 212;
  var NODE_H = 68;
  var COL_GAP = 42;
  var PAD_X = 22;
  var PAD_Y = 20;
  var ROW_GAP = 12;

  function harmOutcomeBucket(catLabel) {
    var s = String(catLabel || "").toLowerCase();
    if (s.indexOf("slot cash") >= 0) {
      return { id: "harm:slot_cash_lure", label: "Slot Cash Lures", short: "Cash-out slot bait", chip: "17+ CASH LURE" };
    }
    if (s.indexOf("loan") >= 0 || s.indexOf("credit") >= 0 || s.indexOf("crypto") >= 0 || s.indexOf("deceptive") >= 0) {
      return { id: "harm:finance_credit", label: "Loans, Credit & Crypto", short: "Installment, credit & scam bait", chip: "18+ FINANCE" };
    }
    if (s.indexOf("social") >= 0) {
      return { id: "harm:social_13plus", label: "13+ Social & Shopping", short: "TikTok & Meta Reels", chip: "13+ SOCIAL" };
    }
    if (s.indexOf("casino") >= 0 || s.indexOf("sweepstakes") >= 0) {
      return { id: "harm:online_casino", label: "Online & Sweepstakes Casino", short: "Real-money & sweepstakes slots", chip: "18+/21+ CASINO" };
    }
    if (s.indexOf("betting") >= 0 || s.indexOf("sports") >= 0) {
      return { id: "harm:sports_betting", label: "Sports Betting", short: "Sportsbook wagering apps", chip: "21+ BETTING" };
    }
    if (s.indexOf("cannabis") >= 0 || s.indexOf("tobacco") >= 0 || s.indexOf("vape") >= 0 || s.indexOf("alcohol") >= 0) {
      return { id: "harm:substances", label: "Alcohol, Cannabis & Vape", short: "21+ age-restricted products", chip: "21+ RESTRICTED" };
    }
    return { id: "harm:mature_adult", label: "Adult, AI Chat & Mature", short: "17+ mature & explicit content", chip: "17+ MATURE" };
  }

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
        if (f.type === "node") {
          if (String(f.id || "").indexOf("harm:") === 0) {
            if (harmOutcomeBucket(ch.category_label).id !== f.id) return false;
          } else if ((ch.node_ids || []).indexOf(f.id) < 0) {
            return false;
          }
        }
        if (f.type === "edge") {
          if (String(f.id || "").indexOf("->harm:") >= 0) {
            var parts = String(f.id).split("->");
            var srcId = parts[0];
            var dstHarm = parts[1];
            if ((ch.node_ids || []).indexOf(srcId) < 0 || harmOutcomeBucket(ch.category_label).id !== dstHarm) return false;
          } else if ((ch.edge_ids || []).indexOf(f.id) < 0) {
            return false;
          }
        }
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
    var focusStage = null;
    if (focusId) {
      if (String(focusId).indexOf("harm:") === 0) focusStage = 4;
      else if (nodeMap[focusId]) focusStage = nodeMap[focusId].stage;
    }

    var visNodes = {};
    var visEdges = {};

    function ensureHarmNode(ch, crNode) {
      var b = harmOutcomeBucket(ch.category_label);
      if (!visNodes[b.id]) {
        visNodes[b.id] = {
          id: b.id,
          stage: 4,
          role: "Harm Category Outcome",
          label: b.label,
          subtitle: b.short,
          category_label: b.chip,
          is_harm_group: true,
          is_painpoint: false,
          telemetry_boundary: false,
          signal_state: "downstream_after_break",
          signal_in: "Adult/restricted creative delivered to kids’ screen",
          signal_out: "Verified harmful ad caught inside kids’ game",
          occurrences: 0,
          vis_occurrences: 0,
          vis_chain_ids: [],
          chain_ids: [],
          card_ids: [],
          cards_count: 0,
          sample_thumbs: [],
          brands: [],
          wire_signals: [],
          wire_hosts: [],
          receipts: [],
          _cardSet: {},
          _brandSet: {},
          _hostSet: {},
        };
      }
      var hn = visNodes[b.id];
      hn.occurrences += ch.occurrences;
      hn.vis_occurrences += ch.occurrences;
      hn.vis_chain_ids.push(ch.chain_id);
      hn.chain_ids.push(ch.chain_id);
      if (ch.card_id && !hn._cardSet[ch.card_id]) {
        hn._cardSet[ch.card_id] = true;
        hn.card_ids.push(ch.card_id);
        hn.cards_count = hn.card_ids.length;
        if (ch.image_path && hn.sample_thumbs.length < 3) {
          hn.sample_thumbs.push({ src: ch.image_path, brand: ch.brand || "" });
        }
      }
      if (ch.brand && !hn._brandSet[ch.brand]) {
        hn._brandSet[ch.brand] = true;
        hn.brands.push(ch.brand);
      }
      if (crNode && crNode.wire_hosts) {
        crNode.wire_hosts.forEach(function (h) {
          if (h && !hn._hostSet[h]) {
            hn._hostSet[h] = true;
            hn.wire_hosts.push(h);
          }
        });
      }
      return hn;
    }

    chains.forEach(function (ch) {
      var nids = ch.node_ids || [];
      var eids = ch.edge_ids || [];
      var blameN = new Set(ch.blame_node_ids || []);
      var blameE = new Set(ch.blame_edge_ids || []);
      var mappedByRaw = {};

      nids.forEach(function (nid) {
        var n = nodeMap[nid];
        if (!n) return;
        if (focusStage != null) {
          if (focusMode === "upstream" && n.stage > focusStage) return;
          if (focusMode === "downstream" && n.stage < focusStage) return;
        }
        if (n.stage === 4) {
          var b = harmOutcomeBucket(ch.category_label);
          if (focusMode === "painpoints" && !blameN.has(nid) && b.id !== focusId) return;
          var hn = ensureHarmNode(ch, n);
          mappedByRaw[nid] = hn.id;
          return;
        }
        if (focusMode === "painpoints" && !blameN.has(nid) && nid !== focusId) return;
        if (!visNodes[nid]) {
          visNodes[nid] = Object.assign({}, n, {
            vis_occurrences: 0,
            vis_chain_ids: [],
          });
        }
        visNodes[nid].vis_occurrences += ch.occurrences;
        visNodes[nid].vis_chain_ids.push(ch.chain_id);
        mappedByRaw[nid] = nid;
      });

      eids.forEach(function (eid) {
        var e = edgeMap[eid];
        if (!e) return;
        var src = mappedByRaw[e.from];
        var dst = mappedByRaw[e.to];
        if (!src || !dst || !visNodes[src] || !visNodes[dst]) return;
        if (focusMode === "painpoints" && !blameE.has(eid)) return;
        var foldedId = dst.indexOf("harm:") === 0 ? (src + "->" + dst) : eid;
        if (!visEdges[foldedId]) {
          visEdges[foldedId] = Object.assign({}, e, {
            id: foldedId,
            from: src,
            to: dst,
            vis_occurrences: 0,
            vis_chain_ids: [],
            card_ids: [],
            cards_count: 0,
            _cardSet: {},
          });
        }
        var fe = visEdges[foldedId];
        fe.vis_occurrences += ch.occurrences;
        fe.vis_chain_ids.push(ch.chain_id);
        if (e.is_painpoint) fe.is_painpoint = true;
        if (ch.card_id && !fe._cardSet[ch.card_id]) {
          fe._cardSet[ch.card_id] = true;
          fe.card_ids.push(ch.card_id);
          fe.cards_count = fe.card_ids.length;
        }
      });
    });

    var nodes = Object.keys(visNodes).map(function (nid) {
      var n = visNodes[nid];
      if (n.is_harm_group) {
        var bCount = n.brands.length;
        var sampleB = n.brands.slice(0, 3).join(", ") + (bCount > 3 ? " +" + (bCount - 3) + " more" : "");
        n.subtitle = n.cards_count + " verified ad" + (n.cards_count === 1 ? "" : "s") + (sampleB ? " · " + sampleB : "");
        n.wire_signals = [
          n.cards_count + " distinct confirmed harmful creatives across " + bCount + " advertiser brand" + (bCount === 1 ? "" : "s"),
          "Advertisers: " + n.brands.slice(0, 8).join(", ") + (bCount > 8 ? " (+" + (bCount - 8) + " more)" : ""),
        ];
      }
      return n;
    });

    var outTotals = {};
    Object.keys(visEdges).forEach(function (eid) {
      var e = visEdges[eid];
      outTotals[e.from] = (outTotals[e.from] || 0) + e.vis_occurrences;
    });

    var edges = Object.keys(visEdges).map(function (eid) {
      var e = visEdges[eid];
      var denom = Math.max(1, outTotals[e.from] || 1);
      e.vis_share_pct = Math.round((1000 * e.vis_occurrences) / denom) / 10;
      return e;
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
    el.innerHTML = (TRACE.stages || []).map(function (st, idx) {
      var title = idx === 4 ? "5. Harm Category" : st.title;
      var sub = idx === 4 ? "Grouped bad ads kids saw (click to view)" : st.subtitle;
      return '<div class="kl-stage-head">' +
        '<span class="kl-stage-title">' + esc(title) + '</span>' +
        '<span class="kl-stage-sub">' + esc(sub) + '</span>' +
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
              return '<div style="display:flex;align-items:center;justify-content:space-between;gap:0.65rem;padding:0.45rem 0.55rem;border:1px solid #e5e2d9;border-radius:8px;background:#fff;">' +
                '<a href="' + esc(cr.findings_anchor) + '" style="display:flex;align-items:center;gap:0.65rem;text-decoration:none;color:inherit;min-width:0;flex:1;">' +
                  (cr.image_path ? '<img src="' + esc(cr.image_path) + '" alt="' + esc(cr.brand) + '" style="width:52px;height:36px;object-fit:cover;border-radius:5px;background:#141519;flex-shrink:0;" />' : '') +
                  '<div style="min-width:0;">' +
                    '<div style="font-weight:700;font-size:0.86rem;">' + esc(cr.brand) + ' <span style="font-weight:500;color:#6e737d;">· ' + esc(cr.category_label) + '</span></div>' +
                    '<div style="font-size:0.75rem;color:#175cd3;">View card on Findings →</div>' +
                  '</div>' +
                '</a>' +
                '<button type="button" class="kl-pill" data-drawer-card-schain="' + esc(cr.card_id) + '" style="flex-shrink:0;">Supply Path →</button>' +
              '</div>';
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
    body.querySelectorAll("[data-drawer-card-schain]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cid = btn.getAttribute("data-drawer-card-schain");
        var ch = (TRACE && TRACE.chains || []).find(function (c) { return c.card_id === cid; });
        if (ch && ch.supply_chain) openSupplyChainDrawer(ch);
      });
    });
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
      publisher: "Kids’ App",
      mediation: "Gatekeeper",
      mediation_exchange: "Exchange",
      exchange: "Exchange",
      dsp_buyer: "3rd-Party DSP",
      first_party_dsp: "Direct Network",
      s2s_opaque_buyer: "S2S Wall",
    };

    var relayHtml = '<div class="kl-relay-strip">' +
      hops.map(function (h) {
        var isOpaque = h.role === "s2s_opaque_buyer";
        var isFault = (h.role === "mediation_exchange" || h.role === "exchange") && chain.fault_class === "ignored_by_exchange_dsp";
        var stCls = isOpaque
          ? "kl-relay-station is-opaque"
          : (isFault ? "kl-relay-station is-fault" : (h.sellers_json_verified || h.relationship === "DIRECT" || h.role === "publisher" ? "kl-relay-station is-verified" : "kl-relay-station"));
        var glyph = isOpaque ? "?" : (isFault ? "✕" : "✓");
        var metaBits = [];
        if (h.asi) metaBits.push('<code>' + esc(h.asi) + '</code>');
        if (h.relationship) metaBits.push(esc(h.relationship));
        if (h.clearing_cpm_usd != null) metaBits.push('<strong>' + esc(fmtCpm(h.clearing_cpm_usd)) + '</strong>');
        else if (h.sid && h.role === "dsp_buyer") metaBits.push('<code>' + esc(h.sid) + '</code>');
        else if (isOpaque) metaBits.push('complete=0');
        return '<div class="' + stCls + '">' +
          '<div class="kl-relay-dot" aria-hidden="true">' + glyph + '</div>' +
          '<div class="kl-relay-role">' + esc(roleLabels[h.role] || h.role) + '</div>' +
          '<div class="kl-relay-name">' + esc(h.name || h.asi || "Hidden") + '</div>' +
          '<div class="kl-relay-meta">' + metaBits.join(" · ") + '</div>' +
        '</div>';
      }).join("") +
    '</div>';

    var specCells = [];
    if (tr.legal_seller_name) specCells.push({ k: "Legal Seller (sellers.json)", v: tr.legal_seller_name + (tr.relationship ? " (" + tr.relationship + ")" : "") });
    if (cpm) specCells.push({ k: "Measured Clearing Bid", v: cpm });
    if (da.dsp_seat_id) specCells.push({ k: "Buyer Seat ID", v: "#" + da.dsp_seat_id });
    if (da.ad_unit_id) specCells.push({ k: "Ad Unit / Placement", v: da.ad_unit_id + (da.ad_format ? " (" + da.ad_format + ")" : "") });
    if (da.creative_id) specCells.push({ k: "Creative ID", v: da.creative_id });
    if (da.adomain) specCells.push({ k: "Advertiser Domain", v: da.adomain });
    if (da.cdn_hosts && da.cdn_hosts.length) specCells.push({ k: "Creative CDN Hosts", v: da.cdn_hosts.join(", ") });
    if (da.tracker_hosts && da.tracker_hosts.length) specCells.push({ k: "Impression / Click Trackers", v: da.tracker_hosts.join(", ") });
    if (tr.app_ads_txt_url) specCells.push({ k: "app-ads.txt Verification", v: tr.app_ads_txt_url + " (" + Number(tr.app_ads_txt_total_entries || 0).toLocaleString("en-US") + " lines)" });

    var sections = [];
    sections.push(
      '<div style="display:flex;align-items:center;gap:0.85rem;padding:0.75rem;background:#fff;border:1px solid #e5e2d9;border-radius:10px;">' +
        (chain.image_path ? '<img src="' + esc(chain.image_path) + '" alt="' + esc(chain.brand) + '" style="width:68px;height:48px;object-fit:cover;border-radius:6px;background:#141519;flex-shrink:0;" />' : '') +
        '<div style="min-width:0;display:grid;gap:0.3rem;">' +
          '<div style="font-size:0.8rem;color:#b42318;font-weight:700;">' + esc(chain.fault_label || "Child-safety breakdown") + '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:0.35rem;">' + badges.join("") + '</div>' +
        '</div>' +
      '</div>'
    );
    sections.push(
      '<div class="kl-drawer-section">' +
        '<h4>Visual Supply-Path Pipeline</h4>' +
        relayHtml +
        '<p style="margin:0.55rem 0 0;font-size:0.77rem;color:#475467;line-height:1.45;">' + esc(tr.s2s_opacity_boundary || "No literal OpenRTB schain object was emitted to the handset (complete=0).") + '</p>' +
      '</div>'
    );
    sections.push(
      '<div class="kl-drawer-section">' +
        '<h4>Verified Wire &amp; IAB Identity Facts</h4>' +
        '<div class="kl-spec-grid">' +
          specCells.map(function (c) {
            return '<div class="kl-spec-cell"><span class="kl-spec-k">' + esc(c.k) + '</span><span class="kl-spec-v">' + esc(c.v) + '</span></div>';
          }).join("") +
        '</div>' +
      '</div>'
    );
    sections.push(
      '<details class="kl-schain-raw-toggle">' +
        '<summary>Raw IAB OpenRTB <code>schain</code> JSON (' + hops.length + ' hops · complete=0)</summary>' +
        '<pre class="kl-drawer-code">' + esc(JSON.stringify(sc.schain || {}, null, 2)) + '</pre>' +
      '</details>'
    );
    sections.push(
      '<div style="display:flex;flex-wrap:wrap;gap:0.5rem;">' +
        '<button type="button" class="kl-pill is-active" id="btn-copy-schain-obj">Copy IAB schain JSON</button>' +
        '<button type="button" class="kl-pill" id="btn-dl-schain-obj">Download Path JSON</button>' +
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
      } else if (n.stage === 4 && STATE.showThumbs && n.sample_thumbs && n.sample_thumbs.length) {
        var extraCnt = Math.max(0, Number(n.cards_count || 0) - n.sample_thumbs.length);
        mediaHtml = '<div class="kl-node-thumb-stack">' +
          n.sample_thumbs.map(function (t) {
            return '<img class="kl-node-thumb-mini" src="' + esc(t.src) + '" alt="" />';
          }).join("") +
          (extraCnt > 0 ? '<span class="kl-node-thumb-more">+' + extraCnt + '</span>' : '') +
        '</div>';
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
      var stageRoleLbls = ["Kids’ App", "Gatekeeper", "Ad Exchange", "Ad Buyer", "Bad Ad"];
      var hopsHtml = '<div class="kl-relay-strip">' +
        (ch.hops || []).map(function (h) {
          var n = nodeMap[h.node_id] || { label: h.label || h.node_id, role: "" };
          var isOpaque = h.status === "telemetry_boundary";
          var isFault = h.status === "painpoint";
          var isOk = h.status === "intact" || (h.stage === 0 && tr.app_ads_txt_verified) || (h.stage === 2 && tr.sellers_json_verified && !isFault);
          var stCls = isFault ? "kl-relay-station is-fault"
            : (isOpaque ? "kl-relay-station is-opaque"
            : (isOk ? "kl-relay-station is-verified" : "kl-relay-station"));
          var glyph = isFault ? "✕" : (isOpaque ? "?" : (isOk ? "✓" : String((h.stage || 0) + 1)));
          var metaHint = "";
          if (h.stage === 0 && tr.developer_domain) {
            metaHint = '<code>' + esc(tr.developer_domain) + '</code>' + (tr.app_ads_txt_verified ? ' · app-ads.txt ✓' : '');
          } else if (h.stage === 2) {
            metaHint = (tr.relationship ? esc(tr.relationship) + ' · ' : '') + (tr.sellers_json_verified ? 'sellers.json ✓' : 'exchange');
          } else if (h.stage === 3) {
            if (tr.buyer_type === "s2s_opaque") metaHint = 'Hidden S2S · <code>complete=0</code>';
            else if (da.dsp_seat_id) metaHint = 'Seat <code>#' + esc(da.dsp_seat_id) + '</code>' + (cpm ? ' · ' + esc(cpm) : '');
            else if (tr.buyer_type === "first_party_direct") metaHint = 'First-Party Direct' + (cpm ? ' · ' + esc(cpm) : '');
          } else if (h.stage === 4) {
            metaHint = esc(ch.category_label) + (da.adomain ? ' · <code>' + esc(da.adomain) + '</code>' : '');
          } else {
            metaHint = esc(h.painpoint_badge || h.signal_out || "");
          }
          return '<div class="' + stCls + '" data-inspect-node="' + esc(h.node_id) + '" style="cursor:pointer;">' +
            '<div class="kl-relay-dot" aria-hidden="true">' + glyph + '</div>' +
            '<div class="kl-relay-role">' + esc(stageRoleLbls[h.stage] || "Hop") + '</div>' +
            '<div class="kl-relay-name">' + esc(n.label) + '</div>' +
            '<div class="kl-relay-meta">' + metaHint + '</div>' +
          '</div>';
        }).join("") +
      '</div>';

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
            '<button type="button" class="kl-pill is-active" data-inspect-schain="' + esc(ch.chain_id) + '">Visual Trace →</button>' +
            '<button type="button" class="kl-pill" data-copy-schain="' + esc(ch.chain_id) + '">Copy JSON</button>' +
            '<button type="button" class="kl-pill" data-focus-card="' + esc(ch.card_id) + '">Trace in Graph</button>' +
            '<a class="kl-pill" href="' + esc(ch.evidence.findings_anchor) + '" style="text-decoration:none;">Findings Card →</a>' +
          '</div>' +
        '</div>' +
        hopsHtml +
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
      " verified age-inappropriate ads (" + (function(){ var seen = {}, sc = 0; (TRACE.chains || []).forEach(function(ch){ var cid = ch.card_id || ch.id; if (!cid || seen[cid]) return; seen[cid] = 1; var cat = String(ch.category_label || ch.harm_category || "").toLowerCase(); if (cat.indexOf("social") >= 0) sc++; }); return Math.max(0, nCards - sc) + " adult-restricted + " + sc + " 13+ social promos"; })() + ")</strong> across <strong>" + nOcc.toLocaleString("en-US") +
      " lab-reproduced &amp; in-game fills</strong> (not real child screen impressions). <strong>" + nOff + " apps</strong>" +
      (offNames ? " (" + esc(offNames) + ")" : "") +
      " left the kids’ safety flag turned off, while <strong>" + nIgn + " Android &amp; iOS games</strong> (47 Android, 11 iOS) ship <strong>AppLovin SDK v13</strong>, " +
      "which removed the child-safety switch (<code>aru</code>) and cleared <strong>" + occIgn.toLocaleString("en-US") +
      "</strong> lab-reproduced &amp; in-game fills across <strong>" + nDsps + " ad-buying brokers</strong> with zero server-side 4+ age gating. " +
      "<a href=\"stories.html\" class=\"kl-net-story-link\">Read Story #1 &amp; take action \u2192</a>";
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

    if (elChains) elChains.textContent = Number(s.confirmed_chains || 0).toLocaleString("en-US");
    if (elChainsSub) elChainsSub.textContent = (s.confirmed_cards || 0) + " verified bad ads across " + (s.distinct_apps || 0) + " kids’ apps";
    if (elOcc) elOcc.textContent = Number(s.total_occurrences || 0).toLocaleString("en-US") + "×";
    if (elIgn) elIgn.textContent = String(abf.ignored_by_exchange_dsp || 0) + " apps · " + Number(cbf.ignored_by_exchange_dsp || 0).toLocaleString("en-US") + " paths";
    if (elIgnSub) elIgnSub.textContent = Number(obf.ignored_by_exchange_dsp || 0).toLocaleString("en-US") + "× fills via AppLovin SDK v13 safety-switch trap (zero 4+/<13 gating)";
    var falseApps = Number(abf.any_flag_off_by_app || 0);
    var falseChains = (cbf.false_flag_and_mediation_override || 0) + (cbf.false_or_missing_flag_by_app || 0);
    var falseOcc = (obf.false_flag_and_mediation_override || 0) + (obf.false_or_missing_flag_by_app || 0);
    if (elFalse) elFalse.textContent = String(falseApps) + " apps · " + String(falseChains) + " paths";
    if (elFalseSub) elFalseSub.textContent = Number(falseOcc).toLocaleString("en-US") + "× deliveries after the app left the kids’ flag OFF";

    var scs = s.supply_chain_summary || {};
    var tot = Number(scs.total_chains || s.confirmed_chains || 0);
    if (tot > 0) {
      var nAppAds = Number(scs.app_ads_txt_verified_chains || 0);
      var nSellers = Number(scs.sellers_json_verified_chains || 0);
      var n3p = Number(scs.third_party_dsp_chains || 0);
      var n1p = Number(scs.first_party_direct_chains || 0);
      var nS2s = Number(scs.s2s_opaque_buyer_chains || 0);
      var nWire = Number(scs.literal_schain_on_wire_chains || 0);
      function fmtPct(num, den) {
        if (!den) return "0.0%";
        if (num === den) return "100%";
        var p = (100 * num) / den;
        return Math.min(99.9, p).toFixed(1) + "%";
      }
      var pAppAds = document.getElementById("sc-pill-appads");
      var pSellers = document.getElementById("sc-pill-sellers");
      var pBuyers = document.getElementById("sc-pill-buyers");
      var pDirect = document.getElementById("sc-pill-direct");
      var pS2s = document.getElementById("sc-pill-s2s");
      var pWire = document.getElementById("sc-pill-wire");
      if (pAppAds) pAppAds.textContent = nAppAds.toLocaleString("en-US") + "/" + tot.toLocaleString("en-US") + " (" + fmtPct(nAppAds, tot) + ")";
      if (pSellers) pSellers.textContent = nSellers.toLocaleString("en-US") + "/" + tot.toLocaleString("en-US") + " (" + fmtPct(nSellers, tot) + ")";
      if (pBuyers) pBuyers.textContent = n3p.toLocaleString("en-US") + " Named 3rd-Party DSP (" + fmtPct(n3p, tot) + ")";
      if (pDirect) pDirect.textContent = n1p.toLocaleString("en-US") + " First-Party Direct (" + fmtPct(n1p, tot) + ")";
      if (pS2s) pS2s.textContent = nS2s.toLocaleString("en-US") + " Hidden S2S Buyer · complete=0 (" + fmtPct(nS2s, tot) + ")";
      if (pWire) pWire.textContent = nWire.toLocaleString("en-US") + "/" + tot.toLocaleString("en-US") + " (" + fmtPct(nWire, tot) + " on handset wire · S2S reconstructed)";

      var bAppAds = document.getElementById("sc-bar-appads");
      var bSellers = document.getElementById("sc-bar-sellers");
      var bWire = document.getElementById("sc-bar-wire");
      if (bAppAds) bAppAds.style.width = ((100 * nAppAds) / tot).toFixed(1) + "%";
      if (bSellers) bSellers.style.width = ((100 * nSellers) / tot).toFixed(1) + "%";
      if (bWire) bWire.style.width = Math.max(2, (100 * nWire) / tot).toFixed(1) + "%";

      var seg3p = document.querySelector('#sc-buyer-stacked [data-buyer-seg="third_party_dsp"]');
      var seg1p = document.querySelector('#sc-buyer-stacked [data-buyer-seg="first_party_direct"]');
      var segS2s = document.querySelector('#sc-buyer-stacked [data-buyer-seg="s2s_opaque"]');
      if (seg3p) { seg3p.style.width = ((100 * n3p) / tot).toFixed(1) + "%"; seg3p.innerHTML = "<span>" + n3p + " DSP</span>"; }
      if (seg1p) { seg1p.style.width = ((100 * n1p) / tot).toFixed(1) + "%"; seg1p.innerHTML = "<span>" + n1p + " Direct</span>"; }
      if (segS2s) { segS2s.style.width = ((100 * nS2s) / tot).toFixed(1) + "%"; segS2s.innerHTML = "<span>" + nS2s + " S2S</span>"; }

      var t3p = document.getElementById("sc-tbl-3p");
      var t1p = document.getElementById("sc-tbl-1p");
      var tS2s = document.getElementById("sc-tbl-s2s");
      if (t3p) t3p.innerHTML = "<strong>" + n3p.toLocaleString("en-US") + "</strong>";
      if (t1p) t1p.innerHTML = "<strong>" + n1p.toLocaleString("en-US") + "</strong>";
      if (tS2s) tS2s.innerHTML = "<strong>" + nS2s.toLocaleString("en-US") + "</strong>";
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
    document.querySelectorAll(".kl-stacked-seg[data-buyer-seg]").forEach(function (seg) {
      var v = seg.getAttribute("data-buyer-seg");
      seg.classList.toggle("is-muted", STATE.buyerType !== "all" && STATE.buyerType !== v);
    });
    document.querySelectorAll(".kl-stacked-leg-item[data-buyer-seg]").forEach(function (leg) {
      var v = leg.getAttribute("data-buyer-seg");
      leg.classList.toggle("is-active", STATE.buyerType === v);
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
    document.querySelectorAll("[data-buyer-seg]").forEach(function (b) {
      b.addEventListener("click", function () {
        var val = b.getAttribute("data-buyer-seg") || "all";
        STATE.buyerType = STATE.buyerType === val ? "all" : val;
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
