
(function () {
  "use strict";

  var INDEX_URL = "data/app_search_index.json";
  var GH_REQUEST_BASE = "https://github.com/chrisjvargo/kidadlens/issues/new";
  var LS_KEY = "kl_requested_apps_v1";

  var KNOWN_APPS = null;
  var INDEX_PROMISE = null;
  var LIVE_API_BASE = null; // "" (same-origin api/) | "https://..." | false (static-only)
  var DEBOUNCE_ID = 0;
  var ACTIVE_REQ_SEQ = 0;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function getConfiguredIntakeBase() {
    var meta = document.querySelector('meta[name="kl-intake-api"]');
    if (meta && meta.content) {
      return meta.content.replace(/\/+$/, "");
    }
    return "";
  }

  function isLikelyStaticMirror() {
    var modeMeta = document.querySelector('meta[name="kl-mirror-mode"]');
    if (modeMeta && modeMeta.content === "static") return true;
    var host = (window.location && window.location.hostname || "").toLowerCase();
    return host === "chrisjvargo.com" || host === "www.chrisjvargo.com" || host.endsWith(".github.io") || host === "kidadlens.colorado.edu";
  }

  function resolveApiBase() {
    if (LIVE_API_BASE !== null) return LIVE_API_BASE;
    var cfg = getConfiguredIntakeBase();
    if (cfg) {
      LIVE_API_BASE = cfg;
      return LIVE_API_BASE;
    }
    if (isLikelyStaticMirror()) {
      LIVE_API_BASE = false;
      return false;
    }
    LIVE_API_BASE = "api";
    return LIVE_API_BASE;
  }

  function loadLocalRequested() {
    try {
      var raw = window.localStorage && window.localStorage.getItem(LS_KEY);
      var parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_e) {
      return {};
    }
  }

  function saveLocalRequested(platform, storeId, info) {
    try {
      var cur = loadLocalRequested();
      cur[platform + ":" + String(storeId || "").toLowerCase()] = info;
      if (window.localStorage) window.localStorage.setItem(LS_KEY, JSON.stringify(cur));
    } catch (_e) {}
  }

  function getLocalRequested(platform, storeId) {
    var cur = loadLocalRequested();
    return cur[platform + ":" + String(storeId || "").toLowerCase()] || null;
  }

  function loadIndex() {
    if (KNOWN_APPS) return Promise.resolve(KNOWN_APPS);
    if (INDEX_PROMISE) return INDEX_PROMISE;
    INDEX_PROMISE = fetch(INDEX_URL, { cache: "default" })
      .then(function (r) { return r.ok ? r.json() : { apps: [] }; })
      .then(function (doc) {
        KNOWN_APPS = Array.isArray(doc && doc.apps) ? doc.apps : [];
        return KNOWN_APPS;
      })
      .catch(function () {
        KNOWN_APPS = [];
        return KNOWN_APPS;
      });
    return INDEX_PROMISE;
  }

  function hasWordPrefix(text, tok) {
    if (!tok) return false;
    var escTok = tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp("(^|[^a-z0-9])" + escTok).test(text);
  }

  function scoreMatch(app, qLow, tokens) {
    var name = String(app.n || "").toLowerCase();
    var sid = String(app.id || "").toLowerCase();
    var tid = String(app.tid || "").toLowerCase();
    var dev = String(app.dev || "").toLowerCase();
    if (qLow === sid || qLow === tid || qLow === name) return 0;
    if (name.indexOf(qLow) === 0 || sid.indexOf(qLow) === 0) return 1;
    if (hasWordPrefix(name, qLow)) return 2;
    if (name.indexOf(qLow) >= 0 && qLow.length >= 4) return 2;
    if (tokens.length) {
      var allInNameBoundary = true;
      for (var i = 0; i < tokens.length; i++) {
        if (!hasWordPrefix(name, tokens[i])) { allInNameBoundary = false; break; }
      }
      if (allInNameBoundary) return 2;
      var allInDevBoundary = tokens.length >= 1;
      for (var j = 0; j < tokens.length; j++) {
        if (!hasWordPrefix(dev, tokens[j])) { allInDevBoundary = false; break; }
      }
      if (allInDevBoundary && qLow.length >= 4) return 3;
    }
    if (sid.indexOf(qLow) >= 0 && qLow.length >= 5) return 3;
    return null;
  }

  function searchLocal(apps, query, limit) {
    var q = String(query || "").trim();
    if (!q) {
      var featured = [];
      for (var i = 0; i < apps.length && featured.length < limit; i++) {
        if (apps[i].ico && (apps[i].bad > 0 || apps[i].safe || apps[i].sc != null)) {
          featured.push(apps[i]);
        }
      }
      return featured.length ? featured : apps.slice(0, limit);
    }
    var qLow = q.toLowerCase();
    var tokens = qLow.split(/[^a-z0-9]+/).filter(Boolean);
    var scored = [];
    for (var j = 0; j < apps.length; j++) {
      var s = scoreMatch(apps[j], qLow, tokens);
      if (s !== null) scored.push([s, apps[j]]);
    }
    if (!scored.length && /[&,/+]|and/i.test(qLow)) {
      var parts = qLow.split(/\s*(?:&|,|\/|\+|and)\s*/i).map(function (x) { return x.trim(); }).filter(function (x) { return x.length >= 2; });
      var seenPartKeys = {};
      parts.forEach(function (part) {
        var pTokens = part.split(/[^a-z0-9]+/).filter(Boolean);
        for (var k = 0; k < apps.length; k++) {
          var _nm = String(apps[k].n || "").toLowerCase();
          var ps = scoreMatch(apps[k], part, pTokens);
          if (ps !== null && (ps <= 2 || pTokens.every(function (pt) { return _nm.indexOf(pt) >= 0; }))) {
            var pk = apps[k].p + ":" + apps[k].id;
            if (!seenPartKeys[pk] || ps < seenPartKeys[pk][0]) {
              seenPartKeys[pk] = [ps, apps[k]];
            }
          }
        }
      });
      Object.keys(seenPartKeys).forEach(function (pk) { scored.push(seenPartKeys[pk]); });
    }
    if (!scored.length && tokens.length >= 2) {
      for (var m = 0; m < apps.length; m++) {
        var nm = String(apps[m].n || "").toLowerCase();
        var hits = 0;
        for (var t = 0; t < tokens.length; t++) {
          if (tokens[t].length >= 3 && nm.indexOf(tokens[t]) >= 0) hits++;
        }
        if (hits >= Math.min(2, tokens.length) && (apps[m].sc != null || apps[m].bad > 0 || apps[m].safe)) {
          scored.push([6 - hits, apps[m]]);
        }
      }
    }
    scored.sort(function (a, b) {
      if (a[0] !== b[0]) return a[0] - b[0];
      var aSig = (a[1].bad > 0 || a[1].safe || a[1].sc != null) ? 0 : 1;
      var bSig = (b[1].bad > 0 || b[1].safe || b[1].sc != null) ? 0 : 1;
      if (aSig !== bSig) return aSig - bSig;
      var aIco = a[1].ico ? 0 : 1;
      var bIco = b[1].ico ? 0 : 1;
      if (aIco !== bIco) return aIco - bIco;
      return String(a[1].n || "").localeCompare(String(b[1].n || ""));
    });
    return scored.slice(0, limit).map(function (pair) { return pair[1]; });
  }

  function searchItunesDirect(query) {
    var url = "https://itunes.apple.com/search?term=" + encodeURIComponent(query) + "&entity=software&country=us&limit=6";
    return fetch(url, { mode: "cors" })
      .then(function (r) { return r.ok ? r.json() : { results: [] }; })
      .then(function (doc) {
        var rows = Array.isArray(doc && doc.results) ? doc.results : [];
        return rows.map(function (r) {
          var bid = String(r.bundleId || "").trim();
          var title = String(r.trackName || "").trim();
          if (!bid || !title) return null;
          var iconUrl = String(r.artworkUrl100 || r.artworkUrl60 || "").trim();
          return {
            p: "ios",
            id: bid,
            tid: String(r.trackId || "").trim(),
            n: title,
            dev: String(r.artistName || "").trim(),
            age: String(r.contentAdvisoryRating || "").trim(),
            genre: String(r.primaryGenreName || "").trim(),
            ico: iconUrl,
            icon_url: iconUrl,
            tier: "not_audited",
            st: "Not yet audited"
          };
        }).filter(Boolean);
      })
      .catch(function () { return []; });
  }

  function searchRemoteStores(query) {
    var apiBase = resolveApiBase();
    if (apiBase) {
      var endpoint = apiBase + "/v1/apps/search?q=" + encodeURIComponent(query) + "&limit=8&include_stores=1";
      return fetch(endpoint, { cache: "no-store" })
        .then(function (r) {
          if (!r.ok) {
            if (r.status === 404 || r.status === 405) LIVE_API_BASE = false;
            return null;
          }
          return r.json();
        })
        .then(function (doc) {
          if (!doc) {
            return searchItunesDirect(query).then(function (items) {
              return { known: null, store_matches: items };
            });
          }
          return {
            known: Array.isArray(doc.known) ? doc.known : null,
            store_matches: Array.isArray(doc.store_matches) ? doc.store_matches : []
          };
        })
        .catch(function () {
          return searchItunesDirect(query).then(function (items) {
            return { known: null, store_matches: items };
          });
        });
    }
    return searchItunesDirect(query).then(function (items) {
      return { known: null, store_matches: items };
    });
  }

  function dedupeStoreMatches(storeMatches, knownAll) {
    var seen = {};
    for (var i = 0; i < knownAll.length; i++) {
      var a = knownAll[i];
      seen[(a.p || "") + ":" + String(a.id || "").toLowerCase()] = true;
      if (a.tid) seen["tid:" + a.tid] = true;
    }
    var out = [];
    for (var j = 0; j < storeMatches.length; j++) {
      var m = storeMatches[j];
      var k = (m.p || "") + ":" + String(m.id || "").toLowerCase();
      if (seen[k] || (m.tid && seen["tid:" + m.tid])) continue;
      seen[k] = true;
      out.push(m);
      if (out.length >= 6) break;
    }
    return out;
  }

  function initialsFor(name) {
    var parts = String(name || "?").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function renderIconHtml(app) {
    var mono = esc(initialsFor(app.n || app.id));
    if (app.ico) {
      return (
        '<span class="kl-sr-icon-wrap">' +
          '<img class="kl-sr-icon" src="' + esc(app.ico) + '" alt="" width="36" height="36" loading="lazy" />' +
          '<span class="kl-sr-mono" aria-hidden="true">' + mono + "</span>" +
        "</span>"
      );
    }
    return '<span class="kl-sr-icon-wrap kl-sr-icon-fallback"><span class="kl-sr-mono" aria-hidden="true">' + mono + "</span></span>";
  }

  function statusBadgeClass(tier, localReq) {
    if (localReq || tier === "requested") return "kl-sr-badge--queued";
    if (tier === "verified_safe") return "kl-sr-badge--safe";
    if (tier === "critical") return "kl-sr-badge--harm";
    if (tier === "caution") return "kl-sr-badge--caution";
    if (tier === "clean_so_far") return "kl-sr-badge--clean";
    return "kl-sr-badge--muted";
  }

  function statusTextFor(app, localReq) {
    
    if (app && app.sc == null && app.sib && app.sib.sc != null) {
      var sP = app.sib.p === "android" ? "Android" : "iOS";
      return sP + ": " + app.sib.sc + "/100";
    }
    if (localReq) {
      return localReq.pos ? ("Queued #" + localReq.pos) : (localReq.label || "Queued for Audit");
    }
    if (app.req && app.req.pos && app.tier === "requested") {
      return "Queued #" + app.req.pos;
    }
    return app.st || "In Audit Queue";
  }

  function targetHrefFor(app) {
    if (app.in_stores) {
      return "app-stores.html?app=" + encodeURIComponent(app.p + ":" + app.id);
    }
    if (app.safe) return "safe-apps.html";
    if (app.bad > 0) return "index.html#gallery";
    return "app-stores.html?q=" + encodeURIComponent(app.n || app.id);
  }

  function buildGitHubIntakeUrl(app) {
    var payload = {
      platform: app.p || "ios",
      store_id: app.id || "",
      title: app.n || app.id || "",
      developer: app.dev || "",
      age_rating: app.age || "",
      genre: app.genre || "",
      track_id: app.tid || "",
      icon_url: app.icon_url || ""
    };
    var title = "[App Request] " + payload.title + " (" + payload.platform + (payload.store_id ? ": " + payload.store_id : "") + ")";
    var body =
      "Automated KidAdLens App Audit Queue Request (processed every 5 minutes by the CU Boulder lab intake worker).\n\n" +
      "```json\n" + JSON.stringify(payload, null, 2) + "\n```\n\n" +
      "Just click **Create** below — our pipeline will automatically fetch store metadata, cache the icon, queue the app at Priority #0, and reply here with your queue position.";
    return GH_REQUEST_BASE +
      "?labels=app-request" +
      "&title=" + encodeURIComponent(title) +
      "&body=" + encodeURIComponent(body);
  }

  function submitAppRequest(app, btnEl, feedbackEl) {
    var payload = {
      platform: app.p || "ios",
      store_id: app.id || "",
      title: app.n || app.id || "",
      developer: app.dev || "",
      icon_url: app.icon_url || "",
      age_rating: app.age || "",
      genre: app.genre || "",
      track_id: app.tid || "",
      source: isLikelyStaticMirror() ? "public_mirror" : "web_search"
    };

    var apiBase = resolveApiBase();
    if (!apiBase) {
      var ghUrl = buildGitHubIntakeUrl(app);
      var mailSubj = "[App Request] " + payload.title + " (" + payload.platform + (payload.store_id ? ": " + payload.store_id : "") + ")";
      var mailBody =
        "Hi CU Boulder KidAdLens Team,\n\n" +
        "Please audit this kids' app:\n" +
        "- App Name: " + payload.title + "\n" +
        "- Platform: " + payload.platform + "\n" +
        (payload.store_id ? ("- Store ID: " + payload.store_id + "\n") : "") +
        (payload.developer ? ("- Developer: " + payload.developer + "\n") : "") +
        (payload.genre ? ("- Category: " + payload.genre + "\n") : "") +
        "\nNotes (optional — e.g., what ad your child saw):\n";
      var mailUrl = "mailto:kidadlens@colorado.edu?subject=" + encodeURIComponent(mailSubj) + "&body=" + encodeURIComponent(mailBody);
      var reportUrl = "report.html?mode=request&app=" + encodeURIComponent(payload.title) + "&platform=" + encodeURIComponent(payload.platform);
      saveLocalRequested(payload.platform, payload.store_id || payload.title, {
        label: "Request Ready",
        pos: 0,
        at: Date.now()
      });
      if (btnEl) {
        btnEl.textContent = "Choose How to Send ↓";
        btnEl.classList.add("is-queued");
      }
      if (feedbackEl) {
        feedbackEl.hidden = false;
        feedbackEl.innerHTML =
          '<div style="line-height:1.45;">' +
            '<strong>Request an audit for ' + esc(payload.title) + ' (no account required):</strong>' +
            '<div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-top:0.45rem;">' +
              '<a class="kl-sr-req-btn" style="text-decoration:none;" href="' + esc(mailUrl) + '">Email Lab (1 Click) →</a><button type="button" class="kl-sr-plat-btn" onclick="navigator.clipboard&&navigator.clipboard.writeText(decodeURIComponent(this.dataset.body));this.textContent=this.dataset.done" data-done="Copied!" data-body="' + encodeURIComponent(mailSubj + "\n\n" + mailBody) + '">Copy Email</button>' +
              '<a class="kl-sr-req-btn" style="text-decoration:none;background:#f3f1ea;color:#111;border:1px solid #d4cbb0;" href="' + esc(reportUrl) + '">Add Screenshot / Details →</a>' +
            '</div>' +
            '<div style="margin-top:0.4rem;font-size:0.75rem;color:#666;">' +
              'No sign-up needed. (Developers with a GitHub account can also <a href="' + esc(ghUrl) + '" target="_blank" rel="noopener noreferrer">queue via GitHub</a>.)' +
            '</div>' +
          '</div>';
      }
      return;
    }

    if (btnEl) {
      btnEl.disabled = true;
      btnEl.textContent = "Queueing…";
    }
    fetch(apiBase + "/v1/apps/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (r) {
        if (!r.ok) {
          return r.json().catch(function () { return {}; }).then(function (err) {
            throw new Error(err.detail || ("HTTP " + r.status));
          });
        }
        return r.json();
      })
      .then(function (res) {
        var pos = res.queue_position || 1;
        var reqId = res.request_id || "";
        saveLocalRequested(payload.platform, (res.app && res.app.id) || payload.store_id || payload.title, {
          label: "Queued #" + pos,
          pos: pos,
          reqId: reqId,
          at: Date.now()
        });
        if (KNOWN_APPS && res.app) {
          var exists = KNOWN_APPS.some(function (a) {
            return a.p === res.app.p && String(a.id || "").toLowerCase() === String(res.app.id || "").toLowerCase();
          });
          if (!exists) {
            KNOWN_APPS.unshift({
              p: res.app.p,
              id: res.app.id,
              tid: res.app.tid || "",
              n: res.app.n,
              dev: res.app.dev || "",
              age: res.app.age || "",
              ico: app.ico || "",
              tier: "requested",
              sc: null,
              rev: 0,
              bad: 0,
              coppa_n: 0,
              safe: false,
              st: "Queued #" + pos,
              in_stores: false,
              req: { status: res.status || "queued", pos: pos, count: res.request_count || 1 }
            });
          }
        }
        if (btnEl) {
          btnEl.disabled = true;
          btnEl.textContent = "Queued #" + pos + " ✓";
          btnEl.classList.add("is-queued");
        }
        if (feedbackEl) {
          feedbackEl.hidden = false;
          feedbackEl.innerHTML =
            '<strong>Added to KidAdLens Priority #0 Queue</strong> (Position #' + esc(pos) +
            (reqId ? " · " + esc(reqId) : "") +
            "): store metadata, icon caching, and lab capture are now scheduled automatically.";
        }
      })
      .catch(function (err) {
        if (btnEl) {
          btnEl.disabled = false;
          btnEl.textContent = "Request Audit";
        }
        if (feedbackEl) {
          feedbackEl.hidden = false;
          feedbackEl.textContent = "Could not queue right now (" + (err && err.message ? err.message : "network error") + "). Please retry.";
        }
      });
  }

  function wireWidget(wrap) {
    var form = wrap.querySelector("form.kl-nav-search");
    var input = wrap.querySelector("input.kl-nav-search-input");
    var panel = wrap.querySelector(".kl-nav-search-panel");
    if (!form || !input || !panel) return;

    var customPlatform = "android";
  var STATE_PLAT_USER_SET = false;

    function openPanel() {
      panel.hidden = false;
    }

    function closePanel() {
      panel.hidden = true;
    }

    function bindImageFallbacks() {
      panel.querySelectorAll("img.kl-sr-icon").forEach(function (im) {
        im.addEventListener("error", function () {
          im.hidden = true;
          if (im.parentElement) im.parentElement.classList.add("kl-sr-icon-fallback");
        });
      });
    }

    function renderPanel(query, knownMatches, storeMatches, isSearchingStores) {
      var q = String(query || "").trim();
      var html = [];

      html.push('<div class="kl-sr-feedback" id="kl-sr-live-feedback" role="status" aria-live="polite" hidden></div>');

      if (!q) {
        html.push('<div class="kl-sr-sec-head"><span>Featured Audited Kids’ Apps</span><span class="kl-sr-sec-count">' + esc((KNOWN_APPS || []).length.toLocaleString()) + " known apps</span></div>");
      } else if (knownMatches.length) {
        html.push('<div class="kl-sr-sec-head"><span>In KidAdLens</span><span class="kl-sr-sec-count">' + esc(knownMatches.length) + " match" + (knownMatches.length === 1 ? "" : "es") + "</span></div>");
      }

      if (knownMatches.length) {
        html.push('<ul class="kl-sr-list">');
        for (var i = 0; i < knownMatches.length; i++) {
          var a = knownMatches[i];
          var lreq = getLocalRequested(a.p, a.id);
          var badgeCls = statusBadgeClass(a.tier, lreq);
          var stText = statusTextFor(a, lreq);
          var platLabel = a.p === "ios" ? "iOS" : "Android";
          var showReqBtn = (a.tier === "unscored" && !lreq && !(a.req && a.req.pos));
          html.push(
            '<li class="kl-sr-item">' +
              '<a class="kl-sr-link" href="' + esc(targetHrefFor(a)) + '">' +
                renderIconHtml(a) +
                '<span class="kl-sr-meta">' +
                  '<span class="kl-sr-title">' + esc(a.n) + "</span>" +
                  '<span class="kl-sr-sub">' +
                    '<span class="kl-sr-plat">' + platLabel + "</span>" +
                    (a.dev ? " · " + esc(a.dev) : "") +
                    (a.sc != null ? " · Score " + esc(a.sc) + "/100" : "") +
                  "</span>" +
                "</span>" +
                '<span class="kl-sr-badge ' + badgeCls + '">' + esc(stText) + "</span>" +
              "</a>" +
              (showReqBtn
                ? '<button type="button" class="kl-sr-req-btn kl-sr-req-btn--compact" data-req-idx="k:' + i + '">Prioritize</button>'
                : "") +
            "</li>"
          );
        }
        html.push("</ul>");
      } else if (q) {
        html.push('<p class="kl-sr-empty">No audited KidAdLens record yet for <strong>' + esc(q) + "</strong>.</p>");
      }

      if (q.length >= 2) {
        if (isSearchingStores && (!knownMatches || !knownMatches.length)) {
          var _srLbl = resolveApiBase() ? "App Store &amp; Google Play" : "Apple App Store (iOS)";
          html.push('<div class="kl-sr-sec-head"><span>' + _srLbl + '</span><span class="kl-sr-sec-count">Checking…</span></div>');
        } else if (storeMatches && storeMatches.length) {
          html.push('<div class="kl-sr-sec-head"><span>' + (resolveApiBase() ? "Not Yet Audited — 1-Click Queue" : "Not Yet Audited — Request an Audit (No Login)") + '</span><span class="kl-sr-sec-count">' + esc(storeMatches.length) + " found</span></div>");
          html.push('<ul class="kl-sr-list">');
          for (var j = 0; j < storeMatches.length; j++) {
            var m = storeMatches[j];
            var mReq = getLocalRequested(m.p, m.id);
            var mPlat = m.p === "ios" ? "iOS" : "Android";
            html.push(
              '<li class="kl-sr-item kl-sr-item--store">' +
                '<div class="kl-sr-store-info">' +
                  renderIconHtml(m) +
                  '<span class="kl-sr-meta">' +
                    '<span class="kl-sr-title">' + esc(m.n) + "</span>" +
                    '<span class="kl-sr-sub">' +
                      '<span class="kl-sr-plat">' + mPlat + "</span>" +
                      (m.dev ? " · " + esc(m.dev) : "") +
                      (m.age ? " · " + esc(m.age) : "") +
                    "</span>" +
                  "</span>" +
                "</div>" +
                '<button type="button" class="kl-sr-req-btn' + (mReq ? " is-queued" : "") + '" data-req-idx="s:' + j + '"' + (mReq ? " disabled" : "") + ">" +
                  (mReq ? esc(mReq.label || "Queued ✓") : "Request Audit") +
                "</button>" +
              "</li>"
            );
          }
          html.push("</ul>");
        }

        if (typeof matches !== "undefined" && matches.length && (matches[0].p === "ios" || matches[0].p === "android") && !STATE_PLAT_USER_SET) { customPlatform = matches[0].p; }
      var customId = /^[a-z0-9_]+(\.[a-z0-9_-]+)+$/i.test(q) ? q : "";
        html.push(
          '<div class="kl-sr-custom-req">' +
            '<div class="kl-sr-custom-copy">' +
              '<strong>Don’t see “' + esc(q) + '”?</strong>' +
              '<span>Request a free CU Boulder lab audit by email or quick form (no login):</span>' +
            "</div>" +
            '<div class="kl-sr-custom-actions">' +
              '<div class="kl-sr-plat-toggle" role="group" aria-label="Select app store platform">' +
                '<button type="button" class="kl-sr-plat-btn' + (customPlatform === "android" ? " is-active" : "") + '" data-custom-plat="android">Android</button>' +
                '<button type="button" class="kl-sr-plat-btn' + (customPlatform === "ios" ? " is-active" : "") + '" data-custom-plat="ios">iOS</button>' +
                '<button type="button" class="kl-sr-plat-btn' + (customPlatform === "fire" ? " is-active" : "") + '" data-custom-plat="fire">Fire Tablet</button>' +
              "</div>" +
              '<button type="button" class="kl-sr-req-btn" data-req-custom="1" data-custom-id="' + esc(customId) + '">Request This App</button>' +
            "</div>" +
          "</div>"
        );
      } else {
        html.push(
          '<div class="kl-sr-foot">' +
            '<span>Search iPhone, iPad, Android, or Fire Tablet apps (Fire OS uses Android-based apps — check the Android score as an early warning).</span>' +
            '<a href="app-stores.html">Browse all apps →</a>' +
          "</div>"
        );
      }

      panel.innerHTML = html.join("");
      bindImageFallbacks();

      var feedbackEl = panel.querySelector("#kl-sr-live-feedback");
      panel.querySelectorAll("[data-custom-plat]").forEach(function (b) {
        b.addEventListener("click", function () {
          customPlatform = b.getAttribute("data-custom-plat") || "android";
          panel.querySelectorAll("[data-custom-plat]").forEach(function (o) {
            o.classList.toggle("is-active", o === b);
          });
        });
      });

      panel.querySelectorAll("[data-req-idx]").forEach(function (btn) {
        btn.addEventListener("click", function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          var spec = btn.getAttribute("data-req-idx") || "";
          var parts = spec.split(":");
          var idx = parseInt(parts[1], 10);
          var appObj = parts[0] === "s" ? (storeMatches || [])[idx] : (knownMatches || [])[idx];
          if (appObj) submitAppRequest(appObj, btn, feedbackEl);
        });
      });

      var customBtn = panel.querySelector("[data-req-custom]");
      if (customBtn) {
        customBtn.addEventListener("click", function (ev) {
          ev.preventDefault();
          var cid = customBtn.getAttribute("data-custom-id") || "";
          submitAppRequest(
            { p: customPlatform, id: cid, n: q, dev: "", icon_url: "", age: "" },
            customBtn,
            feedbackEl
          );
        });
      }
    }

    function runSearch(query, allowRemote) {
      var seq = ++ACTIVE_REQ_SEQ;
      loadIndex().then(function (allApps) {
        if (seq !== ACTIVE_REQ_SEQ) return;
        var q = String(query || "").trim();
        var localHits = searchLocal(allApps, q, q ? 8 : 6);
        var shouldFetchRemote = allowRemote && q.length >= 2;
        renderPanel(q, localHits, [], shouldFetchRemote);
        openPanel();

        if (!shouldFetchRemote) return;
        searchRemoteStores(q).then(function (remote) {
          if (seq !== ACTIVE_REQ_SEQ) return;
          var bestKnown = (remote && remote.known) ? remote.known : localHits;
          var storeHits = dedupeStoreMatches((remote && remote.store_matches) || [], allApps);
          renderPanel(q, bestKnown, storeHits, false);
        });
      });
    }

    input.addEventListener("focus", function () {
      runSearch(input.value, input.value.trim().length >= 2);
    });

    input.addEventListener("input", function () {
      var val = input.value;
      clearTimeout(DEBOUNCE_ID);
      runSearch(val, false);
      if (val.trim().length >= 2) {
        DEBOUNCE_ID = setTimeout(function () {
          runSearch(input.value, true);
        }, 260);
      }
    });

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      input.focus();
      runSearch(input.value, true);
    });

    document.addEventListener("click", function (ev) {
      if (!wrap.contains(ev.target)) closePanel();
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") closePanel();
    });

    document.querySelectorAll("[data-open-app-search]").forEach(function (trigger) {
      trigger.addEventListener("click", function (ev) {
        ev.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
        input.focus();
        runSearch(input.value, input.value.trim().length >= 2);
      });
    });
  }

  function init() {
    document.querySelectorAll("[data-kl-app-search]").forEach(wireWidget);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
