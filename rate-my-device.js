
(function (root) {
  "use strict";

  var KNOWN_AD_TRACKER_DOMAINS = [
    { suffix: "applovin.com", label: "AppLovin Exchange / MAX", kind: "ad_exchange" },
    { suffix: "applvn.com", label: "AppLovin Media CDN", kind: "ad_exchange" },
    { suffix: "doubleclick.net", label: "Google AdMob / DoubleClick", kind: "ad_exchange" },
    { suffix: "googlesyndication.com", label: "Google Ads Syndication", kind: "ad_exchange" },
    { suffix: "googleadservices.com", label: "Google Ad Services", kind: "ad_exchange" },
    { suffix: "unity3d.com", label: "Unity Ads / LevelPlay", kind: "ad_exchange" },
    { suffix: "unityads.unity3d.com", label: "Unity Ads Exchange", kind: "ad_exchange" },
    { suffix: "ironsrc.com", label: "ironSource / Unity LevelPlay", kind: "ad_exchange" },
    { suffix: "supersonicads.com", label: "Unity LevelPlay / ironSource", kind: "ad_exchange" },
    { suffix: "vungle.com", label: "Liftoff / Vungle Exchange", kind: "ad_exchange" },
    { suffix: "liftoff.io", label: "Liftoff DSP", kind: "ad_buyer" },
    { suffix: "moloco.com", label: "Moloco DSP", kind: "ad_buyer" },
    { suffix: "adsmoloco.com", label: "Moloco Ad CDN", kind: "ad_buyer" },
    { suffix: "kayzen.io", label: "Kayzen DSP", kind: "ad_buyer" },
    { suffix: "aarki.com", label: "Aarki DSP", kind: "ad_buyer" },
    { suffix: "aarki.net", label: "Aarki DSP", kind: "ad_buyer" },
    { suffix: "jampp.com", label: "Jampp DSP", kind: "ad_buyer" },
    { suffix: "smadex.com", label: "Smadex DSP", kind: "ad_buyer" },
    { suffix: "verve.com", label: "Verve Group DSP", kind: "ad_buyer" },
    { suffix: "pubnative.net", label: "Verve / PubNative", kind: "ad_buyer" },
    { suffix: "chartboost.com", label: "Chartboost Ad Network", kind: "ad_exchange" },
    { suffix: "inmobi.com", label: "InMobi Ad Network", kind: "ad_exchange" },
    { suffix: "mbridge.com", label: "Mintegral Ad Network", kind: "ad_exchange" },
    { suffix: "mintegral.com", label: "Mintegral Ad Network", kind: "ad_exchange" },
    { suffix: "pangle-global.com", label: "Pangle (ByteDance) Ads", kind: "ad_exchange" },
    { suffix: "facebook.com", label: "Meta / Facebook Tracker", kind: "social_tracker" },
    { suffix: "fbcdn.net", label: "Meta / Facebook CDN", kind: "social_tracker" },
    { suffix: "tiktokv.com", label: "TikTok Telemetry", kind: "social_tracker" },
    { suffix: "appsflyer.com", label: "AppsFlyer Attribution Tracker", kind: "tracker" },
    { suffix: "appsflyersdk.com", label: "AppsFlyer Attribution Tracker", kind: "tracker" },
    { suffix: "adjust.com", label: "Adjust Attribution Tracker", kind: "tracker" },
    { suffix: "branch.io", label: "Branch Attribution Tracker", kind: "tracker" },
    { suffix: "amplitude.com", label: "Amplitude Analytics", kind: "tracker" },
    { suffix: "superawesome.tv", label: "SuperAwesome (Kid-Safe Network)", kind: "kid_safe" },
    { suffix: "kidoz.net", label: "Kidoz (Kid-Safe Network)", kind: "kid_safe" }
  ];

  var POPULAR_KIDS_IDS = [
    "com.roblox.robloxmobile",
    "com.kiloo.subwaysurf",
    "com.kiloo.subwaysurfers",
    "com.mojang.minecraftpe",
    "com.edokicademy.montessoriacademy",
    "org.pbskids.gamesapp",
    "com.tocaboca.tocalifeworld",
    "com.outfit7.mytalkingtom2",
    "com.block.juggle",
    "com.duolingo",
    "com.duolingo.DuolingoMobile",
    "com.orange.kidspiano.music.songs",
    "com.vitastudio.mahjong",
    "com.nebula.mahjongtile.ios",
    "com.flowgames.smashfest",
    "com.ludo.king",
    "com.supercell.brawlstars",
    "com.king.candycrushsaga"
  ];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function normalizeText(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[™®©]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function isAdultAgeLabel(age) {
    var s = String(age || "").toLowerCase();
    return s.indexOf("17+") >= 0 || s.indexOf("18+") >= 0 || s.indexOf("mature") >= 0 || s.indexOf("adult") >= 0;
  }

  function classifyDomain(domain) {
    var d = String(domain || "").toLowerCase().replace(/^www\./, "").trim();
    if (!d) return null;
    for (var i = 0; i < KNOWN_AD_TRACKER_DOMAINS.length; i++) {
      var entry = KNOWN_AD_TRACKER_DOMAINS[i];
      if (d === entry.suffix || d.slice(-(entry.suffix.length + 1)) === "." + entry.suffix) {
        return { domain: d, label: entry.label, kind: entry.kind };
      }
    }
    return null;
  }

  function parseApplePrivacyNdjson(text) {
    var byBundle = {};
    var totalEvents = 0;
    var networkEvents = 0;
    var sensorEvents = 0;
    var lines = String(text || "").split(/\r?\n/);

    function slot(bid) {
      if (!byBundle[bid]) {
        byBundle[bid] = {
          bundleId: bid,
          domains: {},
          adDomains: {},
          sensors: {},
          eventCount: 0
        };
      }
      return byBundle[bid];
    }

    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i].trim();
      if (!ln || ln[0] !== "{") continue;
      var rec;
      try {
        rec = JSON.parse(ln);
      } catch (_e) {
        continue;
      }
      if (!rec || typeof rec !== "object") continue;
      var bid = String(
        rec.bundleID ||
        rec.bundleId ||
        (rec.accessor && rec.accessor.identifier) ||
        ""
      ).trim();
      if (!bid || bid.indexOf("com.apple.") === 0) continue;

      totalEvents++;
      var sl = slot(bid);
      sl.eventCount++;

      var rType = String(rec.type || "").toLowerCase();
      if (rec.domain) {
        networkEvents++;
        var dom = String(rec.domain).toLowerCase().trim();
        sl.domains[dom] = (sl.domains[dom] || 0) + 1;
        var cls = classifyDomain(dom);
        if (cls) {
          sl.adDomains[cls.label] = cls;
        }
      } else if (rType === "access" || rec.category) {
        sensorEvents++;
        var cat = String(rec.category || "").toLowerCase().trim();
        if (cat) sl.sensors[cat] = (sl.sensors[cat] || 0) + 1;
      }
    }

    var apps = Object.keys(byBundle).map(function (bid) {
      var sl = byBundle[bid];
      return {
        bundleId: bid,
        domains: Object.keys(sl.domains).sort(),
        adDomains: Object.keys(sl.adDomains).map(function (k) { return sl.adDomains[k]; }),
        sensors: Object.keys(sl.sensors).sort(),
        eventCount: sl.eventCount
      };
    }).sort(function (a, b) { return b.eventCount - a.eventCount; });

    return {
      format: "apple_privacy_report_ndjson",
      platform: "ios",
      apps: apps,
      stats: {
        appCount: apps.length,
        totalEvents: totalEvents,
        networkEvents: networkEvents,
        sensorEvents: sensorEvents
      }
    };
  }

  function parseDeviceImportText(rawText) {
    var txt = String(rawText || "").trim();
    if (!txt) return { format: "empty", platform: null, items: [], telemetryById: {} };

    if (txt[0] === "{" || txt[0] === "[") {
      try {
        var doc = JSON.parse(txt);
        if (doc && !Array.isArray(doc) && doc.schema === "kidadlens-device-inventory/1" && Array.isArray(doc.apps)) {
          return {
            format: "kidadlens_usb_inventory",
            platform: doc.platform || null,
            items: doc.apps.map(function (a) {
              return {
                storeId: String(a.store_id || "").trim(),
                query: String(a.name || a.store_id || "").trim(),
                version: String(a.version || "").trim(),
                platform: doc.platform || null
              };
            }).filter(function (x) { return x.storeId || x.query; }),
            telemetryById: {}
          };
        }
        var arr = Array.isArray(doc) ? doc : (Array.isArray(doc.installs) ? doc.installs : null);
        if (arr && arr.length && (arr[0].install || arr[0].doc || arr[0].title)) {
          var seenT = {};
          var tItems = [];
          arr.forEach(function (row) {
            var inst = row.install || row;
            var d = inst.doc || inst;
            var title = String(d.title || "").trim();
            var pkg = String(d.packageName || d.docid || d.id || "").trim();
            var ver = String(inst.versionName || d.version || "").trim();
            var key = (pkg || title).toLowerCase();
            if (!key || seenT[key]) return;
            seenT[key] = true;
            tItems.push({ storeId: pkg, query: title || pkg, version: ver, platform: "android" });
          });
          if (tItems.length) {
            return { format: "google_takeout_installs", platform: "android", items: tItems, telemetryById: {} };
          }
        }
      } catch (_notSingleJson) {
      }
    }

    var firstLine = txt.split(/\r?\n/)[0].trim();
    if (firstLine[0] === "{" && (firstLine.indexOf("bundleID") >= 0 || firstLine.indexOf("networkActivity") >= 0 || firstLine.indexOf("accessor") >= 0 || firstLine.indexOf("com.apple.privacy") >= 0)) {
      var parsedNd = parseApplePrivacyNdjson(txt);
      var telem = {};
      var ndItems = parsedNd.apps.map(function (a) {
        telem[a.bundleId.toLowerCase()] = a;
        return { storeId: a.bundleId, query: a.bundleId, version: "", platform: "ios" };
      });
      return {
        format: "apple_privacy_report_ndjson",
        platform: "ios",
        items: ndItems,
        telemetryById: telem,
        stats: parsedNd.stats
      };
    }

    if (/^\s*Package\s+\[[A-Za-z0-9._-]+\]/m.test(txt)) {
      var byPkg = {};
      var curPkg = null;
      txt.split(/\r?\n/).forEach(function (ln) {
        var mp = ln.match(/^\s*Package\s+\[([A-Za-z0-9._-]+)\]/);
        if (mp) {
          curPkg = mp[1];
          byPkg[curPkg] = byPkg[curPkg] || { storeId: curPkg, query: curPkg, version: "", platform: "android" };
          return;
        }
        if (curPkg && !byPkg[curPkg].version) {
          var mv = ln.match(/\bversionName=([^\s"]+)/);
          if (mv) byPkg[curPkg].version = mv[1];
        }
      });
      return {
        format: "adb_dumpsys",
        platform: "android",
        items: Object.keys(byPkg).map(function (k) { return byPkg[k]; }),
        telemetryById: {}
      };
    }

    var seenLine = {};
    var plainItems = [];
    txt.split(/\r?\n/).forEach(function (rawLn) {
      var ln = rawLn.trim();
      if (!ln || ln.length < 2) return;
      if (/^(settings|apps|storage|gb|mb|kb|today|yesterday|offload|delete|manage|updates|search|\d+%|\d+:\d+)$/i.test(ln)) return;
      var mPkg = ln.match(/^package:([A-Za-z0-9._-]+)(?:\s+v?([0-9][0-9A-Za-z._-]*))?/i);
      if (mPkg) {
        var pId = mPkg[1];
        var pVer = mPkg[2] || "";
        var pk = pId.toLowerCase();
        if (!seenLine[pk]) {
          seenLine[pk] = true;
          plainItems.push({ storeId: pId, query: pId, version: pVer, platform: "android" });
        }
        return;
      }
      var ver = "";
      var mainPart = ln;
      var mPipe = ln.match(/^(.+?)\s*[|,\t]\s*v?([0-9]+\.[0-9][0-9A-Za-z._-]*)$/);
      if (mPipe) {
        mainPart = mPipe[1].trim();
        ver = mPipe[2].trim();
      } else {
        var mSp = ln.match(/^([a-z][a-z0-9_]*\.[a-z0-9_.-]+)\s+v?([0-9]+\.[0-9][0-9A-Za-z._-]*)$/i);
        if (mSp) {
          mainPart = mSp[1].trim();
          ver = mSp[2].trim();
        }
      }
      var looksLikeId = /^[a-z][a-z0-9_-]*\.[a-z0-9_.-]+$/i.test(mainPart);
      var key = mainPart.toLowerCase();
      if (!seenLine[key]) {
        seenLine[key] = true;
        plainItems.push({
          storeId: looksLikeId ? mainPart : "",
          query: mainPart,
          version: ver,
          platform: null
        });
      }
    });

    return { format: "text_list", platform: null, items: plainItems, telemetryById: {} };
  }

  function buildStoreIndex(appStoresDoc) {
    var apps = (appStoresDoc && appStoresDoc.apps) || [];
    var byPlatId = {};
    var byAnyId = {};
    var byNormTitle = {};
    var searchList = [];

    apps.forEach(function (a) {
      var p = String(a.p || "").toLowerCase();
      var idLow = String(a.id || "").toLowerCase();
      byPlatId[p + ":" + idLow] = a;
      if (!byAnyId[idLow]) byAnyId[idLow] = a;
      (a.aliases || []).forEach(function (al) {
        var alLow = String(al || "").toLowerCase();
        if (!alLow) return;
        if (!byPlatId[p + ":" + alLow]) byPlatId[p + ":" + alLow] = a;
        if (!byAnyId[alLow]) byAnyId[alLow] = a;
      });
      var nt = normalizeText(a.n);
      if (nt) {
        (byNormTitle[nt] = byNormTitle[nt] || []).push(a);
      }
      var shortNt = normalizeText(String(a.n || "").split(/[:\-–—]/)[0]);
      if (shortNt && shortNt.length >= 4 && shortNt !== nt) {
        (byNormTitle[shortNt] = byNormTitle[shortNt] || []).push(a);
      }
      searchList.push({
        app: a,
        hay: (a.n + " " + a.id + " " + (a.dev || "") + " " + (a.aliases || []).join(" ")).toLowerCase(),
        normTitle: nt
      });
    });

    return {
      apps: apps,
      byPlatId: byPlatId,
      byAnyId: byAnyId,
      byNormTitle: byNormTitle,
      searchList: searchList
    };
  }

  function matchSingleItem(item, index, preferredPlatform) {
    var plat = (item.platform || preferredPlatform || "").toLowerCase();
    var sid = String(item.storeId || "").toLowerCase().trim();
    if (sid) {
      if (plat && plat !== "mixed" && index.byPlatId[plat + ":" + sid]) {
        return { app: index.byPlatId[plat + ":" + sid], matchType: "exact_id" };
      }
      if (index.byAnyId[sid]) {
        return { app: index.byAnyId[sid], matchType: "cross_platform_id" };
      }
    }
    var nq = normalizeText(item.query || "");
    if (!nq || nq.length < 3) return null;

    var exactArr = index.byNormTitle[nq];
    if (exactArr && exactArr.length) {
      var pick = (plat && plat !== "mixed" && exactArr.find(function (a) { return a.p === plat; })) || exactArr[0];
      return { app: pick, matchType: "exact_title" };
    }

    if (nq.length >= 5) {
      var best = null;
      var bestScore = 0;
      for (var i = 0; i < index.searchList.length; i++) {
        var row = index.searchList[i];
        if (!row.normTitle || row.normTitle.length < 4) continue;
        var platBonus = (plat && plat !== "mixed" && row.app.p === plat) ? 0.12 : 0;
        var sc = 0;
        if (row.normTitle.indexOf(nq) === 0) sc = 0.85 + platBonus;
        else if (nq.indexOf(row.normTitle) === 0 && row.normTitle.length >= 6) sc = 0.8 + platBonus;
        if (sc > bestScore) {
          bestScore = sc;
          best = row.app;
        }
      }
      if (best && bestScore >= 0.8) {
        return { app: best, matchType: "title_prefix" };
      }
    }
    return null;
  }

  function compareVersions(installedVer, auditedVer) {
    var inst = String(installedVer || "").trim();
    var aud = String(auditedVer || "").trim();
    if (inst && aud) {
      if (inst.toLowerCase() === aud.toLowerCase()) return { state: "exact_match", label: "Exact version audited (v" + aud + ")" };
      return { state: "version_diff", label: "Installed v" + inst + " · Audited v" + aud };
    }
    if (aud) return { state: "audited_only", label: "Audited v" + aud };
    if (inst) return { state: "installed_only", label: "Installed v" + inst };
    return { state: "none", label: "" };
  }

  function computeDeviceReportCard(entries, safeAlternatives) {
    var buckets = {
      critical: [],
      adult_17plus: [],
      caution: [],
      clean_so_far: [],
      verified_safe: [],
      unscored: []
    };
    var liveTrackerHits = [];
    var seenTrackers = {};

    (entries || []).forEach(function (entry) {
      var a = entry.app;
      var telem = entry.telemetry || null;
      if (telem && telem.adDomains && telem.adDomains.length) {
        telem.adDomains.forEach(function (d) {
          if (d.kind !== "kid_safe" && !seenTrackers[d.label + ":" + (a ? a.id : entry.storeId)]) {
            seenTrackers[d.label + ":" + (a ? a.id : entry.storeId)] = true;
            liveTrackerHits.push({
              appName: a ? a.n : (entry.query || entry.storeId),
              trackerLabel: d.label,
              domain: d.domain,
              kind: d.kind
            });
          }
        });
      }

      if (!a) {
        buckets.unscored.push(entry);
        return;
      }
      var adultFlag = isAdultAgeLabel(a.age);
      if (a.bad > 0 || a.tier === "critical") {
        buckets.critical.push(entry);
        if (adultFlag) buckets.adult_17plus.push(entry);
      } else if (adultFlag) {
        buckets.adult_17plus.push(entry);
      } else if (a.tier === "verified_safe" && a.safe === true) {
        buckets.verified_safe.push(entry);
      } else if (a.tier === "caution") {
        buckets.caution.push(entry);
      } else if (a.tier === "clean_so_far") {
        buckets.clean_so_far.push(entry);
      } else {
        buckets.unscored.push(entry);
      }
    });

    var totalApps = (entries || []).length;
    var scoredEntries = (entries || []).filter(function (e) { return e.app && e.app.sc != null; });
    var harmfulAdApps = (entries || []).filter(function (e) { return e.app && e.app.bad > 0; });
    var totalHarmfulAds = harmfulAdApps.reduce(function (s, e) { return s + Number(e.app.bad || 0); }, 0);

    var grade = "—";
    var gradeTone = "neutral";
    var headline = "Add the kids’ apps on your phone or tablet to generate an instant report card.";
    var avgScore = null;

    if (totalApps > 0) {
      if (scoredEntries.length === 0 && buckets.adult_17plus.length === 0 && liveTrackerHits.length === 0) {
        grade = "Pending";
        gradeTone = "neutral";
        headline = "None of these " + totalApps + " app" + (totalApps === 1 ? "" : "s") + " have been fully scored yet—we never assume an unaudited app is safe.";
      } else {
        avgScore = scoredEntries.length
          ? Math.round(scoredEntries.reduce(function (s, e) { return s + Number(e.app.sc || 0); }, 0) / scoredEntries.length)
          : 55;

        if (harmfulAdApps.length >= 2 || totalHarmfulAds >= 4) {
          avgScore = Math.min(avgScore, 35);
          grade = "F";
          gradeTone = "critical";
          headline = harmfulAdApps.length + " apps on this device have confirmed gambling, alcohol, loan, or adult ads caught inside kids’ games.";
        } else if (harmfulAdApps.length === 1) {
          avgScore = Math.min(avgScore, 55);
          grade = "D";
          gradeTone = "critical";
          headline = harmfulAdApps[0].app.n + " has " + harmfulAdApps[0].app.bad + " verified inappropriate ad" + (harmfulAdApps[0].app.bad === 1 ? "" : "s") + " on record.";
        } else if (buckets.adult_17plus.length > 0) {
          avgScore = Math.min(avgScore, 62);
          grade = "D";
          gradeTone = "critical";
          headline = buckets.adult_17plus.length + " app" + (buckets.adult_17plus.length === 1 ? " is" : "s are") + " officially rated 17+/Mature for adults on this device.";
        } else if (buckets.critical.length > 0) {
          avgScore = Math.min(avgScore, 65);
          grade = "D";
          gradeTone = "critical";
          headline = buckets.critical.length + " app" + (buckets.critical.length === 1 ? " has" : "s have") + " serious COPPA child-privacy failures on record.";
        } else if (buckets.caution.length > 0 || liveTrackerHits.length > 0) {
          avgScore = Math.min(avgScore, 78);
          grade = "C";
          gradeTone = "caution";
          headline = "No confirmed harmful ads yet, but " + Math.max(buckets.caution.length, liveTrackerHits.length ? 1 : 0) + " app(s) carry ad-privacy or live tracker flags.";
        } else if (buckets.clean_so_far.length > 0 && buckets.verified_safe.length < scoredEntries.length) {
          grade = "B";
          gradeTone = "clean";
          headline = "Clean across our reviews so far, with full 2,000-creative certification still underway.";
        } else {
          grade = "A";
          gradeTone = "safe";
          headline = "Every scored app on this device cleared our 2,000+ clean ad screen and child-privacy conduct check.";
        }
      }
    }

    return {
      totalApps: totalApps,
      scoredCount: scoredEntries.length,
      unscoredCount: buckets.unscored.length,
      harmfulAdAppsCount: harmfulAdApps.length,
      totalHarmfulAds: totalHarmfulAds,
      avgScore: avgScore,
      grade: grade,
      gradeTone: gradeTone,
      headline: headline,
      buckets: buckets,
      liveTrackerHits: liveTrackerHits,
      safeAlternatives: (safeAlternatives || []).slice(0, 4)
    };
  }

  var api = {
    normalizeText: normalizeText,
    classifyDomain: classifyDomain,
    parseApplePrivacyNdjson: parseApplePrivacyNdjson,
    parseDeviceImportText: parseDeviceImportText,
    buildStoreIndex: buildStoreIndex,
    matchSingleItem: matchSingleItem,
    compareVersions: compareVersions,
    computeDeviceReportCard: computeDeviceReportCard
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
    return;
  }
  root.KidAdLensDeviceRater = api;

  if (typeof document === "undefined") return;

  var STORE_INDEX = null;
  var SAFE_ALTS = [];
  var STATE = {
    platform: "ios", // "ios" | "android" | "mixed"
    tab: "picker",   // "picker" | "ndjson" | "paste" | "usb"
    selected: [],    // [{ key, storeId, query, version, platform, app, matchType, telemetry }]
    importNotice: ""
  };

  function saveSession() {
    try {
      var slim = STATE.selected.map(function (e) {
        return {
          key: e.key,
          storeId: e.storeId,
          query: e.query,
          version: e.version,
          platform: e.platform,
          matchedId: e.app ? (e.app.p + ":" + e.app.id) : "",
          telemetry: e.telemetry || null
        };
      });
      sessionStorage.setItem("kl_device_rater_v1", JSON.stringify({ platform: STATE.platform, items: slim }));
    } catch (_e) {}
  }

  function restoreSession() {
    if (!STORE_INDEX) return;
    try {
      var raw = sessionStorage.getItem("kl_device_rater_v1");
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (saved && saved.platform) STATE.platform = saved.platform;
      (saved.items || []).forEach(function (it) {
        var app = it.matchedId ? STORE_INDEX.byPlatId[it.matchedId.toLowerCase()] : null;
        if (!app) {
          var m = matchSingleItem(it, STORE_INDEX, STATE.platform);
          app = m ? m.app : null;
        }
        addEntry({
          storeId: it.storeId || (app ? app.id : ""),
          query: it.query || (app ? app.n : it.storeId),
          version: it.version || "",
          platform: it.platform || (app ? app.p : STATE.platform),
          app: app,
          telemetry: it.telemetry || null
        }, true);
      });
    } catch (_e) {}
  }

  function entryKey(e) {
    if (e.app) return e.app.p + ":" + e.app.id.toLowerCase();
    if (e.storeId) return "id:" + e.storeId.toLowerCase();
    return "q:" + normalizeText(e.query);
  }

  function addEntry(rawEntry, silent) {
    var k = entryKey(rawEntry);
    if (!k || k === "q:") return false;
    for (var i = 0; i < STATE.selected.length; i++) {
      if (STATE.selected[i].key === k) {
        if (rawEntry.version && !STATE.selected[i].version) STATE.selected[i].version = rawEntry.version;
        if (rawEntry.telemetry && !STATE.selected[i].telemetry) STATE.selected[i].telemetry = rawEntry.telemetry;
        if (!silent) { saveSession(); renderAll(); }
        return false;
      }
    }
    STATE.selected.push(Object.assign({ key: k }, rawEntry));
    if (!silent) { saveSession(); renderAll(); }
    return true;
  }

  function removeEntry(key) {
    STATE.selected = STATE.selected.filter(function (e) { return e.key !== key; });
    saveSession();
    renderAll();
  }

  function renderPopularGrid() {
    var el = document.getElementById("rmd-popular-grid");
    if (!el || !STORE_INDEX) return;
    var chosenKeys = {};
    STATE.selected.forEach(function (e) { chosenKeys[e.key] = true; });

    var picks = [];
    var seenNames = {};
    POPULAR_KIDS_IDS.forEach(function (sid) {
      var pref = STATE.platform === "mixed" ? "" : STATE.platform;
      var app = (pref && STORE_INDEX.byPlatId[pref + ":" + sid.toLowerCase()]) || STORE_INDEX.byAnyId[sid.toLowerCase()];
      if (!app || isAdultAgeLabel(app.age)) return;
      var nk = normalizeText(app.n);
      if (seenNames[nk]) return;
      seenNames[nk] = true;
      picks.push(app);
    });

    el.innerHTML = picks.slice(0, 12).map(function (a) {
      var k = a.p + ":" + a.id.toLowerCase();
      var isOn = !!chosenKeys[k];
      var ico = a.ico
        ? '<img class="rmd-tile-ico" src="' + esc(a.ico) + '" alt="" loading="lazy" />'
        : '<span class="rmd-tile-ico rmd-ico-fb" aria-hidden="true">' + esc((a.n || "?").slice(0, 1).toUpperCase()) + '</span>';
      return '<button type="button" class="rmd-quick-tile' + (isOn ? " is-added" : "") + '" data-quick-add="' + esc(k) + '" aria-pressed="' + (isOn ? "true" : "false") + '">' +
        ico +
        '<span class="rmd-tile-info">' +
          '<span class="rmd-tile-name">' + esc(a.n) + '</span>' +
          '<span class="rmd-tile-meta">' + esc(a.p === "ios" ? "iOS" : "Android") + (a.ver ? " · v" + esc(a.ver) : "") + '</span>' +
        '</span>' +
        '<span class="rmd-tile-plus">' + (isOn ? "✓" : "+") + '</span>' +
      '</button>';
    }).join("");

    el.querySelectorAll("[data-quick-add]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-quick-add");
        var app = STORE_INDEX.byPlatId[k];
        if (!app) return;
        if (STATE.selected.some(function (e) { return e.key === k; })) {
          removeEntry(k);
        } else {
          addEntry({ storeId: app.id, query: app.n, version: "", platform: app.p, app: app, matchType: "picker" });
        }
      });
    });
  }

  function renderSearchResults(q) {
    var box = document.getElementById("rmd-search-results");
    if (!box || !STORE_INDEX) return;
    var trimmed = String(q || "").trim();
    if (trimmed.length < 2) {
      box.innerHTML = "";
      box.hidden = true;
      return;
    }
    var low = trimmed.toLowerCase();
    var pref = STATE.platform === "mixed" ? "" : STATE.platform;
    var hits = STORE_INDEX.searchList.filter(function (row) {
      return row.hay.indexOf(low) >= 0;
    }).sort(function (a, b) {
      var pa = (pref && a.app.p === pref) ? 0 : 1;
      var pb = (pref && b.app.p === pref) ? 0 : 1;
      if (pa !== pb) return pa - pb;
      return (b.app.aud || 0) - (a.app.aud || 0);
    }).slice(0, 8);

    var html = hits.map(function (h) {
      var a = h.app;
      var k = a.p + ":" + a.id.toLowerCase();
      var ico = a.ico
        ? '<img class="rmd-tile-ico" src="' + esc(a.ico) + '" alt="" />'
        : '<span class="rmd-tile-ico rmd-ico-fb" aria-hidden="true">' + esc((a.n || "?").slice(0, 1).toUpperCase()) + '</span>';
      return '<button type="button" class="rmd-search-row" data-search-add="' + esc(k) + '">' +
        ico +
        '<span class="rmd-search-main"><strong>' + esc(a.n) + '</strong><span>' + esc(a.p === "ios" ? "Apple App Store" : "Google Play") + ' · ' + esc(a.age) + (a.ver ? ' · Audited v' + esc(a.ver) : '') + '</span></span>' +
        '<span class="rmd-search-add-tag">+ Add</span>' +
      '</button>';
    }).join("");

    html += '<button type="button" class="rmd-search-row is-custom" data-custom-add="' + esc(trimmed) + '">' +
      '<span class="rmd-tile-ico rmd-ico-fb" aria-hidden="true">+</span>' +
      '<span class="rmd-search-main"><strong>Add “' + esc(trimmed) + '” as unlisted app</strong><span>Not in our 818-app catalog yet — track it on your report card &amp; request an audit</span></span>' +
      '<span class="rmd-search-add-tag">Add unlisted</span>' +
    '</button>';

    box.innerHTML = html;
    box.hidden = false;

    box.querySelectorAll("[data-search-add]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-search-add");
        var app = STORE_INDEX.byPlatId[k];
        if (app) {
          addEntry({ storeId: app.id, query: app.n, version: "", platform: app.p, app: app, matchType: "search" });
          var inp = document.getElementById("rmd-search-input");
          if (inp) inp.value = "";
          box.hidden = true;
        }
      });
    });
    var cBtn = box.querySelector("[data-custom-add]");
    if (cBtn) {
      cBtn.addEventListener("click", function () {
        var nm = cBtn.getAttribute("data-custom-add");
        addEntry({ storeId: "", query: nm, version: "", platform: STATE.platform === "mixed" ? "ios" : STATE.platform, app: null, matchType: "custom" });
        var inp = document.getElementById("rmd-search-input");
        if (inp) inp.value = "";
        box.hidden = true;
      });
    }
  }

  function renderSelectedChips() {
    var wrap = document.getElementById("rmd-selected-bar");
    var list = document.getElementById("rmd-selected-chips");
    var cnt = document.getElementById("rmd-selected-count");
    if (!wrap || !list) return;
    if (!STATE.selected.length) {
      wrap.hidden = true;
      return;
    }
    wrap.hidden = false;
    if (cnt) cnt.textContent = STATE.selected.length + " app" + (STATE.selected.length === 1 ? "" : "s") + " on device";
    list.innerHTML = STATE.selected.map(function (e) {
      var label = e.app ? e.app.n : (e.query || e.storeId);
      var vTag = e.version ? ' <span class="rmd-chip-ver">v' + esc(e.version) + '</span>' : "";
      var tone = !e.app ? "is-unscored" : (e.app.bad > 0 || e.app.tier === "critical" || isAdultAgeLabel(e.app.age) ? "is-critical" : (e.app.safe ? "is-safe" : (e.app.tier === "caution" ? "is-caution" : "is-clean")));
      return '<span class="rmd-chip ' + tone + '">' +
        esc(label) + vTag +
        ' <button type="button" class="rmd-chip-x" data-rm-key="' + esc(e.key) + '" aria-label="Remove ' + esc(label) + '">×</button>' +
      '</span>';
    }).join("");
    list.querySelectorAll("[data-rm-key]").forEach(function (b) {
      b.addEventListener("click", function () { removeEntry(b.getAttribute("data-rm-key")); });
    });
  }

  function humanizeCoppaFlag(label) {
    var s = String(label || "").trim();
    var low = s.toLowerCase();
    if (low === "c6 privacy manifest contradiction") return "App Store privacy manifest contradicts embedded ad trackers";
    if (low === "c7 il2cpp ad sdk zero coppa setters") return "Game engine bundles ad SDKs with zero COPPA child-safety setters";
    if (low === "c8 applovin missing age restricted setter") return "AppLovin SDK missing required child age-restricted setting";
    return s;
  }

  function renderEntryCard(entry, kind) {
    var a = entry.app;
    var name = a ? a.n : (entry.query || entry.storeId);
    var sid = a ? a.id : (entry.storeId || "");
    var platLbl = a ? (a.p === "ios" ? "iOS" : "Android") : (entry.platform === "android" ? "Android" : "iOS");
    var verCmp = compareVersions(entry.version, a ? a.ver : "");
    var verBadge = verCmp.label
      ? '<span class="rmd-ver-pill is-' + esc(verCmp.state) + '">' + esc(verCmp.label) + '</span>'
      : "";
    var ico = (a && a.ico)
      ? '<img class="rmd-card-ico" src="' + esc(a.ico) + '" alt="" />'
      : '<span class="rmd-card-ico rmd-ico-fb" aria-hidden="true">' + esc((name || "?").slice(0, 1).toUpperCase()) + '</span>';

    var detailBits = [];
    if (a && isAdultAgeLabel(a.age)) {
      detailBits.push('<div class="rmd-alert-line is-red"><strong>Adult-Rated App (' + esc(a.age) + '):</strong> Officially rated for adults, not children—excluded from kids’ safety seals.</div>');
    }
    if (a && a.bad > 0 && a.cards && a.cards.length) {
      var cardLinks = a.cards.slice(0, 3).map(function (c) {
        return '<a href="index.html#card-' + encodeURIComponent(c.card_id) + '">' + esc(c.brand) + ' (' + esc(c.harm_type) + ')</a>';
      }).join(" · ");
      detailBits.push('<div class="rmd-alert-line is-red"><strong>' + a.bad + ' verified harmful ad' + (a.bad === 1 ? '' : 's') + ' caught:</strong> ' + cardLinks + (a.cards.length > 3 ? ' +' + (a.cards.length - 3) + ' more' : '') + ' · <a href="network.html">Trace supply path →</a></div>');
    }
    if (a && a.coppa && a.coppa.length) {
      detailBits.push('<div class="rmd-alert-line is-amber"><strong>Privacy &amp; COPPA flags:</strong> ' + esc(a.coppa.slice(0, 3).map(humanizeCoppaFlag).join(" · ")) + '</div>');
    }
    if (entry.telemetry && entry.telemetry.adDomains && entry.telemetry.adDomains.length) {
      var adList = entry.telemetry.adDomains.map(function (d) { return d.label + " (" + d.domain + ")"; }).slice(0, 4).join(", ");
      detailBits.push('<div class="rmd-alert-line is-blue"><strong>Observed live on this device (App Privacy Report):</strong> contacted ' + esc(adList) + (entry.telemetry.sensors && entry.telemetry.sensors.length ? ' · Sensors: ' + esc(entry.telemetry.sensors.join(", ")) : '') + '</div>');
    }
    if (a && a.safe && !isAdultAgeLabel(a.age)) {
      detailBits.push('<div class="rmd-alert-line is-green"><strong>Verified Safe:</strong> ' + Number(a.rev || 0).toLocaleString("en-US") + ' clean ads reviewed with zero harmful creatives and clean child-privacy conduct.</div>');
    } else if (a && kind === "clean_so_far" && !isAdultAgeLabel(a.age)) {
      detailBits.push('<div class="rmd-alert-line">Clean across ' + Number(a.rev || 0).toLocaleString("en-US") + ' ads reviewed so far (full certification requires 2,000+ clean ads).</div>');
    } else if (!a || kind === "unscored") {
      var reqHref = "report.html?app=" + encodeURIComponent(name) + "&platform=" + encodeURIComponent(platLbl.toLowerCase());
      detailBits.push('<div class="rmd-alert-line">Not yet scored in our lab—never assumed safe or unsafe. <a href="' + reqHref + '" style="font-weight:700;color:#175cd3;">Request CU Boulder audit →</a></div>');
    }

    var rightScorePill = (a && isAdultAgeLabel(a.age))
      ? '<span class="rmd-score-badge is-critical">17+ Adult</span>'
      : (a && a.sc != null ? '<span class="rmd-score-badge is-' + esc(a.tier) + '">' + esc(a.sc) + '/100</span>' : '<span class="rmd-score-badge is-unscored">Unscored</span>');

    return '<article class="rmd-result-card is-' + esc(kind) + '">' +
      '<div class="rmd-result-head">' +
        '<div style="display:flex;align-items:center;gap:0.7rem;min-width:0;">' +
          ico +
          '<div style="min-width:0;">' +
            '<div class="rmd-result-name">' + esc(name) + '</div>' +
            '<div class="rmd-result-sub">' + esc(platLbl) + (a && a.age ? ' · Store rating: ' + esc(a.age) : '') + (sid ? ' · <code>' + esc(sid) + '</code>' : '') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="rmd-result-right">' +
          verBadge +
          rightScorePill +
        '</div>' +
      '</div>' +
      '<div class="rmd-result-body">' + detailBits.join("") + '</div>' +
    '</article>';
  }

  function renderReportCard() {
    var rootEl = document.getElementById("rmd-report-root");
    if (!rootEl) return;
    if (!STATE.selected.length) {
      rootEl.innerHTML =
        '<div class="rmd-empty-card">' +
          '<h3>Your Family Device Report Card Will Appear Here</h3>' +
          '<p>Tap any kids’ games above, search our 818-app catalog, drop an Apple <code>App Privacy Report</code> (<code>.ndjson</code>), or drop an exact-version USB scan JSON. Everything runs <strong>100% locally in your browser</strong>.</p>' +
        '</div>';
      return;
    }

    var rc = computeDeviceReportCard(STATE.selected, SAFE_ALTS);
    var bucketsOrder = [
      { key: "critical", title: "Immediate Action — Confirmed Harmful Ads or Critical Privacy Failures", tone: "critical" },
      { key: "adult_17plus", title: "Adult-Rated Apps (17+ / Mature — Not Intended for Children)", tone: "critical" },
      { key: "caution", title: "COPPA & Ad-Privacy Flags to Watch", tone: "caution" },
      { key: "clean_so_far", title: "Clean So Far (Active Audit Underway)", tone: "clean" },
      { key: "verified_safe", title: "Verified Safe Kids’ Apps on This Device", tone: "safe" },
      { key: "unscored", title: "Not Yet Audited (Never Assumed Safe)", tone: "unscored" }
    ];

    var seenInCritical = {};
    (rc.buckets.critical || []).forEach(function (e) { seenInCritical[e.key] = true; });
    var sectionsHtml = bucketsOrder.map(function (b) {
      var arr = rc.buckets[b.key] || [];
      if (b.key === "adult_17plus") {
        arr = arr.filter(function (e) { return !seenInCritical[e.key]; });
      }
      if (!arr.length) return "";
      return '<div class="rmd-bucket">' +
        '<h4 class="rmd-bucket-title is-' + b.tone + '">' + esc(b.title) + ' <span>(' + arr.length + ')</span></h4>' +
        '<div class="rmd-bucket-list">' + arr.map(function (e) { return renderEntryCard(e, b.key); }).join("") + '</div>' +
      '</div>';
    }).join("");

    var liveTrackerBanner = rc.liveTrackerHits.length
      ? '<div class="rmd-tracker-summary">' +
          '<strong>Live Device Network Activity Detected (' + rc.liveTrackerHits.length + ' ad/tracker links):</strong> ' +
          esc(rc.liveTrackerHits.slice(0, 6).map(function (h) { return h.appName + " → " + h.trackerLabel; }).join(" · ")) +
        '</div>'
      : "";

    var safeSwapHtml = (rc.safeAlternatives.length && (rc.buckets.critical.length || rc.buckets.adult_17plus.length || rc.buckets.caution.length))
      ? '<div class="rmd-swaps-box">' +
          '<h4>Safer Verified Free Alternatives</h4>' +
          '<p style="margin:0 0 0.65rem;font-size:0.86rem;color:#344054;">Every title below passed 2,000+ clean ad creative reviews and clean child-privacy checks:</p>' +
          '<div class="rmd-swap-list">' +
            rc.safeAlternatives.map(function (s) {
              return '<a class="rmd-swap-pill" href="safe-apps.html">' +
                '<strong>' + esc(s.name || s.store_id) + '</strong>' +
                '<span>' + Number(s.creatives_reviewed || 0).toLocaleString("en-US") + ' clean ads · 0 harmful →</span>' +
              '</a>';
            }).join("") +
          '</div>' +
        '</div>'
      : "";

    var isIos = STATE.platform !== "android";
    var checklistHtml = isIos
      ? '<ul class="rmd-lock-list">' +
          '<li><label><input type="checkbox" /> <strong>Turn OFF App Tracking:</strong> Settings → Privacy &amp; Security → Tracking → toggle <em>Allow Apps to Request to Track</em> OFF.</label></li>' +
          '<li><label><input type="checkbox" /> <strong>Enable Screen Time Restrictions:</strong> Settings → Screen Time → Content &amp; Privacy Restrictions → restrict App Ratings &amp; In-App Purchases.</label></li>' +
          '<li><label><input type="checkbox" /> <strong>Turn ON App Privacy Report:</strong> Settings → Privacy &amp; Security → App Privacy Report (lets you re-check contacted ad networks anytime).</label></li>' +
        '</ul>'
      : '<ul class="rmd-lock-list">' +
          '<li><label><input type="checkbox" /> <strong>Delete Android Advertising ID:</strong> Settings → Google → Ads → tap <em>Delete advertising ID</em>.</label></li>' +
          '<li><label><input type="checkbox" /> <strong>Enable Google Family Link:</strong> Require parent approval for every Play Store install and set Content Restrictions.</label></li>' +
          '<li><label><input type="checkbox" /> <strong>Turn OFF Personalized Ads:</strong> Google Account → Data &amp; Privacy → My Ad Center → Personalized Ads OFF.</label></li>' +
        '</ul>';

    var tot = Math.max(1, rc.totalApps);
    var adultOnlyCount = (rc.buckets.adult_17plus || []).filter(function (e) { return !seenInCritical[e.key]; }).length;
    var gaugeSegs = [
      { cls: "is-critical", color: "#b71c1c", label: "Critical", n: rc.buckets.critical.length },
      { cls: "is-adult", color: "#7f1d1d", label: "17+ Adult", n: adultOnlyCount },
      { cls: "is-caution", color: "#d97706", label: "Privacy Flags", n: rc.buckets.caution.length },
      { cls: "is-clean", color: "#0277bd", label: "Clean So Far", n: rc.buckets.clean_so_far.length },
      { cls: "is-safe", color: "#065f46", label: "Verified Safe", n: rc.buckets.verified_safe.length },
      { cls: "is-unscored", color: "#a2a4a3", label: "Not Audited", n: rc.buckets.unscored.length }
    ].filter(function (g) { return g.n > 0; });
    var riskGaugeHtml = '<div class="rmd-risk-gauge" aria-label="Device safety breakdown">' +
      '<div class="rmd-risk-bar">' +
        gaugeSegs.map(function (g) {
          return '<span class="rmd-risk-seg ' + g.cls + '" style="width:' + ((g.n / tot) * 100).toFixed(1) + '%;" title="' + g.label + ': ' + g.n + '"></span>';
        }).join("") +
      '</div>' +
      '<div class="rmd-risk-legend">' +
        gaugeSegs.map(function (g) {
          return '<span><span class="rmd-risk-dot" style="background:' + g.color + ';"></span><strong>' + g.n + '</strong> ' + g.label + '</span>';
        }).join("") +
      '</div>' +
    '</div>';

    rootEl.innerHTML =
      '<div class="rmd-report-card">' +
        '<div class="rmd-grade-banner is-' + esc(rc.gradeTone) + '">' +
          '<div class="rmd-grade-circle" aria-label="Overall Device Grade ' + esc(rc.grade) + '">' + esc(rc.grade) + '</div>' +
          '<div class="rmd-grade-copy">' +
            '<div class="rmd-grade-kicker">Family Device Safety Report Card · 100% Generated On-Device</div>' +
            '<h3>' + esc(rc.headline) + '</h3>' +
            '<div class="rmd-grade-meta">' +
              '<span><strong>' + rc.totalApps + '</strong> apps checked</span>' +
              '<span><strong>' + rc.scoredCount + '</strong> scored in lab</span>' +
              '<span><strong>' + rc.buckets.critical.length + '</strong> critical</span>' +
              '<span><strong>' + rc.buckets.caution.length + '</strong> privacy flags</span>' +
              '<span><strong>' + rc.buckets.verified_safe.length + '</strong> verified safe</span>' +
              '<span><strong>' + rc.unscoredCount + '</strong> not yet audited</span>' +
            '</div>' +
          '</div>' +
          '<div class="rmd-report-actions">' +
            '<button type="button" class="kl-btn-gold" id="rmd-btn-print">Print / Save PDF</button>' +
            '<button type="button" class="kl-btn-ghost" id="rmd-btn-copy">Copy Summary</button>' +
          '</div>' +
        '</div>' +
        riskGaugeHtml +
        liveTrackerBanner +
        sectionsHtml +
        safeSwapHtml +
        '<div class="rmd-lock-box">' +
          '<h4>' + (isIos ? '2-Minute iPhone &amp; iPad Lock-Down Checklist' : '2-Minute Android &amp; Tablet Lock-Down Checklist') + '</h4>' +
          checklistHtml +
        '</div>' +
      '</div>';

    var btnPrint = document.getElementById("rmd-btn-print");
    if (btnPrint) btnPrint.addEventListener("click", function () { window.print(); });
    var btnCopy = document.getElementById("rmd-btn-copy");
    if (btnCopy) {
      btnCopy.addEventListener("click", function () {
        var summary = [
          "KidAdLens Family Device Report Card (CU Boulder)",
          "Grade: " + rc.grade + " — " + rc.headline,
          "Apps checked: " + rc.totalApps + " (" + rc.scoredCount + " scored, " + rc.buckets.critical.length + " critical, " + rc.buckets.caution.length + " privacy flags, " + rc.buckets.verified_safe.length + " verified safe, " + rc.unscoredCount + " not yet audited)",
          "Source: https://chrisjvargo.com/kidadlens/rate-my-device.html"
        ].join("\n");
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(summary).then(function () {
            btnCopy.textContent = "Copied ✓";
            setTimeout(function () { btnCopy.textContent = "Copy Summary"; }, 2000);
          });
        }
      });
    }
  }

  function handleImportedText(rawText, sourceLabel) {
    if (!STORE_INDEX) return;
    var parsed = parseDeviceImportText(rawText);
    var noticeEl = document.getElementById("rmd-import-status");
    if (!parsed.items.length) {
      if (noticeEl) {
        noticeEl.textContent = "No app IDs or names were recognized in " + sourceLabel + ". Try selecting an Apple .ndjson export, USB scan JSON, or pasting one app per line.";
        noticeEl.className = "rmd-import-status is-warn";
        noticeEl.hidden = false;
      }
      return;
    }
    if (parsed.platform && (parsed.platform === "ios" || parsed.platform === "android")) {
      STATE.platform = parsed.platform;
      syncPlatformTabs();
    }
    var added = 0;
    var matched = 0;
    parsed.items.forEach(function (it) {
      var m = matchSingleItem(it, STORE_INDEX, parsed.platform || STATE.platform);
      var telem = (parsed.telemetryById && it.storeId) ? parsed.telemetryById[it.storeId.toLowerCase()] : null;
      if (m) matched++;
      if (addEntry({
        storeId: it.storeId || (m ? m.app.id : ""),
        query: it.query || (m ? m.app.n : it.storeId),
        version: it.version || "",
        platform: it.platform || (m ? m.app.p : STATE.platform),
        app: m ? m.app : null,
        matchType: m ? m.matchType : "unmatched",
        telemetry: telem
      }, true)) {
        added++;
      }
    });
    saveSession();
    renderAll();

    if (noticeEl) {
      var fmtLabels = {
        apple_privacy_report_ndjson: "Apple App Privacy Report (.ndjson)",
        kidadlens_usb_inventory: "Exact-Version USB Scan JSON",
        google_takeout_installs: "Google Takeout Installs.json",
        adb_dumpsys: "Android ADB dumpsys output",
        text_list: "App list text"
      };
      noticeEl.textContent = "Parsed " + parsed.items.length + " app" + (parsed.items.length === 1 ? "" : "s") +
        " locally from " + (fmtLabels[parsed.format] || sourceLabel) + " (" + matched + " matched in our audited catalog, " + added + " newly added). Zero bytes left your device.";
      noticeEl.className = "rmd-import-status is-ok";
      noticeEl.hidden = false;
    }
    var rep = document.getElementById("rmd-report-root");
    if (rep) rep.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function syncPlatformTabs() {
    document.querySelectorAll("[data-rmd-platform]").forEach(function (b) {
      var active = b.getAttribute("data-rmd-platform") === STATE.platform;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function syncInputTabs() {
    document.querySelectorAll("[data-rmd-tab]").forEach(function (b) {
      var active = b.getAttribute("data-rmd-tab") === STATE.tab;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll("[data-rmd-panel]").forEach(function (p) {
      p.hidden = p.getAttribute("data-rmd-panel") !== STATE.tab;
    });
  }

  function renderAll() {
    syncPlatformTabs();
    syncInputTabs();
    renderPopularGrid();
    renderSelectedChips();
    renderReportCard();
  }

  function bindUi() {
    document.querySelectorAll("[data-rmd-platform]").forEach(function (b) {
      b.addEventListener("click", function () {
        STATE.platform = b.getAttribute("data-rmd-platform") || "ios";
        saveSession();
        renderAll();
      });
    });
    document.querySelectorAll("[data-rmd-tab]").forEach(function (b) {
      b.addEventListener("click", function () {
        STATE.tab = b.getAttribute("data-rmd-tab") || "picker";
        syncInputTabs();
      });
    });

    var sInput = document.getElementById("rmd-search-input");
    if (sInput) {
      sInput.addEventListener("input", function () { renderSearchResults(sInput.value); });
      document.addEventListener("click", function (ev) {
        var box = document.getElementById("rmd-search-results");
        if (box && !box.contains(ev.target) && ev.target !== sInput) box.hidden = true;
      });
    }

    var fileNd = document.getElementById("rmd-file-ndjson");
    if (fileNd) {
      fileNd.addEventListener("change", function () {
        var f = fileNd.files && fileNd.files[0];
        if (!f) return;
        f.text().then(function (txt) { handleImportedText(txt, f.name); });
      });
    }

    var fileAny = document.getElementById("rmd-file-usb");
    if (fileAny) {
      fileAny.addEventListener("change", function () {
        var f = fileAny.files && fileAny.files[0];
        if (!f) return;
        f.text().then(function (txt) { handleImportedText(txt, f.name); });
      });
    }

    var btnParsePaste = document.getElementById("rmd-btn-parse-paste");
    var pasteArea = document.getElementById("rmd-paste-area");
    if (btnParsePaste && pasteArea) {
      btnParsePaste.addEventListener("click", function () {
        handleImportedText(pasteArea.value, "pasted app list");
      });
    }

    var btnClear = document.getElementById("rmd-btn-clear");
    if (btnClear) {
      btnClear.addEventListener("click", function () {
        STATE.selected = [];
        saveSession();
        var noticeEl = document.getElementById("rmd-import-status");
        if (noticeEl) noticeEl.hidden = true;
        renderAll();
      });
    }

    var btnCopyUsbCmd = document.getElementById("rmd-btn-copy-usb");
    if (btnCopyUsbCmd) {
      btnCopyUsbCmd.addEventListener("click", function () {
        var cmd = "python3 kidadlens_device_usb_scan.txt --auto -o kidadlens_device_inventory.json";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(cmd).then(function () {
            btnCopyUsbCmd.textContent = "Copied Command ✓";
            setTimeout(function () { btnCopyUsbCmd.textContent = "Copy Scan Command"; }, 2000);
          });
        }
      });
    }
  }

  Promise.all([
    fetch("data/app_stores.json", { cache: "no-store" }).then(function (r) { return r.json(); }),
    fetch("data/graduation.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
  ]).then(function (results) {
    var storesDoc = results[0] || {};
    var gradDoc = results[1] || {};
    STORE_INDEX = buildStoreIndex(storesDoc);
    SAFE_ALTS = (gradDoc.entries || []).filter(function (e) {
      return e.status === "graduated" && e.celebration_eligible === true;
    });
    var cntEl = document.getElementById("rmd-catalog-count");
    if (cntEl) cntEl.textContent = Number((storesDoc.apps || []).length).toLocaleString("en-US");
    bindUi();
    restoreSession();
    renderAll();
  }).catch(function (err) {
    var rootEl = document.getElementById("rmd-report-root");
    if (rootEl) rootEl.innerHTML = '<p style="color:#b42318;">Unable to load KidAdLens audited catalog (' + esc(err && err.message) + ').</p>';
  });
})(typeof window !== "undefined" ? window : globalThis);
