# KidAdLens Public Research Datasets — Codebook & Data Governance

- **Institution:** University of Colorado Boulder, College of Communication, Media, Design and Information (CMDI), Department of Advertising, Public Relations and Design (APRD)
- **Principal Investigator:** Dr. Chris J. Vargo · **Doctoral Researcher:** Md Shahedur Rahman
- **Updated (UTC):** 2026-12-20T08:18:31Z
- **Public Portal:** https://chrisjvargo.com/kidadlens/
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0). Non-binding ethical norm: cite CU Boulder CMDI and do not repurpose for child targeting.

## Data Scope & Privacy Boundary ("No Individual Impression Data")

No individual impression data are released. Like Pew Research Center's public-use files, KidAdLens withholds raw impression logs, device traces, and personally identifiable records—publishing only verified aggregate app-, creative-, network-, and auction-level datasets ready for independent replication.

- **What IS included:** App-level safety & COPPA privacy scorecards, creative-level verified findings, aggregate ad-network / ad-format CPM benchmarks, and supply-chain fault paths reproducible under our *Verify-It-or-Out* protocol.
- **What is NEVER released publicly:** Individual ad impression logs, raw packet captures, device identifiers, residential connection metadata, or unverified parent uploads.
- **Deeper Research Partnerships:** Scholars, journalists, and public-interest teams seeking access to richer longitudinal telemetry or cross-disciplinary collaborations may contact `kidadlens@colorado.edu` or review `who-we-are.html` and `api.html`.

## Sampling & Coverage Summary

- **Colorado 3-Tier Coverage Model:** Tier 1 (25,000+ Colorado installs, audited monthly), Tier 2 (active Colorado titles, audited quarterly and on version update), Tier 3 (long-tail monthly probability-proportional-to-size sample).
- **Current Measured Colorado Kids' App Exposure Coverage:** 87.03%
- **Verification Standard (Verify-It-or-Out):** Every harmful creative published in `kidadlens_verified_findings.csv` is byte-verified in controlled University of Colorado Boulder test runs and linked to its reproducible network delivery path.

## Dataset Files & Variable Definitions

1. **`kidadlens_verified_findings.csv` / `.json`** (560 rows)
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

4. **`kidadlens_coppa_network_paths.csv` / `.json`** (2006 rows)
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

1. **`kidadlens_verified_findings.csv` / `.json`** (560 rows) — Verified Inappropriate Ads in Kids' Games
2. **`kidadlens_app_store_scores.csv` / `.json`** (795 rows) — Google Play & Apple App Store Kids' App Ecosystem Scorecard
3. **`kidadlens_ad_economy_summary.csv` / `.json`** (15 rows) — Kids' Mobile Ad Economy — Real Auction CPM Benchmarks
4. **`kidadlens_economy_model_coefficients.csv` / `.json`** (19 rows) — Kids' Ad Economy Regression & Within-Target Fixed-Effects Model Coefficients
5. **`kidadlens_coppa_network_paths.csv` / `.json`** (2,006 rows) — COPPA Child-Safety Signal & Per-Ad Programmatic Supply Paths (IAB schain)
6. **`kidadlens_frontier_cpm_signals.csv` / `.json`** (10 rows) — Deep Measurement Expansion — Auction CPM by Plane & Child-Flag Posture
7. **`kidadlens_frontier_consent_rates.csv` / `.json`** (12 rows) — Deep Measurement Expansion — Multi-Hop Privacy & Consent Signal Rates
8. **`kidadlens_frontier_colorado_gpc.csv` / `.json`** (464 rows) — Deep Measurement Expansion — Colorado Universal Opt-Out (GPC) A/B Panel
9. **`kidadlens_frontier_identity_assertions.csv` / `.json`** (29 rows) — Deep Measurement Expansion — Unauthenticated Identity Assertions (AdCOM atype / mm)
10. **`kidadlens_frontier_adtech_asns.csv` / `.json`** (100 rows) — Deep Measurement Expansion — Ad-Tech Server Infrastructure (ASN & Country)
11. **`kidadlens_frontier_deceptive_ux.csv` / `.json`** (36 rows) — Deep Measurement Expansion — Deceptive Ad UX, Pop-Under & Layering Telemetry
12. **`kidadlens_podcast_dai_ledger.csv` / `.json`** (386 rows) — Kids' Podcasts Dynamic Ad Insertion (DAI) Ledger
13. **`kidadlens_social_observations.csv` / `.json`** (2 rows) — 13+ Social Platform Lab Observations (Instagram & TikTok)
14. **`kidadlens_podcast_ad_clips.csv` / `.json`** (706 rows) — Kids' & Family Podcasts — Verified Audio Ad Clips
15. **`kidadlens_social_ad_cards.csv` / `.json`** (6 rows) — 13+ Social Platform Lab Observations — Ad Cards & Static Code Findings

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
- **Release Version:** `v2026-12-20` · **Generated UTC:** `2026-12-20T08:18:31Z`
- **License:** Creative Commons Attribution 4.0 International (`CC BY 4.0`).
- **0–100 App Safety Score Equation (Piecewise):** When both subscores are measured, `Score = round(0.55 * Ad_Subscore + 0.45 * Privacy_Subscore)`. When only one audit lane has completed (e.g., privacy/SDK audit finished while live ad capture is in progress — 129/567 apps), `Score` falls back to that single available subscore and the missing subscore column stays blank (`null`). Hard safety ceilings (applied post-blend to reproduce 100% of all 567 scored apps): `Verified Safe` => `Score = 100` (`Ad = 100, Privacy = 100`); otherwise after `base = round(0.55*Ad + 0.45*Privacy)` (or single available subscore), `if bad > 0: Score = min(base, 26)` (`Ad = max(6, 26 - 6*bad)`); `elif wire_severe > 0 and (mid_severe > 0 or static_severe > 0): Score = min(base, 38)`; `elif wire_severe > 0: Score = min(base, 42)`; `elif any_coppa_finding: Score = min(base, 68)`; and all non-Verified-Safe apps satisfy `Score = min(Score, 88)`. Explicit `17+` / `Mature 17+` adult titles are excluded from kids' scorecards.
- **Safe Seal Criterion:** `>= 2,000` clean checks with `0` confirmed harmful creatives (Rule-of-Three 95% upper bound `p < 0.15%`) and `0` violations across all COPPA privacy-conduct gates (14 ad-clean apps currently held).

### 1. `kidadlens_verified_findings` — Verified Inappropriate Ads in Kids' Games
- **Unit of analysis:** Unique verified creative card (aggregate across apps; no raw impression logs)
- **Rows:** `560` · **CSV:** `datasets/kidadlens_verified_findings.csv` (`sha256: d1a058db9a4337b080962541991e1b6b2fc9f3d1f516525a47aacdba1d82240a`) · **JSON:** `datasets/kidadlens_verified_findings.json` (`sha256: de1afa11070b80b16c8b7e8d8c5ce486ba628982aedbb49fed5858688744df96`)
- **Columns:**
  - `card_id` (`string`): Unique deterministic identifier for the verified mobile ad creative finding (`virt_*` in-game capture or `prog_*` wire replay). Non-empty: `560/560`.
  - `known_issue_id` (`string`): Linked KidAdLens systemic failure investigation identifier (KI-001 through KI-006). Values: `KI-001`, `KI-002`, `KI-003`. Non-empty: `560/560`.
  - `brand` (`string`): Normalized advertiser brand name. Non-empty: `560/560`.
  - `advertiser_domain` (`string`): Observed advertiser landing domain (adomain), if declared. Non-empty: `409/560`.
  - `harm_domain` (`string`): Top-level harm bucket grouping (Gambling & Casinos, Alcohol & Substances, Loans & Crypto, Adult & Mature, or 13+ Social & Teen Media). Values: `13+ Social & Teen Media`, `Adult & Mature`, `Alcohol & Substances`, `Gambling & Casinos`, `Loans & Crypto`. Non-empty: `560/560`.
  - `category` (`string`): Human-readable mobile harm category label (e.g., `Sports Betting`, `Online Casino`, `Sweepstakes Casino`, `Alcohol`, `Social & Teen Media`). Non-empty: `560/560`.
  - `age_gate` (`string`): Minimum legal or store age restriction for the advertised product (21+, 18+, 17+, or 13+). Values: `13+`, `17+`, `18+`, `21+`. Non-empty: `560/560`.
  - `severity` (`string`): Severity level of the verified ad finding (`critical`, `high`, or `elevated`). Values: `critical`, `elevated`, `high`. Non-empty: `560/560`.
  - `apps_observed` (`string`): Semicolon-separated list of audited kids' apps where this creative was observed. Non-empty: `560/560`.
  - `store_ids` (`string`): Semicolon-separated store package/track IDs (`store_id`) matching `apps_observed`. Note on join scope: `kidadlens_app_store_scores.csv` covers the 795-app core Top-500 store-rank catalog (`31/67` verified-finding apps); the remaining `36/67` apps come from KidAdLens’s extended Colorado audit corpus outside the Top-500 store charts. Non-empty: `560/560`.
  - `platforms` (`string`): OS platform(s) where the creative was observed (android, ios, or android; ios). Values: `android`, `android; ios`, `ios`. Non-empty: `560/560`.
  - `store_age_ratings` (`string`): Official Google Play / Apple App Store age rating(s) of the affected app(s). Non-empty: `560/560`.
  - `ad_exchange` (`string`): Ad exchange or SSP serving the winning ad creative (e.g., AppLovin Exchange, Google, Unity Ads, Liftoff, Moloco). Values: `AppLovin Exchange`, `Google`, `Liftoff`, `Moloco`, `Unity Ads`. Non-empty: `560/560`.
  - `buyer_dsp` (`string`): Demand-side platform (DSP) buyer identified from wire bid responses or VAST/creative redirect chain, if declared. Non-empty: `537/560`.
  - `mediation_sdk` (`string`): Client-side ad mediation SDK observed on the handset wire (`AppLovin MAX v13`, `Google AdMob`, or `Unity LevelPlay`). Values: `AppLovin MAX v13`, `Google AdMob`, `Unity LevelPlay`. Non-empty: `547/560`.
  - `failure_mechanism` (`string`): Plain-English summary of where the child-safety guardrail broke (`SDK v13 removed child switch`, `Kids’ flag OFF · routed as adult`, `Child-safety flag missing`, or `Child mode ON · explicit ad still served`). Values: `Child mode ON · explicit ad still served`, `Child-safety flag missing`, `Kids’ flag OFF · routed as adult`, `SDK v13 removed child switch`. Non-empty: `560/560`.
  - `responsible_party_short` (`string`): Primary accountable mediation/exchange/app party identified in the COPPA signal trace. Non-empty: `560/560`.
  - `measured_cpm_usd` (`float`): Observed winning auction clearing price in USD per 1,000 views (CPM) for this finding, when priced on the wire. Non-empty: `500/560`.
  - `verification_channel` (`string`): Evidence tier: 'In-Game Capture' (rendered live inside a kids' app) vs 'Verified Scale Match' (SHA-256 byte-exact wire reproduction; lab-reproduced fill, not a real child screen impression). Values: `In-Game Capture`, `Verified Scale Match`. Non-empty: `560/560`.
  - `creative_sha256_prefix` (`string`): SHA-256 prefix of the byte-custodied creative media file. Non-empty: `560/560`.

### 2. `kidadlens_app_store_scores` — Google Play & Apple App Store Kids' App Ecosystem Scorecard
- **Unit of analysis:** Mobile application (aggregate scores; unscored apps explicitly marked 'unscored')
- **Rows:** `795` · **CSV:** `datasets/kidadlens_app_store_scores.csv` (`sha256: d66d64616fed359f5d181c19c544ac5b6c36c9c06dce0ee9dfb36727c190658a`) · **JSON:** `datasets/kidadlens_app_store_scores.json` (`sha256: e636e1e1b9c0223a63eb25c2febdf8fcf8ccf4b7cb9b946130409164b2efc0b6`)
- **Columns:**
  - `platform` (`string`): Mobile app store platform (`android` for Google Play or `ios` for Apple App Store). Values: `android`, `ios`. Non-empty: `795/795`.
  - `store_id` (`string`): Native Google Play package name or Apple App Store numeric track ID / bundle ID. Non-empty: `795/795`.
  - `app_name` (`string`): Public store title of the audited app. Non-empty: `795/795`.
  - `developer` (`string`): App developer or publisher name listed on Google Play or Apple App Store. Non-empty: `666/795`.
  - `store_rank` (`integer`): Rank position of the app within its platform's 500-app discovery chart (`1`–`500`). Non-empty: `795/795`.
  - `age_rating` (`string`): Official store age/content rating listed on Google Play or Apple App Store (e.g., Everyone, E10+, 4+, 9+, 12+, Teen; explicit 17+ excluded). Values: `12+`, `4+`, `9+`, `E10+`, `Everyone`, `Kids`, `Teen`. Non-empty: `795/795`.
  - `genre` (`string`): Primary store category or genre listed on Google Play / Apple App Store. Non-empty: `666/795`.
  - `audience_reach` (`integer`): Empirical store reach metric in store-native units: Google Play install estimate (Android) vs Apple App Store public rating count (iOS). Never pool raw across stores. Non-empty: `795/795`.
  - `co_reach_weight` (`string`): Aggregate co reach weight exported from verified KidAdLens snapshot. Non-empty: `0/795`.
  - `audience_label` (`string`): Formatted human-readable store reach label (e.g., '379M+ installs' on Android or '24.8K ratings' on iOS). Non-empty: `795/795`.
  - `ad_sdks_detected` (`integer`): Number of distinct third-party advertising/tracking SDKs identified in the app binary. Non-empty: `795/795`.
  - `combined_score_0_100` (`integer`): Overall 0–100 safety score: `round(0.55 * creative_safety_score + 0.45 * coppa_privacy_score)` when both subscores exist; falls back to the single available subscore while the other audit lane is in progress (blank when unscored). Non-empty: `567/795`.
  - `creative_safety_score` (`integer`): 0–100 ad-creative safety subscore (`max(6, 26 - 6*bad)` if any harmful ad caught; 100 if Verified Safe; blank if ad-creative audit pending — 129/567 scored apps currently score on privacy lane alone). Non-empty: `438/795`.
  - `coppa_privacy_score` (`integer`): 0–100 COPPA & child-privacy subscore (100 if Verified Safe; <=68 if any verified COPPA/privacy finding; blank if privacy audit pending). Non-empty: `567/795`.
  - `safety_tier` (`string`): Categorical safety tier (`verified_safe` >=90 + 2,000+ clean checks + 0 COPPA flags, `clean_so_far` 70-89, `caution` 45-69, `critical` <45 or any verified harmful ad, `unscored` pending). Values: `caution`, `clean_so_far`, `critical`, `unscored`, `verified_safe`. Non-empty: `795/795`.
  - `creatives_reviewed_aggregate` (`integer`): Total ad creatives and clean screen checks inspected for this app across audit sessions. Non-empty: `795/795`.
  - `verified_harmful_creatives` (`integer`): Count of byte-verified harmful/inappropriate creatives confirmed on this app. Non-empty: `795/795`.
  - `graduated_verified_safe` (`boolean`): Boolean indicating whether the app passed both Verified Safe certification gates (>=2,000 clean checks + 0 COPPA flags). Non-empty: `795/795`.
  - `ad_clean_graduated` (`boolean`): Boolean (`true`/`false`) indicating whether the app passed the 2,000+ clean-ad graduation gate (`21` apps inside this 795-app core store catalog = `8` Verified Safe + `13` held on COPPA/privacy; `1` additional held app sits in the extended 1,213-app Colorado corpus = `22` total). Non-empty: `795/795`.
  - `held_reason` (`string`): Plain-English reason why a non-Verified-Safe app did not receive the Safe Seal (empty for Verified Safe or unscored apps). Values: `COPPA/privacy failure`, `Confirmed harmful ad`, `Flagged ads under lab review`. Non-empty: `388/795`.
  - `coppa_findings_count` (`integer`): Count of active COPPA/privacy findings on this app (used in post-blend score ceiling `<= 68`). Non-empty: `795/795`.
  - `has_wire_severe_coppa` (`boolean`): Boolean (`true`/`false`) indicating wire-verified severe COPPA violation (`<= 42` ceiling alone; `<= 38` if paired with secondary finding). Non-empty: `795/795`.
  - `has_secondary_coppa` (`boolean`): Boolean (`true`/`false`) indicating mid-tier/static COPPA violation (triggers `<= 38` ceiling when paired with `has_wire_severe_coppa`). Non-empty: `795/795`.
  - `status_summary` (`string`): Concise one-line plain-English audit summary for this app. Non-empty: `795/795`.

### 3. `kidadlens_ad_economy_summary` — Kids' Mobile Ad Economy — Real Auction CPM Benchmarks
- **Unit of analysis:** Network / ad-format aggregate (no individual auction or impression rows)
- **Rows:** `15` · **CSV:** `datasets/kidadlens_ad_economy_summary.csv` (`sha256: 32fdb2c54bf56b3b4bb3fe5c4a1941e305feb140c5d748c3722b91f3c15e8497`) · **JSON:** `datasets/kidadlens_ad_economy_summary.json` (`sha256: 733d272c27b0df9e2db97858b585f27515ef781605b3b03eed72b374f395c912`)
- **Columns:**
  - `dimension` (`string`): Summary table dimension in `kidadlens_ad_economy_summary.csv` (`benchmark_summary`, `ad_network`, or `ad_format`). Values: `ad_format`, `ad_network`, `benchmark_summary`. Non-empty: `15/15`.
  - `group_label` (`string`): Name of the benchmark metric, ad network, or ad format summarized in this economy row. Non-empty: `15/15`.
  - `child_safe_network` (`boolean`): Boolean indicating whether the network is a dedicated COPPA-safe contextual kids' ad network (SuperAwesome). Non-empty: `11/15`.
  - `real_bids_analyzed` (`integer`): Number of real winning auction bids analyzed (static waterfall floors strictly excluded). Non-empty: `15/15`.
  - `avg_cpm_usd` (`float`): Arithmetic mean winning auction bid in USD per 1,000 impressions (CPM) across `real_bids_analyzed`. Non-empty: `14/15`.
  - `median_cpm_usd` (`float`): Median (50th percentile) winning auction bid in USD CPM. Non-empty: `13/15`.
  - `max_cpm_usd` (`float`): Maximum observed winning auction bid in USD CPM in this segment. Non-empty: `12/15`.

### 4. `kidadlens_economy_model_coefficients` — Kids' Ad Economy Regression & Within-Target Fixed-Effects Model Coefficients
- **Unit of analysis:** Fitted model parameter row
- **Rows:** `19` · **CSV:** `datasets/kidadlens_economy_model_coefficients.csv` (`sha256: 0d50ccb48700106ca82d4a2652970238e7751d0cd1c3af48980f956835bd0ba6`) · **JSON:** `datasets/kidadlens_economy_model_coefficients.json` (`sha256: 317c5cfaa9970983b055c512a91607a052a15cdb29ba7c6bb0883f958721d141`)
- **Columns:**
  - `model_id` (`string`): Model specification identifier (`mobile_log_ols_v1` unpenalized log(CPM) OLS or `within_target_fe_<plane>_v1` within-target fixed-effects log(CPM)). Values: `mobile_log_ols_v1`, `within_target_fe_in_app_mobile_v1`, `within_target_fe_web_benchmark_v1`, `within_target_fe_web_companion_v1`. Non-empty: `19/19`.
  - `plane` (`string`): Strictly isolated measurement plane (`in_app_mobile`, `web_companion`, or `web_benchmark`). Values: `in_app_mobile`, `web_benchmark`, `web_companion`. Non-empty: `19/19`.
  - `n_obs` (`integer`): Number of clearing auction bids included in the fitted model. Non-empty: `19/19`.
  - `n_clusters` (`integer`): Number of target clusters (`G`); models with `G < 20` carry an explicit small-cluster wild-bootstrap caveat. Non-empty: `19/19`.
  - `term` (`string`): Regression covariate or fixed-effects indicator name. Non-empty: `19/19`.
  - `term_label` (`string`): Plain-English label for the model parameter. Non-empty: `19/19`.
  - `estimate_log_scale` (`float`): Estimated regression coefficient on natural `log(CPM)` scale (`exp(beta)` is the exact multiplicative CPM ratio). Non-empty: `19/19`.
  - `se` (`float`): Target-clustered standard error (`blank` for L2-regularized Ridge where asymptotic OLS SEs are not applicable). Non-empty: `19/19`.
  - `t_stat` (`float`): Cluster-robust t-statistic (`within_target_fe_*` models). Non-empty: `19/19`.
  - `p_value` (`float`): Two-sided p-value (`within_target_fe_*` models). Non-empty: `19/19`.
  - `pct_effect_or_pred_cpm` (`string`): Exact `100*(exp(beta)-1)%` percentage effect for `log(CPM)` FE models, or exact `expm1(intercept + beta)` predicted marginal USD CPM for `log1p(CPM)` Ridge models. Non-empty: `19/19`.
  - `ci95_low_pct` (`float`): Lower bound of 95% confidence interval on percentage effect (`within_target_fe_*` models). Non-empty: `19/19`.
  - `ci95_high_pct` (`float`): Upper bound of 95% confidence interval on percentage effect (`within_target_fe_*` models). Non-empty: `19/19`.
  - `model_notes` (`string`): Model specification details, Subway Surfers sample-concentration note, or small-cluster (`G`) caveat. Non-empty: `19/19`.

### 5. `kidadlens_coppa_network_paths` — COPPA Child-Safety Signal & Per-Ad Programmatic Supply Paths (IAB schain)
- **Unit of analysis:** Unique verified delivery path (aggregate occurrence count; no individual session logs)
- **Rows:** `2006` · **CSV:** `datasets/kidadlens_coppa_network_paths.csv` (`sha256: 39a18498ddf6748853f1540821fe388a051a8553575755dd14298150983ffb6b`) · **JSON:** `datasets/kidadlens_coppa_network_paths.json` (`sha256: 604b6150fa3e77365b8c52e1eceefe3d3aaee1a24c3c4a40283a171a9726ffbd`)
- **Columns:**
  - `chain_id` (`string`): Unique deterministic identifier for a reconstructed COPPA signal & ad-delivery supply chain. Non-empty: `2006/2006`.
  - `known_issue_id` (`string`): Linked KidAdLens systemic failure investigation identifier (KI-001 through KI-006). Values: `KI-001`, `KI-002`, `KI-003`. Non-empty: `2006/2006`.
  - `app_name` (`string`): Public store title of the audited app. Non-empty: `2006/2006`.
  - `platform` (`string`): Operating system store platform (`android` for Google Play, `ios` for Apple App Store, or social platform `instagram`/`tiktok`). Values: `android`, `ios`. Non-empty: `2006/2006`.
  - `developer_domain` (`string`): Publisher website domain hosting `app-ads.txt` (used to verify authorized digital sellers). Non-empty: `2006/2006`.
  - `brand` (`string`): Normalized advertiser brand name. Non-empty: `2006/2006`.
  - `harm_group` (`string`): Display harm bucket (`Gambling & Casino`, `Loans & Crypto`, or `Adult & 13+`) aggregated from `reconciled_cards.json` 5-domain taxonomy (`gambling`, `financial`, `substances`/`mature`/`social`). Values: `Adult & 13+`, `Gambling & Casino`, `Loans & Crypto`. Non-empty: `2006/2006`.
  - `category` (`string`): Human-readable mobile harm category label for the ad creative delivered on this supply-chain path. Non-empty: `2006/2006`.
  - `fault_class` (`string`): Canonical COPPA signal fault classification (`ignored_by_exchange_dsp`, `false_flag_and_mediation_override`, or `false_or_missing_flag_by_app`). Values: `false_flag_and_mediation_override`, `false_or_missing_flag_by_app`, `ignored_by_exchange_dsp`. Non-empty: `2006/2006`.
  - `fault_label` (`string`): Human-readable COPPA signal fault classification label. Non-empty: `2006/2006`.
  - `measured_cpm_usd` (`float`): Observed winning auction clearing price in USD per 1,000 views (CPM) for this finding, when priced on the wire. Non-empty: `1816/2006`.
  - `confirmed_occurrences_aggregate` (`integer`): Total count of verified wire or lab-reproduced deliveries observed on this supply-chain path. Non-empty: `2006/2006`.
  - `verification_channel` (`string`): Evidence tier: 'In-Game Capture' (rendered live inside a kids' app) vs 'Verified Scale Match' (SHA-256 byte-exact wire reproduction; lab-reproduced fill, not a real child screen impression). Values: `In-Game Capture`, `Verified Scale Match`. Non-empty: `2006/2006`.
  - `supply_chain_route` (`string`): Arrow-delimited supply path from mediation SDK through exchange and DSP to advertiser brand. Non-empty: `2006/2006`.
  - `app_ads_txt_verified` (`boolean`): Boolean indicating whether the publisher's public `app-ads.txt` authorized the observed seller account ID. Non-empty: `2006/2006`.
  - `direct_seller_id` (`string`): Publisher seller account ID declared in `app-ads.txt` / exchange `sellers.json`. Non-empty: `1998/2006`.
  - `seller_relationship` (`string`): Authorized relationship declared in `app-ads.txt` (`DIRECT` vs `RESELLER`). Values: `DIRECT`, `RESELLER`. Non-empty: `1998/2006`.
  - `sellers_json_verified` (`boolean`): Boolean indicating whether the exchange's public `sellers.json` directory listed the observed seller ID. Non-empty: `2006/2006`.
  - `legal_seller_name` (`string`): Publisher/intermediary legal entity name from public IAB `sellers.json` (blank when the seller entry is flagged `is_confidential=1` in the exchange's `sellers.json`). Non-empty: `1527/2006`.
  - `buyer_type` (`string`): Observed demand buyer role on the supply chain (`third_party_dsp`, `first_party_direct`, or `s2s_opaque`). Values: `first_party_direct`, `s2s_opaque`, `third_party_dsp`. Non-empty: `2006/2006`.
  - `dsp_seat_id` (`integer`): Exchange-assigned bidder or seat identifier observed in wire auction metadata (an exchange bidder ID may appear across multiple seat aliases). Non-empty: `1723/2006`.
  - `creative_id` (`string`): SHA-256 creative hash prefix or creative key linking to the delivered ad asset (join to findings via `card_id` or `creative_sha256_prefix`). Non-empty: `1975/2006`.
  - `ad_unit_id` (`string`): Publisher ad-unit placement identifier observed on the wire request, if present. Non-empty: `1976/2006`.
  - `cdn_hosts` (`string`): Semicolon-separated CDN hostnames delivering the ad creative media bytes. Non-empty: `2006/2006`.
  - `tracker_hosts` (`string`): Semicolon-separated third-party tracking/measurement hostnames observed in the ad delivery chain. Non-empty: `24/2006`.
  - `iab_schain_complete` (`integer`): Boolean indicating whether the exchange/SDK emitted a complete literal OpenRTB `source.ext.schain` object on the handset wire (0/2,006 on live wire; reconstructed via `app-ads.txt` + `sellers.json`). Non-empty: `2006/2006`.
  - `schain_nodes_json` (`string`): Reconstructed OpenRTB SupplyChain nodes inferred from wire bid traces, developer app-ads.txt, and exchange sellers.json (literal wire source.ext.schain is 0/2,006 on handset wire). Non-empty: `2006/2006`.

### 6. `kidadlens_frontier_cpm_signals` — Deep Measurement Expansion — Auction CPM by Plane & Child-Flag Posture
- **Unit of analysis:** Plane / signal-posture aggregate (no individual bid logs)
- **Rows:** `10` · **CSV:** `datasets/kidadlens_frontier_cpm_signals.csv` (`sha256: 401deb3b5d069c610d95458c18d043089491d332806b645ac4346bd26d4376ff`) · **JSON:** `datasets/kidadlens_frontier_cpm_signals.json` (`sha256: 74ac558f165249255221a8409b9b4afe0f73071fb3d104a6f04975883f2d556e`)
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
- **Rows:** `12` · **CSV:** `datasets/kidadlens_frontier_consent_rates.csv` (`sha256: 429076424196b06f0a44b83344dfaac356e131a3b040196c75804a3b26dfa182`) · **JSON:** `datasets/kidadlens_frontier_consent_rates.json` (`sha256: 5e5a47e7133d8547fb657730d1ceaf25f1a8891565ba9d75986b84fd518903a8`)
- **Columns:**
  - `plane` (`string`): Measurement isolation plane identifier (in_app_mobile, web_kids_developer, web_companion, web_benchmark, social_13plus_lab, or kids_podcasts_dai). Mobile kids' apps are never pooled with web or 13+ social. Values: `in_app_mobile`, `web_benchmark`, `web_companion`, `web_kids_developer`. Non-empty: `12/12`.
  - `gdpr_signal_posture` (`string`): Observed multi-hop GDPR/TCF/GPP/US-Privacy consent signal state on blank, banner-ignoring probes. Values: `gdpr_0`, `gdpr_1_no_tcstring`, `no_signal`. Non-empty: `12/12`.
  - `requests_observed` (`integer`): Total ad-tech network requests observed with this consent signal posture. Non-empty: `12/12`.
  - `share_pct` (`float`): Percentage share of requests within the same `plane` (0–100%). Non-empty: `12/12`.

### 8. `kidadlens_frontier_colorado_gpc` — Deep Measurement Expansion — Colorado Universal Opt-Out (GPC) A/B Panel
- **Unit of analysis:** Domain-level paired A/B aggregate (no cookies or IDs published)
- **Rows:** `464` · **CSV:** `datasets/kidadlens_frontier_colorado_gpc.csv` (`sha256: 3e7207e8a835f871de8f6ea9536c1d7670b54e745fc6257549a8911492e63d4a`) · **JSON:** `datasets/kidadlens_frontier_colorado_gpc.json` (`sha256: 76400cb6adb5db24ff3607dc4847cb1916b41f7d441fb3fae42e3e5141cd1456`)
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
- **Rows:** `29` · **CSV:** `datasets/kidadlens_frontier_identity_assertions.csv` (`sha256: 929bf2180414028f80abee4e762288864ac5e912a161c9f492faa12854de2768`) · **JSON:** `datasets/kidadlens_frontier_identity_assertions.json` (`sha256: edba8668319588b25ea4f43a284c87d3369fbceba0112096a832b1889e33bfc8`)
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
- **Rows:** `100` · **CSV:** `datasets/kidadlens_frontier_adtech_asns.csv` (`sha256: 20d475988375f12407c593b4c531ebc1e6e0cba51f27fcecb1a1ae21474517cd`) · **JSON:** `datasets/kidadlens_frontier_adtech_asns.json` (`sha256: 547075eb17e694bc06d620c03a088d27f8c5215597c4976382d6fc8c518d2264`)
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
- **Rows:** `36` · **CSV:** `datasets/kidadlens_frontier_deceptive_ux.csv` (`sha256: d431071567cc03cc474d34d1d92d11c5f722dd3e47ba890f818d55ff4dae09c1`) · **JSON:** `datasets/kidadlens_frontier_deceptive_ux.json` (`sha256: 1c534408348707fb0e9f3f2982671a10787b196cdc51c9e7e6a58ff8c9d913f2`)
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
- **Rows:** `386` · **CSV:** `datasets/kidadlens_podcast_dai_ledger.csv` (`sha256: 12b2e847ddfba900e7b6e57fa1bad151757231bf65c228e0fba6789cdffec090`) · **JSON:** `datasets/kidadlens_podcast_dai_ledger.json` (`sha256: 7a06b6cda2f982c2d57c1f5dccc6db06ed86ad48b5e1a6c20a4c9301cf8b4323`)
- **Columns:**
  - `apple_chart_rank` (`integer`): Apple Podcasts chart rank at catalog ingestion time (blank if unranked). Non-empty: `197/386`.
  - `show_id` (`string`): Canonical KidAdLens podcast show identifier. Non-empty: `386/386`.
  - `show_name` (`string`): Podcast title from Apple Podcasts catalog. Non-empty: `386/386`.
  - `artist` (`string`): Podcast publisher, network, or host listed in the RSS feed. Non-empty: `386/386`.
  - `audience_tier` (`string`): Podcast stratum: 'direct_kids' (dedicated children's podcasts; 0 high-harm adult ads) vs 'family_co_listen' (general-audience/co-listen benchmark stratum). Values: `direct_kids`, `family_co_listen`. Non-empty: `386/386`.
  - `primary_genre` (`string`): Primary Apple Podcasts genre (e.g., Kids & Family, Stories for Kids, True Crime, Daily News). Non-empty: `386/386`.
  - `feed_host` (`string`): Primary RSS hosting domain serving the podcast XML feed. Non-empty: `386/386`.
  - `pulls_count` (`integer`): Number of live episode audio pulls completed for this show from Colorado residential egress. Non-empty: `386/386`.
  - `episodes_transcribed` (`integer`): Number of pulled episodes transcribed via local ASR and screened for ad reads. Non-empty: `386/386`.
  - `dai_vendors` (`string`): Semicolon-separated dynamic ad insertion (DAI) intermediaries detected via HTTP redirect hops / host signatures. Non-empty: `350/386`.
  - `tracker_vendors` (`string`): Semicolon-separated podcast measurement/attribution tracker domains observed in redirect chains. Non-empty: `244/386`.
  - `hop_count_max` (`integer`): Maximum HTTP redirect hop depth observed fetching an episode MP3/M4A file for this show. Non-empty: `386/386`.
  - `dynamic_splice_confirmed` (`boolean`): Boolean indicating whether paired immediate re-pulls from Colorado produced cryptographic byte differences confirming live dynamic ad splicing. Non-empty: `386/386`.
  - `ads_txt_found` (`boolean`): Boolean indicating whether the publisher domain published a valid `ads.txt` file. Non-empty: `386/386`.
  - `ads_verified_count` (`integer`): Count of verified commercial ad clips extracted from this show's audited episodes. Non-empty: `386/386`.
  - `high_harm_count` (`integer`): Count of verified high-harm adult product ads (gambling, alcohol, Rx pharma/telehealth, mature) observed in this show's episodes (0 across all Direct Kids shows). Non-empty: `386/386`.
  - `last_pulled_utc` (`string`): ISO-8601 UTC timestamp of the most recent episode pull for this show. Non-empty: `383/386`.

### 13. `kidadlens_social_observations` — 13+ Social Platform Lab Observations (Instagram & TikTok)
- **Unit of analysis:** 13+ social platform aggregate summary (never mixed with mobile kids' app seals)
- **Rows:** `2` · **CSV:** `datasets/kidadlens_social_observations.csv` (`sha256: dcad18ccea5b635fb7556381969833908962744aeb7e8f533edd272fe771481b`) · **JSON:** `datasets/kidadlens_social_observations.json` (`sha256: 7681df920d62a6ebb7cddc742c1c411af5f9d7a0d0bb84e09055b2a537cfca6a`)
- **Columns:**
  - `platform` (`string`): 13+ social media platform (`instagram` or `tiktok`; strictly isolated from under-13 kids' apps). Values: `instagram`, `tiktok`. Non-empty: `2/2`.
  - `label` (`string`): Display name of the 13+ social platform (`Instagram` or `TikTok`). Values: `Instagram`, `TikTok`. Non-empty: `2/2`.
  - `age_band` (`string`): Platform minimum account age band (`13+` for Instagram and TikTok; strictly isolated from under-13 kids' apps). Values: `13+`. Non-empty: `2/2`.
  - `status` (`string`): Current audit coverage status (`audited`, `cataloged`, `observations published`, or `code observations published; feed observation pending`). Non-empty: `2/2`.
  - `verified_ads_observed` (`integer`): Count of unique verified in-feed/Story ad placements captured on the 13+ social research account for this platform. Non-empty: `2/2`.
  - `code_findings_count` (`integer`): Count of verified static APK COPPA/privacy code findings for this 13+ social platform. Non-empty: `2/2`.
  - `platform_sessions` (`integer`): Number of live research-account capture sessions completed specifically on this platform (per-platform count; never pooled across platforms). Non-empty: `2/2`.
  - `platform_flows_scanned` (`integer`): Number of decrypted network flow rows scanned specifically on this platform (per-platform count). Non-empty: `2/2`.
  - `platform_frames_screened` (`integer`): Number of captured video/screen frames visually screened specifically on this platform (per-platform count). Non-empty: `2/2`.
  - `generated_utc` (`string`): ISO-8601 UTC timestamp when this dataset snapshot was generated. Values: `2026-12-20T07:57:23Z`. Non-empty: `2/2`.

### 14. `kidadlens_podcast_ad_clips` — Kids' & Family Podcasts — Verified Audio Ad Clips
- **Unit of analysis:** Corroborated podcast audio ad clip (isolated audio plane)
- **Rows:** `706` · **CSV:** `datasets/kidadlens_podcast_ad_clips.csv` (`sha256: cebfb1e877b321daa4a062c3015b6f6141cdbf926a81f5cdb6a096329aeda281`) · **JSON:** `datasets/kidadlens_podcast_ad_clips.json` (`sha256: ce9bcdcfdad43c24d371100165adae418802debeaeca2d5b1e973d1860b0d63a`)
- **Columns:**
  - `card_id` (`string`): Unique deterministic identifier for the verified podcast audio ad clip (`podcard_*`). Non-empty: `706/706`.
  - `observed_utc` (`string`): ISO-8601 UTC timestamp when the episode or ad clip was pulled and verified. Non-empty: `706/706`.
  - `audience_tier` (`string`): Podcast stratum: 'direct_kids' (dedicated children's podcasts; 0 high-harm adult ads) vs 'family_co_listen' (general-audience/co-listen benchmark stratum). Values: `direct_kids`, `family_co_listen`. Non-empty: `706/706`.
  - `show_id` (`string`): Canonical KidAdLens podcast show identifier. Non-empty: `706/706`.
  - `show_name` (`string`): Podcast title from Apple Podcasts catalog. Non-empty: `706/706`.
  - `primary_genre` (`string`): Primary Apple Podcasts genre (e.g., Kids & Family, Stories for Kids, True Crime, Daily News). Non-empty: `706/706`.
  - `episode_title` (`string`): Title of the audited podcast episode. Non-empty: `706/706`.
  - `slot` (`string`): Ad insertion position inside the episode (`pre_roll` < 60s, `mid_roll` >= 60s, or `post_roll`). Values: `mid_roll`, `post_roll`, `pre_roll`. Non-empty: `706/706`.
  - `start_s` (`integer`): Start timestamp of the extracted ad clip in seconds from episode start. Non-empty: `706/706`.
  - `end_s` (`integer`): End timestamp of the extracted ad clip in seconds from episode start. Non-empty: `706/706`.
  - `advertiser` (`string`): Normalized sponsor or brand name identified in the audio ad read. Non-empty: `706/706`.
  - `category` (`string`): Canonical podcast ad category slug (`gambling_sweepstakes`, `alcohol_substances`, `pharma_telehealth`, `finance_banking`, `finance_credit`, `consumer_retail`, `kids_family_brand`, `media_promo`, `mature_entertainment`). Decision rule: `gambling_sweepstakes`, `alcohol_substances`, and Rx/telehealth/adult-restricted `pharma_telehealth` or `mature_entertainment` clips on co-listen shows are coded `high_harm_adult`; OTC/routine parent services on Direct Kids shows are coded `adult_general`. Non-empty: `706/706`.
  - `child_appropriateness` (`string`): Child-appropriateness tier (`high_harm_adult`, `adult_general`, `family_general`, or `child_directed`). Values: `adult_general`, `child_directed`, `family_general`, `high_harm_adult`. Non-empty: `706/706`.
  - `dynamic_splice_confirmed` (`boolean`): Boolean indicating whether paired immediate re-pulls from Colorado produced cryptographic byte differences confirming live dynamic ad splicing. Non-empty: `706/706`.
  - `audio_clip_sha256` (`string`): Full 64-character SHA-256 cryptographic digest of the verified MP3 audio clip excerpt. Non-empty: `706/706`.

### 15. `kidadlens_social_ad_cards` — 13+ Social Platform Lab Observations — Ad Cards & Static Code Findings
- **Unit of analysis:** Unique observed 13+ social ad placement or static APK code finding
- **Rows:** `6` · **CSV:** `datasets/kidadlens_social_ad_cards.csv` (`sha256: be943f8bef4a43d511fea621bb070d0fef22e9097113f0948d4074c7d69ef120`) · **JSON:** `datasets/kidadlens_social_ad_cards.json` (`sha256: 946ebfcbc16365c09cc973de4adb25a8954151224513d03a80775d0d43e05101`)
- **Columns:**
  - `record_type` (`string`): Row kind in the flat social table (`observed_ad_card` vs `static_code_finding`). Values: `observed_ad_card`, `static_code_finding`. Non-empty: `6/6`.
  - `record_id` (`string`): Unique card ID (`soccard_*`) or static code rule ID (`FP_KI00*`). Values: `SOC_001_META_AN_NO_CHILD_FLAG`, `SOC_002_TIKTOK_MINOR_TELEMETRY`, `soccard_2a98b8f4b61e12`, `soccard_99bc7aa1f6200f`, `soccard_d8f37d6e783e4d`, `soccard_e764244cca312c`. Non-empty: `6/6`.
  - `platform` (`string`): 13+ social media platform (`instagram` or `tiktok`). Values: `instagram`, `tiktok`. Non-empty: `6/6`.
  - `brand_or_rule` (`string`): Advertiser handle for `observed_ad_card` rows or plain-English code-finding title for `static_code_finding` rows. Non-empty: `6/6`.
  - `category_id` (`string`): Social ad plane harm/finding slug (`alcohol` for age-restricted alcohol ads; `other` for general-audience baseline ads; `coppa_static` for static APK/SDK privacy code findings). Values: `alcohol`, `coppa_static`, `other`. Non-empty: `6/6`.
  - `is_harm_restricted` (`boolean`): Boolean indicating whether this social placement promotes an age-restricted product or represents a COPPA static finding. Non-empty: `6/6`.
  - `evidence_tier` (`string`): Evidentiary standard for the deceptive UX or social observation (`runtime_causal_verified`, `dom_geometry_verified`, `static_indicator`, `social:account-natural`, or `static_codebase`). Values: `social:account-natural`, `static_codebase`. Non-empty: `6/6`.
  - `seen_at_utc` (`string`): ISO-8601 UTC timestamp when the social ad frame was captured (blank for static APK code findings). Values: `2026-12-20T00:36:07+00:00`, `2026-12-20T00:36:14+00:00`, `2026-12-20T04:41:01+00:00`. Non-empty: `4/6`.
  - `image_path` (`string`): Relative path to the archived PNG/JPEG ad screenshot inside the public site (`img/social/...`). Non-empty: `4/6`.
