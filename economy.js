
(function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function usd(n) { return "$" + Number(n || 0).toFixed(2); }

  var COEF = null;

  function updateCalc() {
    if (!COEF) return;
    var fmt = document.getElementById("calc-format").value;
    var app = document.getElementById("calc-app").value;
    var broker = document.getElementById("calc-broker").value;
    var adv = document.getElementById("calc-adv").value;

    var lp = Number(COEF.intercept || 0);
    if (fmt === "interstitial") lp += Number(COEF.is_interstitial || 0);
    if (fmt === "rewarded") lp += Number(COEF.is_rewarded || 0);
    if (app === "mega") lp += Number(COEF.is_mega_reach_app || 0);
    if (broker === "tier1" || broker === "safe") lp += Number(COEF.is_tier1_broker || 0);
    if (broker === "safe") lp += Number(COEF.is_child_safe_contextual || 0);
    if (adv === "risk") lp += Number(COEF.is_gambling_or_finance_advertiser || 0);

    var pred = Math.max(0.02, Math.exp(lp));
    document.getElementById("calc-out").textContent = usd(pred);
    var note = document.getElementById("calc-note");
    if (broker === "safe") {
      note.textContent = "Kid-safe contextual advertising earns nearly identical top-tier CPMs without tracking children.";
    } else if (fmt === "banner") {
      note.textContent = "Small strip banners sell for pennies — making them an easy target for bargain cash-lure & loan ads.";
    } else if (adv === "risk") {
      note.textContent = "Gambling and credit advertisers can reach 1,000 kids' screens for far less than a single customer signup costs.";
    } else {
      note.textContent = "Full-screen placements on popular games command the highest competition from major ad brokers.";
    }
  }

  fetch("data/ad_economy.json", { cache: "no-store" })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      var hm = d.headline_metrics || {};
      var mod = d.predictive_model || {};
      COEF = mod.coefficients || {};

      document.getElementById("ec-avg-cpm").textContent = usd(hm.overall_avg_cpm_usd);
      document.getElementById("ec-bid-count").textContent =
        Number(hm.total_real_bids_analyzed || 0).toLocaleString("en-US") + " real bids (" +
        Number(hm.static_waterfall_floors_excluded || 0).toLocaleString("en-US") + " static floors excluded)";
      document.getElementById("ec-safe-cpm").textContent = usd(hm.child_safe_superawesome_avg_cpm_usd);
      document.getElementById("ec-gamb-cpm").textContent = usd(hm.verified_gambling_ledger_avg_cpm_usd || 6.82);
      document.getElementById("ec-ratio").textContent = Number(hm.rewarded_vs_banner_ratio || 0).toFixed(0) + "\u00d7";
      var safeCpm = Number(hm.child_safe_superawesome_avg_cpm_usd || 0);
      var gambCpm = Number(hm.gambling_advertiser_avg_cpm_usd || 0);
      var heroTitle = document.getElementById("ec-hero-title");
      if (heroTitle) {
        heroTitle.textContent = "SuperAwesome (kid-safe contextual) clears at 0.98\u00d7 (95% CI 0.88\u20131.09\u00d7) in our single-app Subway Surfers benchmark.";
      }

      document.getElementById("ec-paradox-copy").innerHTML =
        "Controlling for app scale and ad format across <strong>" + Number(hm.total_real_bids_analyzed || 0).toLocaleString("en-US") + "</strong> real bids (14 apps; 91.9% <em>Subway Surfers</em>; observation-level bootstrap), " +
        "<strong>SuperAwesome</strong> (zero child tracking) clears at <strong>0.98\u00d7 (95% CI 0.88\u20131.09\u00d7, p = 0.655)</strong> vs. behavioral peers in unpenalized log(CPM) OLS (unadjusted mean <strong>" + usd(hm.child_safe_superawesome_avg_cpm_usd) + "</strong>, median $13.87; verified gambling ledger averages <strong>$6.82</strong> across n=382 priced findings, median $1.24; discount open-exchange puzzle slots average $0.76 across n=15, excl. 4 Sezzle loan bids). " +
        "Our separate 1,434-bid OpenRTB wire FE panel (35 apps, mean $0.79) reflects a broader banner-heavy mix; see both OLS sensitivity fits and FE estimates below.";

      document.getElementById("ec-model-meta").textContent =
        "Fitted on " + Number(mod.training_observations || 0).toLocaleString("en-US") +
        " real auction bids (5-fold cross-validated R\u00b2 = " + Number(mod.cv_r2_log_cpm || 0).toFixed(2) +
        ", mean error " + usd(mod.cv_mae_usd) + ").";
      document.getElementById("ec-method-note").textContent = d.methodology_note || "";

      var drvEl = document.getElementById("ec-drivers");
      drvEl.innerHTML = (mod.drivers || []).map(function (dr) {
        var mult = Number(dr.multiplier || 1).toFixed(2) + "\u00d7";
        var ciStr = (dr.ci95_mult_low != null && dr.ci95_mult_high != null)
          ? (" [95% CI " + Number(dr.ci95_mult_low).toFixed(2) + "\u2013" + Number(dr.ci95_mult_high).toFixed(2) + "\u00d7" + (dr.p_value != null ? (dr.p_value < 0.001 ? ", p<0.001" : ", p=" + Number(dr.p_value).toFixed(3)) : "") + "]")
          : "";
        var color = dr.multiplier >= 1.1 ? "#111214" : "#52565e";
        return (
          '<div style="border-bottom:1px solid #e5e2d9;padding-bottom:0.7rem;">' +
            '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:0.5rem;flex-wrap:wrap;">' +
              '<strong style="font-size:0.93rem;">' + esc(dr.driver) + '</strong>' +
              '<span style="font-weight:750;font-variant-numeric:tabular-nums;color:' + color + ';">' + mult + '<span style="font-weight:500;font-size:0.78rem;color:#52565e;">' + esc(ciStr) + '</span></span>' +
            '</div>' +
            '<div style="font-size:0.84rem;color:#52565e;margin-top:0.2rem;">' + esc(dr.plain_explanation) + '</div>' +
          '</div>'
        );
      }).join("");

      var shownApps = (d.app_rankings || []).filter(function (a) {
        return String(a.app_title || "").toLowerCase().indexOf("coin master") < 0;
      });
      var shownSum = shownApps.reduce(function (acc, a) { return acc + Number(a.bid_count || 0); }, 0);
      var residualBids = Math.max(0, Number(hm.total_real_bids_analyzed || 0) - shownSum);
      var maxApp = Math.max.apply(null, shownApps.map(function (a) { return a.avg_cpm_usd || 1; }).concat([1]));
      var appsHtml = shownApps.map(function (a) {
        var w = Math.min(100, Math.round(100 * (a.avg_cpm_usd || 0) / maxApp));
        var sampleTag = a.meets_min_sample ? "" : ' <span style="font-size:0.75rem;color:#6e737d;">(small sample)</span>';
        var p90Cell = (Number(a.bid_count || 0) < 10 || a.p90_cpm_usd == null || Number(a.p90_cpm_usd) < Number(a.median_cpm_usd || 0))
          ? "\u2014 (n&lt;10)"
          : usd(a.p90_cpm_usd);
        return (
          '<tr>' +
            '<td><strong>' + esc(a.app_title) + '</strong>' + sampleTag + '</td>' +
            '<td>' + esc(a.platform === "ios" ? "iPhone" : "Android") + '</td>' +
            '<td class="kl-num">' + Number(a.bid_count).toLocaleString("en-US") + '</td>' +
            '<td class="kl-num">' + usd(a.avg_cpm_usd) + '<span class="kl-bar-track"><span class="kl-bar-fill" style="width:' + w + '%"></span></span></td>' +
            '<td class="kl-num">' + usd(a.median_cpm_usd) + '</td>' +
            '<td class="kl-num">' + p90Cell + '</td>' +
          '</tr>'
        );
      }).join("");
      if (residualBids > 0) {
        appsHtml += '<tr style="color:#6e737d;"><td><em>Other / excluded adult-rated titles</em></td><td>Mixed</td><td class="kl-num">' + residualBids + '</td><td class="kl-num">\u2014</td><td class="kl-num">\u2014</td><td class="kl-num">\u2014</td></tr>';
      }
      document.getElementById("ec-apps-tbody").innerHTML = appsHtml;

      document.getElementById("ec-adv-tbody").innerHTML = (d.named_advertisers || []).map(function (ad) {
        var isRisk = ad.category === "Gambling & Fantasy Sports" || ad.category === "Financial & Credit";
        var pillColor = isRisk ? "color:#b42318;font-weight:700;" : "color:#52565e;";
        return (
          '<tr>' +
            '<td><strong>' + esc(ad.advertiser_name) + '</strong><div style="font-size:0.76rem;color:#6e737d;">' + esc(ad.advertiser_domain) + '</div></td>' +
            '<td style="' + pillColor + '">' + esc(ad.category) + '</td>' +
            '<td>' + esc(ad.dsp_buyer) + '</td>' +
            '<td class="kl-num">' + Number(ad.bid_count) + '</td>' +
            '<td class="kl-num">' + usd(ad.avg_cpm_usd) + '</td>' +
            '<td style="font-size:0.85rem;color:#52565e;">' + esc((ad.apps_targeted || []).join(", ")) + '</td>' +
          '</tr>'
        );
      }).join("");

      var maxNet = Math.max.apply(null, (d.by_network || []).map(function (n) { return n.avg_cpm_usd || 1; }).concat([1]));
      document.getElementById("ec-net-tbody").innerHTML = (d.by_network || []).map(function (n) {
        var w = Math.min(100, Math.round(100 * (n.avg_cpm_usd || 0) / maxNet));
        var cls = n.is_child_safe ? "kl-bar-fill is-safe" : "kl-bar-fill";
        var tag = n.is_child_safe ? ' <span style="font-size:0.72rem;background:#ecfdf3;color:#067647;padding:0.15rem 0.45rem;border-radius:999px;font-weight:700;">Kid-Safe</span>' : "";
        return (
          '<tr>' +
            '<td><strong>' + esc(n.network) + '</strong>' + tag + '</td>' +
            '<td class="kl-num">' + Number(n.bid_count).toLocaleString("en-US") + '</td>' +
            '<td class="kl-num">' + usd(n.avg_cpm_usd) + '<span class="kl-bar-track"><span class="' + cls + '" style="width:' + w + '%"></span></span></td>' +
            '<td class="kl-num">' + usd(n.median_cpm_usd) + '</td>' +
            '<td class="kl-num">' + usd(n.max_cpm_usd) + '</td>' +
          '</tr>'
        );
      }).join("");

      ["calc-format", "calc-app", "calc-broker", "calc-adv"].forEach(function (id) {
        document.getElementById(id).addEventListener("change", updateCalc);
      });
      var feBody = document.getElementById("ec-fe-tbody");
      if (feBody) {
        fetch("datasets/kidadlens_economy_model_coefficients.json", { cache: "no-store" })
          .then(function (r2) { return r2.json(); })
          .then(function (cdoc) {
            var rows = (cdoc.rows || []).filter(function (x) { var mid = String(x.model_id || ""); return mid.indexOf("within_target_fe_") === 0 || mid.indexOf("leave_subway") >= 0 || mid.indexOf("subway_surfers_only") >= 0; });
            if (!rows.length) return;
            feBody.innerHTML = rows.map(function (r) {
              var pStr = r.p_value === "" || r.p_value == null ? "\u2014" : (Number(r.p_value) < 0.001 ? "&lt;0.001" : Number(r.p_value).toFixed(3));
              var ciStr = (r.ci95_low_pct !== "" && r.ci95_high_pct !== "" && r.ci95_low_pct != null)
                ? (" [" + Number(r.ci95_low_pct).toFixed(1) + "%, " + Number(r.ci95_high_pct).toFixed(1) + "%]")
                : "";
              var gNote = Number(r.n_clusters || 0) < 20 ? " *" : "";
              return '<tr><td>' + esc(String(r.plane || "").replace(/_/g, " ")) + '</td><td><code>' + esc(r.term) + '</code></td><td class="kl-num">' + esc(r.n_obs) + ' (G=' + esc(r.n_clusters) + gNote + ')</td><td class="kl-num">' + Number(r.estimate_log_scale).toFixed(3) + ' (' + Number(r.se || 0).toFixed(3) + ')</td><td class="kl-num">' + pStr + '</td><td class="kl-num">' + esc(r.pct_effect_or_pred_cpm) + esc(ciStr) + '</td></tr>';
            }).join("");
          })
          .catch(function () {});
      }
      updateCalc();
    });
})();
