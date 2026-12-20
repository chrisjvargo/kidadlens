# KidAdLens Public Research Datasets — Codebook & Data Governance

- **Institution:** University of Colorado Boulder, College of Communication, Media, Design and Information (CMDI), Department of Advertising, Public Relations and Design (APRD)
- **Principal Investigator:** Dr. Chris J. Vargo · **Doctoral Researcher:** Md Shahedur Rahman
- **Updated (UTC):** 2026-12-20T06:33:10Z
- **Public Portal:** https://chrisjvargo.com/kidadlens/
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0). Non-binding ethical norm: cite CU Boulder CMDI and do not repurpose for child targeting.

## Data Scope & Privacy Boundary ("No Individual Impression Data")

No individual impression data are released. Like Pew Research Center's public-use files, KidAdLens withholds raw impression logs, device traces, and personally identifiable records—publishing only verified aggregate app-, creative-, network-, and auction-level datasets ready for independent replication.

- **What IS included:** App-level safety & COPPA privacy scorecards, creative-level verified findings, aggregate ad-network / ad-format CPM benchmarks, and supply-chain fault paths reproducible under our *Verify-It-or-Out* protocol.
- **What is NEVER released publicly:** Individual ad impression logs, raw packet captures, device identifiers, residential connection metadata, or unverified parent uploads.
- **Deeper Research Partnerships:** Scholars, journalists, and public-interest teams seeking access to richer longitudinal telemetry or cross-disciplinary collaborations may contact `kidadlens@colorado.edu` or review `who-we-are.html` and `api.html`.

## Sampling & Coverage Summary

- **Colorado 3-Tier Coverage Model:** Tier 1 (25,000+ Colorado installs, audited monthly), Tier 2 (active Colorado titles, audited quarterly and on version update), Tier 3 (long-tail monthly probability-proportional-to-size sample).
- **Current Measured Colorado Kids' App Exposure Coverage:** 87.04%
- **Verification Standard (Verify-It-or-Out):** Every harmful creative published in `kidadlens_verified_findings.csv` is byte-verified in controlled University of Colorado Boulder test runs and linked to its reproducible network delivery path.

## Dataset Files & Variable Definitions

1. **`kidadlens_verified_findings.csv` / `.json`** (568 rows)
   - `card_id`: Stable KidAdLens identifier for a unique verified creative.
   - `known_issue_id`: Systemic investigation grouping (`KI-001` AppLovin MAX/Exchange, `KI-002` Unity LevelPlay/Kayzen, `KI-003` Google AdMob/Toddler Apps).
   - `harm_domain`, `category`, `age_gate`, `severity`: Standardized child-appropriateness classification.
   - `ad_exchange`, `buyer_dsp`, `mediation_sdk`, `failure_mechanism`: Verified programmatic route and exact point where child protection failed.
   - `measured_cpm_usd`: Decrypted winning auction bid (USD per 1,000 impressions) only where directly measured in bid telemetry; blank otherwise.

2. **`kidadlens_app_store_scores.csv` / `.json`** (795 rows)
   - `platform`, `store_id`, `app_name`, `developer`, `store_rank`, `age_rating`: Store listing metadata across Google Play and Apple App Store.
   - `combined_score_0_100`, `creative_safety_score`, `coppa_privacy_score`: Composite and sub-scores (`0–100`; blank when `safety_tier == "unscored"`—never assumed safe or unsafe).
   - `graduated_verified_safe`: `True` only after clearing `>= 2,000` distinct clean ad creative reviews and zero COPPA/CPA privacy conduct flags.

3. **`kidadlens_ad_economy_summary.csv` / `.json`** (15 rows)
   - `dimension`, `group_label`, `child_safe_network`: Grouping dimension (`ad_network`, `ad_format`, or `benchmark_summary`).
   - `real_bids_analyzed`, `avg_cpm_usd`, `median_cpm_usd`, `max_cpm_usd`: Summary statistics strictly excluding static mediation waterfall floors.

4. **`kidadlens_coppa_network_paths.csv` / `.json`** (2013 rows)
   - `chain_id`, `known_issue_id`, `fault_class`, `fault_label`, `supply_chain_route`: Verified delivery path and failure class (`ignored_by_exchange_dsp`, `false_flag_and_mediation_override`, `false_or_missing_flag_by_app`).
   - `developer_domain`, `app_ads_txt_verified`, `direct_seller_id`, `seller_relationship`, `sellers_json_verified`, `legal_seller_name`: IAB `app-ads.txt` and `sellers.json` supply-chain identity cross-join.
   - `buyer_type`, `dsp_seat_id`, `creative_id`, `ad_unit_id`, `cdn_hosts`, `tracker_hosts`: Wire-observed buyer seat (`third_party_dsp`, `first_party_direct`, or `s2s_opaque`), creative CDN, and tracking domains.
   - `iab_schain_complete`, `schain_nodes_json`: IAB OpenRTB `schain` v1.0-aligned node array (`complete=0` honestly flags server-to-server opacity where no literal `schain` is transmitted to the handset).
   - `confirmed_occurrences_aggregate`: Aggregate count of verified deliveries along that path.

5. **`kidadlens_frontier_cpm_signals.csv` / `.json`** (Deep Measurement Expansion — Auction CPM by Plane & Child Flag)
   - `plane`, `plane_label`: Strictly separated measurement plane (`in_app_mobile`, `web_companion`, or `web_benchmark`).
   - `slice_kind`, `slice_value`: Overall plane summary (`plane_overall`) or child-flag posture slice (`child_flag_posture`).
   - `bid_count`, `distinct_targets`, `median_cpm_usd`, `mean_cpm_usd`: Aggregate winning bid counts, distinct targets per slice, and USD CPM benchmarks.

6. **`kidadlens_frontier_consent_rates.csv` / `.json`** (Deep Measurement Expansion — Multi-Hop Privacy & Consent Signal Rates)
   - `plane`, `gdpr_signal_posture`, `requests_observed`, `share_pct`: Aggregate distribution of GDPR/TCF v2/GPP/US Privacy signal postures observed during clean banner-ignoring sweeps.

7. **`kidadlens_frontier_colorado_gpc.csv` / `.json`** (Deep Measurement Expansion — Colorado Universal Opt-Out / GPC A/B Panel)
   - `plane`, `plane_label`, `domain`, `vantage_geo`, `outcome`: Matched zero-cookie browser visits (`Sec-GPC: 0` vs. `Sec-GPC: 1`) from Colorado classified by verified US Privacy / IAB GPP USCO opt-out signals and persistent-ID cookie changes.
   - `adtech_reqs_gpc_off`, `adtech_reqs_gpc_on`, `persistent_id_cookies_gpc_off`, `persistent_id_cookies_gpc_on`, `opt_out_recorded_gpc_on`: Aggregate paired counts per domain.

8. **`kidadlens_frontier_identity_assertions.csv` / `.json`** (Deep Measurement Expansion — Unauthenticated Identity Assertions)
   - `plane`, `plane_label`, `direction`, `atype`, `match_method_mm`: AdCOM 1.0 identifier type (`browser_device`, `in_app_device`, `person_level`) and match-method declaration (`authenticated`, `deterministic`, `inference`, `cookie_sync`).
   - `occurrences`, `distinct_ids_aggregate`: Aggregate counts on never-logged-in probes (zero raw or hashed IDs released).

9. **`kidadlens_frontier_adtech_asns.csv` / `.json`** (Deep Measurement Expansion — Offline Ad-Tech Infrastructure ASNs & Countries)
   - `plane`, `plane_label`, `remote_country`, `remote_asn`, `remote_asn_org`: Top remote ad-tech/CDN server networks per measurement plane resolved 100% offline via local GeoLite2 and IP2Location databases.
   - `transactions_observed`, `distinct_targets`: Aggregate transaction counts per plane/ASN (zero raw IPs released).

10. **`kidadlens_frontier_deceptive_ux.csv` / `.json`** (Deep Measurement Expansion — Direction D9 Deceptive Ad UX & Pop-Unders)
    - `plane`, `plane_label`: Strictly separated measurement plane (`in_app_mobile`, `web_companion`, or `web_benchmark`).
    - `evidence_tier`, `evidence_tier_label`: Strictly separates wire/SDK config indicators (`static_indicator`) from rendered DOM geometry (`dom_geometry_verified`), runtime causal touch/navigation traces (`runtime_causal_verified`), and multimodal close-tap audits (`multimodal_tap_verified`).
    - `event_type`, `event_label`, `ad_sdk`: Canonical deceptive-UX or pop-under class and attributed ad SDK/network.
    - `events_count`, `distinct_targets`: Aggregate counts deduplicated by `(scan_id, target_id, event_type)`; zero raw URLs, identifiers, or individual session records.


## Complete Dataset Inventory (15 Published Tables)

1. **`kidadlens_verified_findings.csv` / `.json`** (568 rows) — Verified Inappropriate Ads in Kids' Games
2. **`kidadlens_app_store_scores.csv` / `.json`** (795 rows) — Google Play & Apple App Store Kids' App Ecosystem Scorecard
3. **`kidadlens_ad_economy_summary.csv` / `.json`** (15 rows) — Kids' Mobile Ad Economy — Real Auction CPM Benchmarks
4. **`kidadlens_economy_model_coefficients.csv` / `.json`** (8 rows) — Kids' Ad Economy Regression & Model Coefficients
5. **`kidadlens_coppa_network_paths.csv` / `.json`** (2,013 rows) — COPPA Child-Safety Signal & Per-Ad Programmatic Supply Paths (IAB schain)
6. **`kidadlens_frontier_cpm_signals.csv` / `.json`** (10 rows) — Deep Measurement Expansion — Auction CPM by Plane & Child-Flag Posture
7. **`kidadlens_frontier_consent_rates.csv` / `.json`** (12 rows) — Deep Measurement Expansion — Multi-Hop Privacy & Consent Signal Rates
8. **`kidadlens_frontier_colorado_gpc.csv` / `.json`** (464 rows) — Deep Measurement Expansion — Colorado Universal Opt-Out (GPC) A/B Panel
9. **`kidadlens_frontier_identity_assertions.csv` / `.json`** (29 rows) — Deep Measurement Expansion — Unauthenticated Identity Assertions (AdCOM atype / mm)
10. **`kidadlens_frontier_adtech_asns.csv` / `.json`** (100 rows) — Deep Measurement Expansion — Ad-Tech Server Infrastructure (ASN & Country)
11. **`kidadlens_frontier_deceptive_ux.csv` / `.json`** (36 rows) — Deep Measurement Expansion — Deceptive Ad UX, Pop-Under & Layering Telemetry
12. **`kidadlens_podcast_dai_ledger.csv` / `.json`** (350 rows) — Kids' Podcasts Dynamic Ad Insertion (DAI) Ledger
13. **`kidadlens_social_observations.csv` / `.json`** (2 rows) — 13+ Social Platform Lab Observations (Instagram & TikTok)
14. **`kidadlens_podcast_ad_clips.csv` / `.json`** (645 rows) — Kids' & Family Podcasts — Verified Audio Ad Clips
15. **`kidadlens_social_ad_cards.csv` / `.json`** (5 rows) — 13+ Social Platform Lab Observations — Ad Cards & Static Code Findings

## Suggested Citation

- **APA:** Vargo, C. J., & Rahman, M. S. (2026). KidAdLens Public Children’s Advertising & COPPA Audit Datasets (Version 2026-12-20) [Data set]. University of Colorado Boulder, College of Communication, Media, Design and Information. https://chrisjvargo.com/kidadlens/datasets.html (CC BY 4.0)

```bibtex
@misc{vargo_rahman_2026_kidadlens,
  author       = {Vargo, Christopher J. and Rahman, Md Shahedur},
  title        = {KidAdLens Public Children's Advertising and COPPA Audit Datasets},
  howpublished = {University of Colorado Boulder, College of Communication, Media, Design and Information},
  year         = {2026},
  version      = {v2026-12-20},
  license      = {CC-BY-4.0},
  url          = {https://chrisjvargo.com/kidadlens/datasets.html},
  note         = {Snapshot 2026-12-20; CC BY 4.0; aggregate public audit datasets}
}
```


## Complete Auto-Generated Schema & Column Dictionary (All 15 Datasets)
- **Release Version:** `v2026-12-20` · **Generated UTC:** `2026-12-20T06:33:10Z`
- **License:** Creative Commons Attribution 4.0 International (`CC BY 4.0`).
- **0–100 App Safety Score Equation (Piecewise):** When both subscores are measured, `Score = round(0.55 * Ad_Subscore + 0.45 * Privacy_Subscore)`. When only one audit lane has completed (e.g., privacy/SDK audit finished while live ad capture is in progress — 129/567 apps), `Score` falls back to that single available subscore and the missing subscore column stays blank (`null`). Hard safety ceilings (applied post-blend to reproduce 100% of all 567 scored apps): `Verified Safe` => `Score = 100` (`Ad = 100, Privacy = 100`); otherwise after `base = round(0.55*Ad + 0.45*Privacy)` (or single available subscore), `if bad > 0: Score = min(base, 26)` (`Ad = max(6, 26 - 6*bad)`); `elif wire_severe > 0 and (mid_severe > 0 or static_severe > 0): Score = min(base, 38)`; `elif wire_severe > 0: Score = min(base, 42)`; `elif any_coppa_finding: Score = min(base, 68)`; and all non-Verified-Safe apps satisfy `Score = min(Score, 88)`. Explicit `17+` / `Mature 17+` adult titles are excluded from kids' scorecards.
- **Safe Seal Criterion:** `>= 2,000` clean checks with `0` confirmed harmful creatives (Rule-of-Three 95% upper bound `p < 0.15%`) and `0` violations across 14 COPPA-hold rules.

### 1. `kidadlens_verified_findings` — Verified Inappropriate Ads in Kids' Games
- **Unit of analysis:** Unique verified creative card (aggregate across apps; no raw impression logs)
- **Rows:** `568` · **CSV:** `datasets/kidadlens_verified_findings.csv` (`sha256: 400a388c6bba83f4e8113d3d1e2ccf1cfe63875ef31f93cf47960339cfbefbdf`) · **JSON:** `datasets/kidadlens_verified_findings.json` (`sha256: f8a8c79780ac0410b816c4c38c16630e6c0be96c6975e27afdc915b76bde2990`)
- **Columns:**
  - `card_id` (`string`): Unique deterministic identifier for the verified mobile ad creative finding (`virt_*` in-game capture or `prog_*` wire replay). Non-empty: `568/568`.
  - `known_issue_id` (`string`): Linked KidAdLens systemic failure investigation identifier (KI-001 through KI-006). Values: `KI-001`, `KI-002`, `KI-003`. Non-empty: `568/568`.
  - `brand` (`string`): Normalized advertiser brand name. Non-empty: `568/568`.
  - `advertiser_domain` (`string`): Observed advertiser landing domain (adomain), if declared. Non-empty: `412/568`.
  - `harm_domain` (`string`): Top-level harm bucket grouping (Gambling & Casinos, Alcohol & Substances, Loans & Crypto, Adult & Mature, or 13+ Social & Teen Media). Values: `13+ Social & Teen Media`, `Adult & Mature`, `Alcohol & Substances`, `Gambling & Casinos`, `Loans & Crypto`. Non-empty: `568/568`.
  - `category` (`string`): Human-readable mobile harm category label (e.g., `Sports Betting`, `Online Casino`, `Sweepstakes Casino`, `Alcohol`, `Social & Teen Media`). Non-empty: `568/568`.
  - `age_gate` (`string`): Minimum legal or store age restriction for the advertised product (21+, 18+, 17+, or 13+). Values: `13+`, `17+`, `18+`, `21+`. Non-empty: `568/568`.
  - `severity` (`string`): Severity level of the verified ad finding (`critical`, `high`, or `elevated`). Values: `critical`, `elevated`, `high`. Non-empty: `568/568`.
  - `apps_observed` (`string`): Semicolon-separated list of audited kids' apps where this creative was observed. Non-empty: `568/568`.
  - `store_ids` (`string`): Semicolon-separated store package/track IDs (`store_id`) matching `apps_observed`. Note on join scope: `kidadlens_app_store_scores.csv` covers the 795-app core Top-500 store-rank catalog (`31/67` verified-finding apps); the remaining `36/67` apps come from KidAdLens’s extended Colorado audit corpus outside the Top-500 store charts. Non-empty: `568/568`.
  - `platforms` (`string`): OS platform(s) where the creative was observed (android, ios, or android; ios). Values: `android`, `android; ios`, `ios`. Non-empty: `568/568`.
  - `store_age_ratings` (`string`): Official Google Play / Apple App Store age rating(s) of the affected app(s). Non-empty: `568/568`.
  - `ad_exchange` (`string`): Ad exchange or SSP serving the winning ad creative (e.g., AppLovin Exchange, Google, Unity Ads, Liftoff, Moloco). Values: `AppLovin Exchange`, `Google`, `Liftoff`, `Moloco`, `Unity Ads`. Non-empty: `568/568`.
  - `buyer_dsp` (`string`): Demand-side platform (DSP) buyer identified from wire bid responses or VAST/creative redirect chain, if declared. Non-empty: `540/568`.
  - `mediation_sdk` (`string`): Client-side ad mediation SDK observed on the handset wire (`AppLovin MAX v13`, `Google AdMob`, or `Unity LevelPlay`). Values: `AppLovin MAX v13`, `Google AdMob`, `Unity LevelPlay`. Non-empty: `550/568`.
  - `failure_mechanism` (`string`): Plain-English summary of where the child-safety guardrail broke (`SDK v13 removed child switch`, `Kids’ flag OFF · routed as adult`, `Child-safety flag missing`, or `Child mode ON · explicit ad still served`). Values: `Child mode ON · explicit ad still served`, `Child-safety flag missing`, `Kids’ flag OFF · routed as adult`, `SDK v13 removed child switch`. Non-empty: `568/568`.
  - `responsible_party_short` (`string`): Primary accountable mediation/exchange/app party identified in the COPPA signal trace. Non-empty: `568/568`.
  - `measured_cpm_usd` (`float`): Observed winning auction clearing price in USD per 1,000 views (CPM) for this finding, when priced on the wire. Non-empty: `501/568`.
  - `verification_channel` (`string`): Evidence tier: 'In-Game Capture' (rendered live inside a kids' app) vs 'Verified Scale Match' (SHA-256 byte-exact wire reproduction; lab-reproduced fill, not a real child screen impression). Values: `In-Game Capture`, `Verified Scale Match`. Non-empty: `568/568`.
  - `creative_sha256_prefix` (`string`): SHA-256 prefix of the byte-custodied creative media file. Non-empty: `568/568`.

### 2. `kidadlens_app_store_scores` — Google Play & Apple App Store Kids' App Ecosystem Scorecard
- **Unit of analysis:** Mobile application (aggregate scores; unscored apps explicitly marked 'unscored')
- **Rows:** `795` · **CSV:** `datasets/kidadlens_app_store_scores.csv` (`sha256: 790234fd62dab7e0e3fb211d9030862344f384155cb3caa89f9c6e3755c6bd53`) · **JSON:** `datasets/kidadlens_app_store_scores.json` (`sha256: a6b2036d4c61522eaa904767c1e1fa30b9ba132640b8220b21bc2c26f012cb7d`)
- **Columns:**
  - `platform` (`string`): Mobile app store platform (`android` for Google Play or `ios` for Apple App Store). Values: `android`, `ios`. Non-empty: `795/795`.
  - `store_id` (`string`): Native Google Play package name or Apple App Store numeric track ID / bundle ID. Non-empty: `795/795`.
  - `app_name` (`string`): Public store title of the audited app. Non-empty: `795/795`.
  - `developer` (`string`): App developer or publisher name listed on Google Play or Apple App Store. Non-empty: `666/795`.
  - `store_rank` (`integer`): Rank position of the app within its platform's 500-app discovery chart (`1`–`500`). Non-empty: `795/795`.
  - `age_rating` (`string`): Official store age/content rating listed on Google Play or Apple App Store (e.g., Everyone, E10+, 4+, 9+, 12+, Teen; explicit 17+ excluded). Values: `12+`, `4+`, `9+`, `E10+`, `Everyone`, `Kids`, `Teen`. Non-empty: `795/795`.
  - `genre` (`string`): Primary store category or genre listed on Google Play / Apple App Store. Non-empty: `666/795`.
  - `audience_reach` (`integer`): Empirical store reach metric in store-native units: Google Play install estimate (Android) vs Apple App Store public rating count (iOS). Never pool raw across stores. Non-empty: `795/795`.
  - `audience_label` (`string`): Formatted human-readable store reach label (e.g., '379M+ installs' on Android or '24.8K ratings' on iOS). Non-empty: `795/795`.
  - `ad_sdks_detected` (`integer`): Number of distinct third-party advertising/tracking SDKs identified in the app binary. Non-empty: `795/795`.
  - `combined_score_0_100` (`integer`): Overall 0–100 safety score: `round(0.55 * creative_safety_score + 0.45 * coppa_privacy_score)` when both subscores exist; falls back to the single available subscore while the other audit lane is in progress (blank when unscored). Non-empty: `567/795`.
  - `creative_safety_score` (`integer`): 0–100 ad-creative safety subscore (`max(6, 26 - 6*bad)` if any harmful ad caught; 100 if Verified Safe; blank if ad-creative audit pending — 129/567 scored apps currently score on privacy lane alone). Non-empty: `438/795`.
  - `coppa_privacy_score` (`integer`): 0–100 COPPA & child-privacy subscore (100 if Verified Safe; <=68 if any verified COPPA/privacy finding; blank if privacy audit pending). Non-empty: `567/795`.
  - `safety_tier` (`string`): Categorical safety tier (`verified_safe` >=90 + 2,000+ clean checks + 0 COPPA flags, `clean_so_far` 70-89, `caution` 45-69, `critical` <45 or any verified harmful ad, `unscored` pending). Values: `caution`, `clean_so_far`, `critical`, `unscored`, `verified_safe`. Non-empty: `795/795`.
  - `creatives_reviewed_aggregate` (`integer`): Total ad creatives and clean screen checks inspected for this app across audit sessions. Non-empty: `795/795`.
  - `verified_harmful_creatives` (`integer`): Count of byte-verified harmful/inappropriate creatives confirmed on this app. Non-empty: `795/795`.
  - `graduated_verified_safe` (`boolean`): Boolean indicating whether the app passed both Verified Safe certification gates (>=2,000 clean checks + 0 COPPA flags). Non-empty: `795/795`.
  - `ad_clean_graduated` (`boolean`): Boolean (`true`/`false`) indicating whether the app passed the 2,000+ clean-ad graduation gate (`22` total apps = `8` Verified Safe + `14` held on COPPA/privacy). Non-empty: `795/795`.
  - `held_reason` (`string`): Plain-English reason why a non-Verified-Safe app did not receive the Safe Seal (empty for Verified Safe or unscored apps). Values: `COPPA/privacy failure`, `Confirmed harmful ad`, `Flagged ads under lab review`. Non-empty: `388/795`.
  - `coppa_findings_count` (`integer`): Count of active COPPA/privacy findings on this app (used in post-blend score ceiling `<= 68`). Non-empty: `795/795`.
  - `has_wire_severe_coppa` (`boolean`): Boolean (`true`/`false`) indicating wire-verified severe COPPA violation (`<= 42` ceiling alone; `<= 38` if paired with secondary finding). Non-empty: `795/795`.
  - `has_secondary_coppa` (`boolean`): Boolean (`true`/`false`) indicating mid-tier/static COPPA violation (triggers `<= 38` ceiling when paired with `has_wire_severe_coppa`). Non-empty: `795/795`.
  - `status_summary` (`string`): Concise one-line plain-English audit summary for this app. Non-empty: `795/795`.

### 3. `kidadlens_ad_economy_summary` — Kids' Mobile Ad Economy — Real Auction CPM Benchmarks
- **Unit of analysis:** Network / ad-format aggregate (no individual auction or impression rows)
- **Rows:** `15` · **CSV:** `datasets/kidadlens_ad_economy_summary.csv` (`sha256: 37e32548d9255b6624112bcd6f04939bc1d1e6cc764faceed1d8bb70a0dfe7bb`) · **JSON:** `datasets/kidadlens_ad_economy_summary.json` (`sha256: 85929d78dd4a2c852fa11b92fc3b58ebf0406d3979ff2290068463daf1ce0b6d`)
- **Columns:**
  - `dimension` (`string`): Summary table dimension in `kidadlens_ad_economy_summary.csv` (`benchmark_summary`, `ad_network`, or `ad_format`). Values: `ad_format`, `ad_network`, `benchmark_summary`. Non-empty: `15/15`.
  - `group_label` (`string`): Name of the benchmark metric, ad network, or ad format summarized in this economy row. Non-empty: `15/15`.
  - `child_safe_network` (`boolean`): Boolean indicating whether the network is a dedicated COPPA-safe contextual kids' ad network (SuperAwesome). Non-empty: `11/15`.
  - `real_bids_analyzed` (`integer`): Number of real winning auction bids analyzed (static waterfall floors strictly excluded). Non-empty: `15/15`.
  - `avg_cpm_usd` (`float`): Arithmetic mean winning auction bid in USD per 1,000 impressions (CPM) across `real_bids_analyzed`. Non-empty: `14/15`.
  - `median_cpm_usd` (`float`): Median (50th percentile) winning auction bid in USD CPM. Non-empty: `13/15`.
  - `max_cpm_usd` (`float`): Maximum observed winning auction bid in USD CPM in this segment. Non-empty: `12/15`.

### 4. `kidadlens_economy_model_coefficients` — Kids' Ad Economy Regression & Model Coefficients
- **Unit of analysis:** Model parameter / specification row
- **Rows:** `8` · **CSV:** `datasets/kidadlens_economy_model_coefficients.csv` (`sha256: 823d7a37688a88c4a255afb8ecf0aef8a76b066ce59be1843e5ccc1ea78cf9a1`) · **JSON:** `datasets/kidadlens_economy_model_coefficients.json` (`sha256: 34c689bb00e6b248a8a478fd5e9ea64e837edc0f2ee467b6932996b9e1d97e4b`)
- **Columns:**
  - `model_id` (`string`): Aggregate model id exported from verified KidAdLens snapshot. Values: `mobile_log_linear_ridge_v1`, `web_site_fe_gpc_v1`. Non-empty: `8/8`.
  - `model_spec` (`string`): Aggregate model spec exported from verified KidAdLens snapshot. Non-empty: `8/8`.
  - `term` (`string`): Aggregate term exported from verified KidAdLens snapshot. Values: `gpc_opt_out_vs_baseline`, `intercept`, `is_child_safe_contextual`, `is_gambling_or_finance_advertiser`, `is_interstitial`, `is_mega_reach_app`, `is_rewarded`, `is_tier1_broker`. Non-empty: `8/8`.
  - `term_label` (`string`): Aggregate term label exported from verified KidAdLens snapshot. Non-empty: `8/8`.
  - `estimate_log_scale` (`float`): Aggregate estimate log scale exported from verified KidAdLens snapshot. Non-empty: `7/8`.
  - `implied_multiplier` (`float`): Aggregate implied multiplier exported from verified KidAdLens snapshot. Non-empty: `6/8`.
  - `cluster_or_cv_note` (`string`): Aggregate cluster or cv note exported from verified KidAdLens snapshot. Non-empty: `8/8`.

### 5. `kidadlens_coppa_network_paths` — COPPA Child-Safety Signal & Per-Ad Programmatic Supply Paths (IAB schain)
- **Unit of analysis:** Unique verified delivery path (aggregate occurrence count; no individual session logs)
- **Rows:** `2013` · **CSV:** `datasets/kidadlens_coppa_network_paths.csv` (`sha256: e5a0db1569a1541b83dacb528fd14bd55f8fd1d1213277738caff79b24b93697`) · **JSON:** `datasets/kidadlens_coppa_network_paths.json` (`sha256: 9e43925eab223b4079a34a273e880ff7e7bdd1f7e4aafae4bdf06ce0a3d13e26`)
- **Columns:**
  - `chain_id` (`string`): Unique deterministic identifier for a reconstructed COPPA signal & ad-delivery supply chain. Non-empty: `2013/2013`.
  - `known_issue_id` (`string`): Linked KidAdLens systemic failure investigation identifier (KI-001 through KI-006). Values: `KI-001`, `KI-002`, `KI-003`. Non-empty: `2013/2013`.
  - `app_name` (`string`): Public store title of the audited app. Non-empty: `2013/2013`.
  - `platform` (`string`): Operating system store platform (`android` for Google Play, `ios` for Apple App Store, or social platform `instagram`/`tiktok`). Values: `android`, `ios`. Non-empty: `2013/2013`.
  - `developer_domain` (`string`): Publisher website domain hosting `app-ads.txt` (used to verify authorized digital sellers). Non-empty: `2013/2013`.
  - `brand` (`string`): Normalized advertiser brand name. Non-empty: `2013/2013`.
  - `harm_group` (`string`): Broad harm domain bucket (`gambling`, `finance`, or `adult`) synchronized 1:1 with `reconciled_cards.json`. Values: `Adult & 13+`, `Gambling & Casino`, `Loans & Crypto`. Non-empty: `2013/2013`.
  - `category` (`string`): Human-readable mobile harm category label for the ad creative delivered on this supply-chain path. Non-empty: `2013/2013`.
  - `fault_class` (`string`): Canonical COPPA signal fault classification (`ignored_by_exchange_dsp`, `false_flag_and_mediation_override`, or `false_or_missing_flag_by_app`). Values: `false_flag_and_mediation_override`, `false_or_missing_flag_by_app`, `ignored_by_exchange_dsp`. Non-empty: `2013/2013`.
  - `fault_label` (`string`): Human-readable COPPA signal fault classification label. Non-empty: `2013/2013`.
  - `measured_cpm_usd` (`float`): Observed winning auction clearing price in USD per 1,000 views (CPM) for this finding, when priced on the wire. Non-empty: `1816/2013`.
  - `confirmed_occurrences_aggregate` (`integer`): Total count of verified wire or lab-reproduced deliveries observed on this supply-chain path. Non-empty: `2013/2013`.
  - `verification_channel` (`string`): Evidence tier: 'In-Game Capture' (rendered live inside a kids' app) vs 'Verified Scale Match' (SHA-256 byte-exact wire reproduction; lab-reproduced fill, not a real child screen impression). Values: `In-Game Capture`, `Verified Scale Match`. Non-empty: `2013/2013`.
  - `supply_chain_route` (`string`): Arrow-delimited supply path from mediation SDK through exchange and DSP to advertiser brand. Non-empty: `2013/2013`.
  - `app_ads_txt_verified` (`boolean`): Boolean indicating whether the publisher's public `app-ads.txt` authorized the observed seller account ID. Non-empty: `2013/2013`.
  - `direct_seller_id` (`string`): Publisher seller account ID declared in `app-ads.txt` / exchange `sellers.json`. Non-empty: `2001/2013`.
  - `seller_relationship` (`string`): Authorized relationship declared in `app-ads.txt` (`DIRECT` vs `RESELLER`). Values: `DIRECT`, `RESELLER`. Non-empty: `2001/2013`.
  - `sellers_json_verified` (`boolean`): Boolean indicating whether the exchange's public `sellers.json` directory listed the observed seller ID. Non-empty: `2013/2013`.
  - `legal_seller_name` (`string`): Publisher/intermediary legal entity name from public IAB `sellers.json` (blank when the seller entry is flagged `is_confidential=1` in the exchange's `sellers.json`). Non-empty: `1530/2013`.
  - `buyer_type` (`string`): Observed demand buyer role on the supply chain (`third_party_dsp`, `first_party_direct`, or `s2s_opaque`). Values: `first_party_direct`, `s2s_opaque`, `third_party_dsp`. Non-empty: `2013/2013`.
  - `dsp_seat_id` (`integer`): Exchange-assigned bidder or seat identifier observed in wire auction metadata (an exchange bidder ID may appear across multiple seat aliases). Non-empty: `1723/2013`.
  - `creative_id` (`string`): SHA-256 creative hash prefix or creative key linking to the delivered ad asset (join to findings via `card_id` or `creative_sha256_prefix`). Non-empty: `1977/2013`.
  - `ad_unit_id` (`string`): Publisher ad-unit placement identifier observed on the wire request, if present. Non-empty: `1978/2013`.
  - `cdn_hosts` (`string`): Semicolon-separated CDN hostnames delivering the ad creative media bytes. Non-empty: `2013/2013`.
  - `tracker_hosts` (`string`): Semicolon-separated third-party tracking/measurement hostnames observed in the ad delivery chain. Non-empty: `24/2013`.
  - `iab_schain_complete` (`integer`): Boolean indicating whether the exchange/SDK emitted a complete literal OpenRTB `source.ext.schain` object on the handset wire (0/2,013 on live wire; reconstructed via `app-ads.txt` + `sellers.json`). Non-empty: `2013/2013`.
  - `schain_nodes_json` (`string`): Reconstructed OpenRTB SupplyChain nodes inferred from wire bid traces, developer app-ads.txt, and exchange sellers.json (literal wire source.ext.schain is 0/2,013 on handset wire). Non-empty: `2013/2013`.

### 6. `kidadlens_frontier_cpm_signals` — Deep Measurement Expansion — Auction CPM by Plane & Child-Flag Posture
- **Unit of analysis:** Plane / signal-posture aggregate (no individual bid logs)
- **Rows:** `10` · **CSV:** `datasets/kidadlens_frontier_cpm_signals.csv` (`sha256: 78d4dd8ae71165fa00b93da17bec6659e3e2f98161e2c18dd4008690a10f0b4e`) · **JSON:** `datasets/kidadlens_frontier_cpm_signals.json` (`sha256: f7b478cd63afce29239c1bf83adb77128cc0865278542858a5c1a2f3d94752e6`)
- **Columns:**
  - `plane` (`string`): Measurement isolation plane identifier (in_app_mobile, web_kids_developer, web_companion, web_benchmark, social_13plus_lab, or kids_podcasts_dai). Mobile kids' apps are never pooled with web or 13+ social. Values: `in_app_mobile`, `web_benchmark`, `web_companion`. Non-empty: `10/10`.
  - `plane_label` (`string`): Human-readable measurement plane name corresponding to `plane`. Values: `In-App Mobile (Kids’ Apps)`, `Kids’ Web & App Companion Sites`, `US Ad-Supported Web Benchmark`. Non-empty: `10/10`.
  - `slice_kind` (`string`): Aggregation slice axis (`plane_overall` for full-plane summary or `child_flag_posture` for child-directed flag breakdown). Values: `child_flag_posture`, `plane_overall`. Non-empty: `10/10`.
  - `slice_value` (`string`): Specific slice level (`all` for plane_overall; `child_on`, `child_off`, or `omitted` for child_flag_posture). Values: `all`, `child_off`, `child_on`, `omitted`. Non-empty: `10/10`.
  - `bid_count` (`integer`): Number of real priced auction bids observed in this plane/stratum. Non-empty: `10/10`.
  - `distinct_targets` (`integer`): Number of distinct apps or web domains contributing observations to this aggregate row. Non-empty: `10/10`.
  - `median_cpm_usd` (`float`): Median (50th percentile) winning auction bid in USD CPM. Non-empty: `10/10`.
  - `mean_cpm_usd` (`float`): Arithmetic mean clearing CPM (USD) in this plane/stratum. Non-empty: `10/10`.

### 7. `kidadlens_frontier_consent_rates` — Deep Measurement Expansion — Multi-Hop Privacy & Consent Signal Rates
- **Unit of analysis:** Plane / signal posture aggregate
- **Rows:** `12` · **CSV:** `datasets/kidadlens_frontier_consent_rates.csv` (`sha256: d6af35d6acd06dd4cd020c5206f5b865332c18e1cc184a3871d75dc0f65b1078`) · **JSON:** `datasets/kidadlens_frontier_consent_rates.json` (`sha256: 7db0e157a5eb907dc93631a2eeec88fa2d09731a43f66c9b34186926d64e6446`)
- **Columns:**
  - `plane` (`string`): Measurement isolation plane identifier (in_app_mobile, web_kids_developer, web_companion, web_benchmark, social_13plus_lab, or kids_podcasts_dai). Mobile kids' apps are never pooled with web or 13+ social. Values: `in_app_mobile`, `web_benchmark`, `web_companion`, `web_kids_developer`. Non-empty: `12/12`.
  - `gdpr_signal_posture` (`string`): Observed multi-hop GDPR/TCF/GPP/US-Privacy consent signal state on blank, banner-ignoring probes. Values: `gdpr_0`, `gdpr_1_no_tcstring`, `no_signal`. Non-empty: `12/12`.
  - `requests_observed` (`integer`): Total ad-tech network requests observed with this consent signal posture. Non-empty: `12/12`.
  - `share_pct` (`float`): Percentage share of requests within the same `plane` (0–100%). Non-empty: `12/12`.

### 8. `kidadlens_frontier_colorado_gpc` — Deep Measurement Expansion — Colorado Universal Opt-Out (GPC) A/B Panel
- **Unit of analysis:** Domain-level paired A/B aggregate (no cookies or IDs published)
- **Rows:** `464` · **CSV:** `datasets/kidadlens_frontier_colorado_gpc.csv` (`sha256: 0ea08e97b0395cc61c9210af046ed012f1f9bb904e069edd2c44c251bc0a03b4`) · **JSON:** `datasets/kidadlens_frontier_colorado_gpc.json` (`sha256: 9e1865d77cc2550d2fe32ad0210ccc078b4fdb220347d2bd6ed65747b00e8fff`)
- **Columns:**
  - `plane` (`string`): Measurement isolation plane identifier (in_app_mobile, web_kids_developer, web_companion, web_benchmark, social_13plus_lab, or kids_podcasts_dai). Mobile kids' apps are never pooled with web or 13+ social. Values: `web_benchmark`, `web_companion`, `web_kids_developer`. Non-empty: `464/464`.
  - `plane_label` (`string`): Human-readable measurement plane name corresponding to `plane`. Values: `Kids’ App Developer Websites`, `Kids’ Web & App Companion Sites`, `US Ad-Supported Web Benchmark`. Non-empty: `464/464`.
  - `domain` (`string`): Tested publisher or kids'-app-developer web domain in the Colorado Privacy Act GPC paired A/B experiment. Non-empty: `464/464`.
  - `vantage_geo` (`string`): Network egress geolocation of the clean-room Colorado probe (`US-CO`). Values: `US-CO`. Non-empty: `464/464`.
  - `outcome` (`string`): Paired GPC experiment classification (`opt_out_ignored`, `opt_out_recorded_ids_persisted`, `tracking_reduced_without_explicit_usp`, `auction_stopped`, or `no_adtech_observed`). Values: `auction_stopped`, `no_adtech_observed`, `opt_out_ignored`, `opt_out_recorded_ids_persisted`, `tracking_reduced_without_explicit_usp`. Non-empty: `464/464`.
  - `adtech_reqs_gpc_off` (`float`): Mean ad-tech third-party requests per load when `Sec-GPC: 1` header & DOM signal are OFF (control arm). Non-empty: `464/464`.
  - `adtech_reqs_gpc_on` (`float`): Mean ad-tech third-party requests per load when `Sec-GPC: 1` is ON (treatment arm). Non-empty: `464/464`.
  - `persistent_id_cookies_gpc_off` (`float`): Mean persistent third-party identifier cookies set per load with GPC OFF. Non-empty: `464/464`.
  - `persistent_id_cookies_gpc_on` (`float`): Mean persistent third-party identifier cookies set per load with GPC ON. Non-empty: `464/464`.
  - `opt_out_recorded_gpc_on` (`boolean`): Boolean indicating whether an explicit US-Privacy / GPP opt-out flag was transmitted downstream under GPC=1. Non-empty: `464/464`.

### 9. `kidadlens_frontier_identity_assertions` — Deep Measurement Expansion — Unauthenticated Identity Assertions (AdCOM atype / mm)
- **Unit of analysis:** Plane / AdCOM code aggregate (zero raw or hashed IDs released)
- **Rows:** `29` · **CSV:** `datasets/kidadlens_frontier_identity_assertions.csv` (`sha256: 5544baebfebe7cd5f5ff51ca47223e64af479e593a1174f1586f4df1b49ca476`) · **JSON:** `datasets/kidadlens_frontier_identity_assertions.json` (`sha256: 3277b601ee58ca7cea8dd2e9aa6a8494941debf1019b8456b821f93bdd98eb1d`)
- **Columns:**
  - `plane` (`string`): Measurement isolation plane identifier (in_app_mobile, web_kids_developer, web_companion, web_benchmark, social_13plus_lab, or kids_podcasts_dai). Mobile kids' apps are never pooled with web or 13+ social. Values: `in_app_mobile`, `web_benchmark`, `web_companion`, `web_kids_developer`. Non-empty: `29/29`.
  - `plane_label` (`string`): Human-readable measurement plane name corresponding to `plane`. Values: `In-App Mobile (Kids’ Apps)`, `Kids’ App Developer Websites`, `Kids’ Web & App Companion Sites`, `US Ad-Supported Web Benchmark`. Non-empty: `29/29`.
  - `direction` (`string`): OpenRTB message direction (`bid_request`, `identity_reply`, or `win_notice`). Values: `bid_request`, `identity_reply`, `win_notice`. Non-empty: `29/29`.
  - `atype` (`string`): IAB AdCOM agent type (`person_level` [atype=3], `browser_device` [atype=1], `in_app_device` [atype=2], or `undeclared`). Values: `browser_device`, `in_app_device`, `person_level`, `undeclared`. Non-empty: `29/29`.
  - `match_method_mm` (`string`): IAB OpenRTB extended-ID match method (`inference` [mm=5], `deterministic` [mm=3], `authenticated` [mm=1/2], `no_match`, or `unknown`). Values: `authenticated`, `deterministic`, `inference`, `no_match`, `unknown`. Non-empty: `29/29`.
  - `occurrences` (`integer`): Total count of EID token occurrences observed across clean cookieless probes in this plane/direction/atype/mm cell. Non-empty: `29/29`.
  - `distinct_ids_aggregate` (`integer`): Aggregate count of distinct opaque ID strings observed in this cell (zero raw or hashed IDs released). Non-empty: `29/29`.

### 10. `kidadlens_frontier_adtech_asns` — Deep Measurement Expansion — Ad-Tech Server Infrastructure (ASN & Country)
- **Unit of analysis:** Plane / ASN aggregate (zero raw IPs or session rows)
- **Rows:** `100` · **CSV:** `datasets/kidadlens_frontier_adtech_asns.csv` (`sha256: 48916067b9870305eda81a1048f8138f7c9ae6789227b3d736faf884adf1527d`) · **JSON:** `datasets/kidadlens_frontier_adtech_asns.json` (`sha256: afeb6ff84f139801ec0985c7510b0d08d2dc2e888ab54f9b8c80dbf0e169ed4d`)
- **Columns:**
  - `plane` (`string`): Measurement isolation plane identifier (in_app_mobile, web_kids_developer, web_companion, web_benchmark, social_13plus_lab, or kids_podcasts_dai). Mobile kids' apps are never pooled with web or 13+ social. Values: `in_app_mobile`, `web_benchmark`, `web_companion`, `web_kids_developer`. Non-empty: `100/100`.
  - `plane_label` (`string`): Human-readable measurement plane name corresponding to `plane`. Values: `In-App Mobile (Kids’ Apps)`, `Kids’ App Developer Websites`, `Kids’ Web & App Companion Sites`, `US Ad-Supported Web Benchmark`. Non-empty: `100/100`.
  - `remote_country` (`string`): ISO-3166 alpha-2 country code resolved offline via local GeoLite2/IP2Location LITE for the remote ad-tech server IP (blank when GeoIP database lacked country mapping for an IP block). Non-empty: `99/100`.
  - `remote_asn` (`string`): Autonomous System Number (ASN) of the remote ad-tech/CDN server network resolved offline. Non-empty: `100/100`.
  - `remote_asn_org` (`string`): Registered network organization owning `remote_asn` (e.g., Google LLC, Amazon.com, Cloudflare). Non-empty: `100/100`.
  - `transactions_observed` (`integer`): Count of HTTP/HTTPS ad-tech network transactions routed to this plane/ASN/country cell. Non-empty: `100/100`.
  - `distinct_targets` (`integer`): Number of distinct apps or web domains contributing observations to this aggregate row. Non-empty: `100/100`.

### 11. `kidadlens_frontier_deceptive_ux` — Deep Measurement Expansion — Deceptive Ad UX, Pop-Under & Layering Telemetry
- **Unit of analysis:** Plane / evidence-tier / UX-pattern / SDK aggregate (zero individual impression logs)
- **Rows:** `36` · **CSV:** `datasets/kidadlens_frontier_deceptive_ux.csv` (`sha256: 13c91bac83609fcccb434012170d88d1be514750b7eff4534a2047817183c087`) · **JSON:** `datasets/kidadlens_frontier_deceptive_ux.json` (`sha256: 92d90b1dff1b0564b83a029d0a707b67a0619eaa867c010e968c376fbb4de5c7`)
- **Columns:**
  - `plane` (`string`): Measurement isolation plane identifier (in_app_mobile, web_kids_developer, web_companion, web_benchmark, social_13plus_lab, or kids_podcasts_dai). Mobile kids' apps are never pooled with web or 13+ social. Values: `in_app_mobile`, `web_benchmark`, `web_companion`, `web_kids_developer`. Non-empty: `36/36`.
  - `plane_label` (`string`): Human-readable measurement plane name corresponding to `plane`. Values: `In-App Mobile (Kids’ Apps)`, `Kids’ App Developer Websites`, `Kids’ Web & App Companion Sites`, `US Ad-Supported Web Benchmark`. Non-empty: `36/36`.
  - `evidence_tier` (`string`): Evidentiary standard for the deceptive UX or social observation (`runtime_causal_verified`, `dom_geometry_verified`, `static_indicator`, `social:account-natural`, or `static_codebase`). Values: `dom_geometry_verified`, `runtime_causal_verified`, `static_indicator`. Non-empty: `36/36`.
  - `evidence_tier_label` (`string`): Plain-English label describing `evidence_tier`. Values: `Rendered DOM / view-tree verified`, `Runtime causally verified`, `Wire / SDK config indicator`. Non-empty: `36/36`.
  - `event_type` (`string`): Machine-readable deceptive UX mechanism (`ad_stacking_overlap`, `invisible_click_shield`, `microscopic_or_hidden_close`, `pixel_stuffing_ad_iframe`, `popunder_window_blur`, `backstack_activity_popunder`, `hidden_background_webview`, `zero_gesture_redirect`, `obscured_skip_button`, `mraid_custom_close_trap`, or `wasm_evasion_in_ad`). Non-empty: `36/36`.
  - `event_label` (`string`): Plain-English description of the deceptive UX mechanism. Non-empty: `36/36`.
  - `ad_sdk` (`string`): Attributed mobile SDK or web ad library associated with the deceptive UX event (`unknown` when injected via unattributed WebView/script). Non-empty: `36/36`.
  - `events_count` (`integer`): Deduplicated count of verified deceptive UX events in this plane/tier/event/SDK cell. Non-empty: `36/36`.
  - `distinct_targets` (`integer`): Number of distinct apps or web domains contributing observations to this aggregate row. Non-empty: `36/36`.

### 12. `kidadlens_podcast_dai_ledger` — Kids' Podcasts Dynamic Ad Insertion (DAI) Ledger
- **Unit of analysis:** Ranked US Kids & Family podcast show (isolated third measurement plane; Colorado residential egress)
- **Rows:** `350` · **CSV:** `datasets/kidadlens_podcast_dai_ledger.csv` (`sha256: 1e803bcc2eeb7e4ffaf70f8c78dd52ebf728050f902a065e51e764a2330adde5`) · **JSON:** `datasets/kidadlens_podcast_dai_ledger.json` (`sha256: 64ce3b4021da816e48b65a2c8b1743e11f8056b766d2a79e6f24843dcc386ddd`)
- **Columns:**
  - `apple_chart_rank` (`integer`): Apple Podcasts chart rank at catalog ingestion time (blank if unranked). Non-empty: `181/350`.
  - `show_id` (`string`): Canonical KidAdLens podcast show identifier. Non-empty: `350/350`.
  - `show_name` (`string`): Podcast title from Apple Podcasts catalog. Non-empty: `350/350`.
  - `artist` (`string`): Podcast publisher, network, or host listed in the RSS feed. Non-empty: `350/350`.
  - `audience_tier` (`string`): Podcast stratum: 'direct_kids' (dedicated children's podcasts; 0 high-harm adult ads) vs 'family_co_listen' (general-audience/co-listen benchmark stratum). Values: `direct_kids`, `family_co_listen`. Non-empty: `350/350`.
  - `primary_genre` (`string`): Primary Apple Podcasts genre (e.g., Kids & Family, Stories for Kids, True Crime, Daily News). Non-empty: `350/350`.
  - `feed_host` (`string`): Primary RSS hosting domain serving the podcast XML feed. Non-empty: `350/350`.
  - `pulls_count` (`integer`): Number of live episode audio pulls completed for this show from Colorado residential egress. Non-empty: `350/350`.
  - `episodes_transcribed` (`integer`): Number of pulled episodes transcribed via local ASR and screened for ad reads. Non-empty: `350/350`.
  - `dai_vendors` (`string`): Semicolon-separated dynamic ad insertion (DAI) intermediaries detected via HTTP redirect hops / host signatures. Non-empty: `322/350`.
  - `tracker_vendors` (`string`): Semicolon-separated podcast measurement/attribution tracker domains observed in redirect chains. Non-empty: `222/350`.
  - `hop_count_max` (`integer`): Maximum HTTP redirect hop depth observed fetching an episode MP3/M4A file for this show. Non-empty: `350/350`.
  - `dynamic_splice_confirmed` (`boolean`): Boolean indicating whether paired immediate re-pulls from Colorado produced cryptographic byte differences confirming live dynamic ad splicing. Non-empty: `350/350`.
  - `ads_txt_found` (`boolean`): Boolean indicating whether the publisher domain published a valid `ads.txt` file. Non-empty: `350/350`.
  - `ads_verified_count` (`integer`): Count of verified commercial ad clips extracted from this show's audited episodes. Non-empty: `350/350`.
  - `high_harm_count` (`integer`): Count of verified high-harm adult product ads (gambling, alcohol, Rx pharma/telehealth, mature) observed in this show's episodes (0 across all Direct Kids shows). Non-empty: `350/350`.
  - `last_pulled_utc` (`string`): ISO-8601 UTC timestamp of the most recent episode pull for this show. Non-empty: `347/350`.

### 13. `kidadlens_social_observations` — 13+ Social Platform Lab Observations (Instagram & TikTok)
- **Unit of analysis:** 13+ social platform aggregate summary (never mixed with mobile kids' app seals)
- **Rows:** `2` · **CSV:** `datasets/kidadlens_social_observations.csv` (`sha256: 124fe6487c44fe750462a268d4ba91c6909cb04294320934b238b416bdee5cd6`) · **JSON:** `datasets/kidadlens_social_observations.json` (`sha256: ac5c1b4916df1cd2ebd395d697de16c120e186817f95e94ae127aa746702a2db`)
- **Columns:**
  - `platform` (`string`): 13+ social media platform (`instagram` or `tiktok`; strictly isolated from under-13 kids' apps). Values: `instagram`, `tiktok`. Non-empty: `2/2`.
  - `label` (`string`): Display name of the 13+ social platform (`Instagram` or `TikTok`). Values: `Instagram`, `TikTok`. Non-empty: `2/2`.
  - `age_band` (`string`): Platform minimum account age band (`13+` for Instagram and TikTok; strictly isolated from under-13 kids' apps). Values: `13+`. Non-empty: `2/2`.
  - `status` (`string`): Current audit coverage status (`audited`, `cataloged`, `observations published`, or `code observations published; feed observation pending`). Non-empty: `2/2`.
  - `verified_ads_observed` (`integer`): Count of unique verified in-feed/Story ad placements captured on the 13+ social research account for this platform. Non-empty: `2/2`.
  - `code_findings_count` (`integer`): Count of verified static APK COPPA/privacy code findings for this 13+ social platform. Non-empty: `2/2`.
  - `platform_sessions` (`integer`): Number of live research-account capture sessions completed specifically on this platform (per-platform count; never pooled across platforms). Non-empty: `2/2`.
  - `platform_flows_scanned` (`integer`): Number of decrypted network flow rows scanned specifically on this platform (per-platform count). Non-empty: `2/2`.
  - `platform_frames_screened` (`integer`): Number of captured video/screen frames visually screened specifically on this platform (Instagram: 235; TikTok: 0 pending). Non-empty: `2/2`.
  - `generated_utc` (`string`): ISO-8601 UTC timestamp when this dataset snapshot was generated. Values: `2026-12-20T06:27:00Z`. Non-empty: `2/2`.

### 14. `kidadlens_podcast_ad_clips` — Kids' & Family Podcasts — Verified Audio Ad Clips
- **Unit of analysis:** Corroborated podcast audio ad clip (isolated audio plane)
- **Rows:** `645` · **CSV:** `datasets/kidadlens_podcast_ad_clips.csv` (`sha256: 3081a54dd7b4027153323414ac51e87bd9fc3d7292927d74534a6f52858886e7`) · **JSON:** `datasets/kidadlens_podcast_ad_clips.json` (`sha256: 45b8f1e32cb49ca725050ec13e51496984a05171e4956ae73c023e662ec47034`)
- **Columns:**
  - `card_id` (`string`): Unique deterministic identifier for the verified podcast audio ad clip (`podcard_*`). Non-empty: `645/645`.
  - `observed_utc` (`string`): ISO-8601 UTC timestamp when the episode or ad clip was pulled and verified. Non-empty: `645/645`.
  - `audience_tier` (`string`): Podcast stratum: 'direct_kids' (dedicated children's podcasts; 0 high-harm adult ads) vs 'family_co_listen' (general-audience/co-listen benchmark stratum). Values: `direct_kids`, `family_co_listen`. Non-empty: `645/645`.
  - `show_id` (`string`): Canonical KidAdLens podcast show identifier. Non-empty: `645/645`.
  - `show_name` (`string`): Podcast title from Apple Podcasts catalog. Non-empty: `645/645`.
  - `primary_genre` (`string`): Primary Apple Podcasts genre (e.g., Kids & Family, Stories for Kids, True Crime, Daily News). Non-empty: `645/645`.
  - `episode_title` (`string`): Title of the audited podcast episode. Non-empty: `645/645`.
  - `slot` (`string`): Ad insertion position inside the episode (`pre_roll` < 60s, `mid_roll` >= 60s, or `post_roll`). Values: `mid_roll`, `post_roll`, `pre_roll`. Non-empty: `645/645`.
  - `start_s` (`integer`): Start timestamp of the extracted ad clip in seconds from episode start. Non-empty: `645/645`.
  - `end_s` (`integer`): End timestamp of the extracted ad clip in seconds from episode start. Non-empty: `645/645`.
  - `advertiser` (`string`): Normalized sponsor or brand name identified in the audio ad read. Non-empty: `645/645`.
  - `category` (`string`): Canonical podcast ad category slug (`gambling_sweepstakes`, `alcohol_substances`, `pharma_telehealth`, `finance_credit`, `consumer_retail`, `kids_family_brand`, `media_promo`, `mature_entertainment`). Non-empty: `645/645`.
  - `child_appropriateness` (`string`): Child-appropriateness tier (`high_harm_adult`, `adult_general`, `family_general`, or `child_directed`). Values: `adult_general`, `child_directed`, `family_general`, `high_harm_adult`. Non-empty: `645/645`.
  - `dynamic_splice_confirmed` (`boolean`): Boolean indicating whether paired immediate re-pulls from Colorado produced cryptographic byte differences confirming live dynamic ad splicing. Non-empty: `645/645`.
  - `audio_clip_sha256` (`string`): Full 64-character SHA-256 cryptographic digest of the verified MP3 audio clip excerpt. Non-empty: `645/645`.

### 15. `kidadlens_social_ad_cards` — 13+ Social Platform Lab Observations — Ad Cards & Static Code Findings
- **Unit of analysis:** Unique observed 13+ social ad placement or static APK code finding
- **Rows:** `5` · **CSV:** `datasets/kidadlens_social_ad_cards.csv` (`sha256: 2bde8e4d7432b99afcdb14ee47378f998ad8dbec2291c750e1095a7f85a5a60d`) · **JSON:** `datasets/kidadlens_social_ad_cards.json` (`sha256: 9258257715c1549626e0737f8f7a9a2376b389bcedc6556a7426f90059ac1fe1`)
- **Columns:**
  - `record_type` (`string`): Row kind in the flat social table (`observed_ad_card` vs `static_code_finding`). Values: `observed_ad_card`, `static_code_finding`. Non-empty: `5/5`.
  - `record_id` (`string`): Unique card ID (`soccard_*`) or static code rule ID (`FP_KI00*`). Values: `FP_KI004_META_AN_NO_CHILD_FLAG`, `FP_KI005_TIKTOK_MINOR_TELEMETRY`, `soccard_2a98b8f4b61e12`, `soccard_99bc7aa1f6200f`, `soccard_e764244cca312c`. Non-empty: `5/5`.
  - `platform` (`string`): 13+ social media platform (`instagram` or `tiktok`). Values: `instagram`, `tiktok`. Non-empty: `5/5`.
  - `brand_or_rule` (`string`): Advertiser handle for `observed_ad_card` rows or plain-English code-finding title for `static_code_finding` rows. Non-empty: `5/5`.
  - `category_id` (`string`): Social ad plane harm category slug (`alcohol` for age-restricted alcohol ads; `other` for general-audience baseline ads). Values: `alcohol`, `coppa_static`, `other`. Non-empty: `5/5`.
  - `is_harm_restricted` (`boolean`): Boolean indicating whether this social placement promotes an age-restricted product or represents a COPPA static finding. Non-empty: `5/5`.
  - `evidence_tier` (`string`): Evidentiary standard for the deceptive UX or social observation (`runtime_causal_verified`, `dom_geometry_verified`, `static_indicator`, `social:account-natural`, or `static_codebase`). Values: `social:account-natural`, `static_codebase`. Non-empty: `5/5`.
  - `seen_at_utc` (`string`): ISO-8601 UTC timestamp when the social ad frame was captured (blank for static APK code findings). Values: `2026-12-20T00:36:07+00:00`, `2026-12-20T00:36:14+00:00`. Non-empty: `3/5`.
  - `image_path` (`string`): Relative path to the archived PNG/JPEG ad screenshot inside the public site (`img/social/...`). Non-empty: `3/5`.
