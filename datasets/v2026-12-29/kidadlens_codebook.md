# KidAdLens Public Research Datasets — Codebook & Data Governance

- **Institution:** University of Colorado Boulder, College of Communication, Media, Design and Information (CMDI), Department of Advertising, Public Relations and Design (APRD)
- **Principal Investigator:** Dr. Chris J. Vargo · **Doctoral Researcher:** Md Shahedur Rahman
- **Updated (UTC):** 2026-12-30T16:55:28Z
- **Public Portal:** https://chrisjvargo.com/kidadlens/
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0). Non-binding ethical norm: cite CU Boulder CMDI and do not repurpose for child targeting.

## Data Scope & Privacy Boundary ("No Individual Impression Data")

No individual impression data are released. Like Pew Research Center's public-use files, KidAdLens withholds raw impression logs, device traces, and personally identifiable records—publishing only verified aggregate app-, creative-, network-, and auction-level datasets ready for independent replication.

- **What IS included:** App-level safety & COPPA privacy scorecards, creative-level verified findings, aggregate ad-network / ad-format CPM benchmarks, and supply-chain fault paths reproducible under our *Verify-It-or-Out* protocol.
- **What is NEVER released publicly:** Individual ad impression logs, raw packet captures, device identifiers, residential connection metadata, or unverified parent uploads.
- **Deeper Research Partnerships:** Scholars, journalists, and public-interest teams seeking access to richer longitudinal telemetry or cross-disciplinary collaborations may contact `kidadlens@colorado.edu` or review `who-we-are.html` and `api.html`.

## Sampling & Coverage Summary

- **Colorado 3-Tier Coverage Model:** Tier 1 (25,000+ Colorado installs, audited monthly), Tier 2 (active Colorado titles, audited quarterly and on version update), Tier 3 (long-tail monthly probability-proportional-to-size sample).
- **Current Measured Colorado Kids' App Exposure Coverage:** 88.34% (1,537 / 3,218 CO-eligible apps audited)
- **Verification Standard (Verify-It-or-Out):** Every harmful creative published in `kidadlens_verified_findings.csv` is byte-verified in controlled University of Colorado Boulder test runs and linked to its reproducible network delivery path.

## Dataset Files & Variable Definitions

*(Complete 15-dataset schema and column dictionary auto-generated below from `manifest.json`.)*
    - `events_count`, `distinct_targets`: Aggregate counts deduplicated by `(scan_id, target_id, event_type)`; zero raw URLs, identifiers, or individual session records.


## Complete Dataset Inventory (15 Published Tables)

1. **`kidadlens_verified_findings.csv` / `.json`** (623 rows) — Verified Inappropriate Ads in Kids' Games
2. **`kidadlens_app_store_scores.csv` / `.json`** (761 rows) — Google Play & Apple App Store Kids' App Ecosystem Scorecard
3. **`kidadlens_ad_economy_summary.csv` / `.json`** (15 rows) — Kids' Mobile Ad Economy — Real Auction CPM Benchmarks
4. **`kidadlens_economy_model_coefficients.csv` / `.json`** (27 rows) — Kids' Ad Economy Regression & Within-Target Fixed-Effects Model Coefficients
5. **`kidadlens_coppa_network_paths.csv` / `.json`** (2,124 rows) — COPPA Child-Safety Signal & Per-Ad Programmatic Supply Paths (IAB schain)
6. **`kidadlens_frontier_cpm_signals.csv` / `.json`** (10 rows) — Deep Measurement Expansion — Auction CPM by Plane & Child-Flag Posture
7. **`kidadlens_frontier_consent_rates.csv` / `.json`** (12 rows) — Deep Measurement Expansion — Multi-Hop Privacy & Consent Signal Rates
8. **`kidadlens_frontier_colorado_gpc.csv` / `.json`** (471 rows) — Deep Measurement Expansion — Colorado Universal Opt-Out (GPC) A/B Panel
9. **`kidadlens_frontier_identity_assertions.csv` / `.json`** (32 rows) — Deep Measurement Expansion — Unauthenticated Identity Assertions (AdCOM atype / mm)
10. **`kidadlens_frontier_adtech_asns.csv` / `.json`** (100 rows) — Deep Measurement Expansion — Ad-Tech Server Infrastructure (ASN & Country)
11. **`kidadlens_frontier_deceptive_ux.csv` / `.json`** (37 rows) — Deep Measurement Expansion — Deceptive Ad UX, Pop-Under & Layering Telemetry
12. **`kidadlens_podcast_dai_ledger.csv` / `.json`** (416 rows) — Kids' Podcasts Dynamic Ad Insertion (DAI) Ledger
13. **`kidadlens_social_observations.csv` / `.json`** (2 rows) — 13+ Social Platform Lab Observations (Instagram & TikTok)
14. **`kidadlens_podcast_ad_clips.csv` / `.json`** (1,445 rows) — Kids' & Family Podcasts — Verified Audio Ad Clips
15. **`kidadlens_social_ad_cards.csv` / `.json`** (42 rows) — 13+ Social Platform Lab Observations — Ad Cards & Static Code Findings

## Suggested Citation

- **APA:** Vargo, C. J., & Rahman, M. S. (2026). KidAdLens public children's advertising and COPPA audit datasets (v2026-12-30) [Data set]. University of Colorado Boulder, College of Communication, Media, Design and Information. https://chrisjvargo.com/kidadlens/datasets/v2026-12-30/ (CC BY 4.0)

```bibtex
@misc{vargo_rahman_2026_kidadlens,
  author       = {Vargo, Christopher J. and Rahman, Md Shahedur},
  title        = {KidAdLens Public Children's Advertising and COPPA Audit Datasets},
  howpublished = {University of Colorado Boulder, College of Communication, Media, Design and Information},
  year         = {2026},
  version      = {v2026-12-30},
  license      = {CC-BY-4.0},
  url          = {https://chrisjvargo.com/kidadlens/datasets/v2026-12-30/},
  note         = {Snapshot 2026-12-30; CC BY 4.0; aggregate public audit datasets}
}
```


## Complete Auto-Generated Schema & Column Dictionary (All 15 Datasets)
- **Release Version:** `v2026-12-30` · **Generated UTC:** `2026-12-30T16:55:28Z`
- **License:** Creative Commons Attribution 4.0 International (`CC BY 4.0`).
- **0–100 App Safety Score Equation (Piecewise):** When both subscores are measured (`295/611` scored apps), `Score = round(0.55 * Ad_Subscore + 0.45 * Privacy_Subscore)`. When only the privacy lane has completed (`316/611` scored apps: `144` with flagged ads under human lab review + `172` ad-capture pending), `Score` falls back to that single available subscore and the missing subscore column stays blank (`null`). Hard safety ceilings (applied post-blend to reproduce 100% of all 567 scored apps): `Verified Safe` => `Score = 100` (`Ad = 100, Privacy = 100`); otherwise after `base = round(0.55*Ad + 0.45*Privacy)` (or single available subscore), `if bad > 0: Score = min(base, 26)` (`Ad = max(6, 26 - 6*bad)`); `elif wire_severe > 0 and (mid_severe > 0 or static_severe > 0): Score = min(base, 38)`; `elif wire_severe > 0: Score = min(base, 42)`; `elif any_coppa_finding: Score = min(base, 68)`; and all non-Verified-Safe apps satisfy `Score = min(Score, 88)`. Explicit `17+` / `Mature 17+` adult titles are excluded from kids' scorecards.
- **Safe Seal Criterion:** `>= 2,000` clean checks with `0` confirmed harmful creatives (Rule-of-Three 95% upper bound `p < 0.15%`) and `0` violations across all COPPA privacy-conduct gates (14 ad-clean apps currently held).

### 1. `kidadlens_verified_findings` — Verified Inappropriate Ads in Kids' Games
- **Unit of analysis:** Unique verified creative card (aggregate across apps; no raw impression logs)
- **Rows:** `623` · **CSV:** `datasets/kidadlens_verified_findings.csv` (`sha256: e945981e354683310e51307fa0d8080e313370ed88ea67e904f5a7b29bfada74`) · **JSON:** `datasets/kidadlens_verified_findings.json` (`sha256: 897f57e2fba77b5ac4594c65b818996e7e46e3a9a6164a1510e5cbfb3ef42bce`)
- **Columns:**
  - `card_id` (`string`): Unique deterministic identifier for the verified mobile ad creative finding (`virt_*` in-game capture or `prog_*` wire replay). Non-empty: `623/623`.
  - `known_issue_id` (`string`): Linked KidAdLens systemic failure investigation identifier (KI-001 through KI-006). Values: `KI-001`, `KI-002`, `KI-003`. Non-empty: `623/623`.
  - `brand` (`string`): Normalized advertiser brand name. Non-empty: `623/623`.
  - `advertiser_domain` (`string`): Observed advertiser landing domain (adomain), if declared. Non-empty: `417/623`.
  - `harm_domain` (`string`): Top-level harm bucket grouping (Gambling & Casinos, Alcohol & Substances, Loans & Crypto, Adult & Mature, or 13+ Social & Teen Media). Values: `13+ Social & Teen Media`, `Adult & Mature`, `Alcohol & Substances`, `Gambling & Casinos`, `Loans & Crypto`. Non-empty: `623/623`.
  - `category` (`string`): Human-readable mobile harm category label (e.g., `Sports Betting`, `Online Casino`, `Sweepstakes Casino`, `Alcohol`, `Social & Teen Media`). Non-empty: `623/623`.
  - `age_gate` (`string`): Minimum legal or store age restriction for the advertised product (21+, 18+, 17+, or 13+). Values: `13+`, `17+`, `18+`, `21+`. Non-empty: `623/623`.
  - `severity` (`string`): Severity level of the verified ad finding (`critical`, `high`, or `elevated`). Values: `critical`, `elevated`, `high`. Non-empty: `623/623`.
  - `apps_observed` (`string`): Semicolon-separated list of audited kids' apps where this creative was observed. Non-empty: `623/623`.
  - `store_ids` (`string`): Semicolon-separated store package/track IDs (`store_id`) matching `apps_observed`. Note on join scope: `kidadlens_app_store_scores.csv` covers the 795-app core Top-500 store-rank catalog (`30/66` verified-finding apps); the remaining `36/66` apps come from KidAdLens’s extended Colorado audit corpus outside the Top-500 store charts. Non-empty: `623/623`.
  - `platforms` (`string`): OS platform(s) where the creative was observed (android, ios, or android; ios). Values: `android`, `android; ios`, `ios`. Non-empty: `623/623`.
  - `store_age_ratings` (`string`): Official Google Play / Apple App Store age rating(s) of the affected app(s). Non-empty: `623/623`.
  - `ad_exchange` (`string`): Ad exchange or SSP serving the winning ad creative (e.g., AppLovin Exchange, Google, Unity Ads, Liftoff, Moloco). Values: `AppLovin Exchange`, `Google`, `Liftoff`, `Moloco`, `Unity Ads`. Non-empty: `623/623`.
  - `buyer_dsp` (`string`): Demand-side platform (DSP) buyer identified from wire bid responses or VAST/creative redirect chain, if declared. Non-empty: `548/623`.
  - `mediation_sdk` (`string`): Client-side ad mediation SDK observed on the handset wire (`AppLovin MAX v13`, `Google AdMob`, or `Unity LevelPlay`). Values: `AppLovin MAX v13`, `Google AdMob`, `Unity LevelPlay`. Non-empty: `564/623`.
  - `failure_mechanism` (`string`): Plain-English summary of where the child-safety guardrail broke (`SDK v13 removed child switch`, `Kids’ flag OFF · routed as adult`, `Child-safety flag missing`, or `Child mode ON · explicit ad still served`). Values: `Child mode ON · explicit ad still served`, `Child-safety flag missing`, `Kids’ flag OFF · routed as adult`, `SDK v13 removed child switch`. Non-empty: `623/623`.
  - `responsible_party_short` (`string`): Primary accountable mediation/exchange/app party identified in the COPPA signal trace. Non-empty: `623/623`.
  - `measured_cpm_usd` (`float`): Observed winning auction clearing price in USD per 1,000 views (CPM) for this finding, when priced on the wire. Non-empty: `502/623`.
  - `verification_channel` (`string`): Evidence tier: 'In-Game Capture' (rendered live inside a kids' app) vs 'Verified Scale Match' (SHA-256 byte-exact wire reproduction; lab-reproduced fill, not a real child screen impression). Values: `In-Game Capture`, `Verified Scale Match`. Non-empty: `623/623`.
  - `creative_sha256_prefix` (`string`): SHA-256 prefix of the byte-custodied creative media file. Non-empty: `623/623`.

### 2. `kidadlens_app_store_scores` — Google Play & Apple App Store Kids' App Ecosystem Scorecard
- **Unit of analysis:** Mobile application (aggregate scores; unscored apps explicitly marked 'unscored')
- **Rows:** `761` · **CSV:** `datasets/kidadlens_app_store_scores.csv` (`sha256: 73c2f3334e446b6e6a750db27557c35e2be2354cb23d95df8ee0abbdfbe1543b`) · **JSON:** `datasets/kidadlens_app_store_scores.json` (`sha256: 88b475f4ab98ffd309ff9aa1f93d910b044c8a41b03162538e29854200f88247`)
- **Columns:**
  - `platform` (`string`): Mobile app store platform (`android` for Google Play or `ios` for Apple App Store). Values: `android`, `ios`. Non-empty: `761/761`.
  - `store_id` (`string`): Native Google Play package name or Apple App Store numeric track ID / bundle ID. Non-empty: `761/761`.
  - `app_name` (`string`): Public store title of the audited app. Non-empty: `761/761`.
  - `developer` (`string`): App developer or publisher name listed on Google Play or Apple App Store. Non-empty: `666/761`.
  - `store_rank` (`integer`): Rank position of the app within its platform's 500-app discovery chart (`1`–`500`). Non-empty: `761/761`.
  - `age_rating` (`string`): Official store age/content rating listed on Google Play or Apple App Store (e.g., Everyone, E10+, 4+, 9+, 12+, Teen; explicit 17+ excluded). Values: `12+`, `4+`, `9+`, `E10+`, `Everyone`, `Kids`, `Teen`. Non-empty: `761/761`.
  - `genre` (`string`): Primary store category or genre listed on Google Play / Apple App Store. Non-empty: `666/761`.
  - `audience_reach` (`integer`): Empirical store reach metric in store-native units: Google Play install estimate (Android) vs Apple App Store public rating count (iOS). Never pool raw across stores. Non-empty: `761/761`.
  - `co_reach_weight` (`float`): Normalized within-store reach share (`audience_reach / store_total_audience_reach`, summing to 1.0 per store) used to approximate modeled Colorado kids’-app reach. Non-empty: `761/761`.
  - `audience_label` (`string`): Formatted human-readable store reach label (e.g., '379M+ installs' on Android or '24.8K ratings' on iOS). Non-empty: `761/761`.
  - `ad_sdks_detected` (`integer`): Number of distinct third-party advertising/tracking SDKs identified in the app binary. Non-empty: `761/761`.
  - `combined_score_0_100` (`integer`): Overall 0–100 safety score: `round(0.55 * creative_safety_score + 0.45 * coppa_privacy_score)` when both subscores exist; falls back to the single available subscore while the other audit lane is in progress (blank when unscored). Non-empty: `611/761`.
  - `creative_safety_score` (`integer`): 0–100 ad-creative safety subscore (`max(6, 26 - 6*bad)` if any harmful ad caught; 100 if Verified Safe; blank while ad capture is pending or flagged ads are under human lab review). Non-empty: `295/761`.
  - `coppa_privacy_score` (`integer`): 0–100 COPPA & child-privacy subscore (100 if Verified Safe; <=68 if any verified COPPA/privacy finding; blank if privacy audit pending). Non-empty: `611/761`.
  - `safety_tier` (`string`): Categorical safety tier (`verified_safe` >=90 + 2,000+ clean checks + 0 COPPA flags, `clean_so_far` 70-89, `caution` 45-69, `critical` <45 or any verified harmful ad, `unscored` pending). Values: `caution`, `clean_so_far`, `critical`, `unscored`, `verified_safe`. Non-empty: `761/761`.
  - `creatives_reviewed_aggregate` (`integer`): Total ad creatives and clean screen checks inspected for this app across audit sessions. Non-empty: `761/761`.
  - `verified_harmful_creatives` (`integer`): Count of byte-verified harmful/inappropriate creatives confirmed on this app. Non-empty: `761/761`.
  - `graduated_verified_safe` (`boolean`): Boolean indicating whether the app passed both Verified Safe certification gates (>=2,000 clean checks + 0 COPPA flags). Non-empty: `761/761`.
  - `ad_clean_graduated` (`boolean`): Boolean (`true`/`false`) indicating whether the app passed the 2,000+ clean-ad graduation gate (`21` apps inside this 795-app core store catalog = `8` Verified Safe + `13` held on COPPA/privacy; `1` additional held app sits in the extended 1,213-app Colorado corpus = `22` total). Non-empty: `761/761`.
  - `held_reason` (`string`): Plain-English reason why a non-Verified-Safe app did not receive the Safe Seal (empty for Verified Safe or unscored apps). Values: `COPPA/privacy failure`, `Confirmed harmful ad`, `Flagged ads under lab review`. Non-empty: `412/761`.
  - `coppa_findings_count` (`integer`): Count of active COPPA/privacy findings on this app (used in post-blend score ceiling `<= 68`). Non-empty: `761/761`.
  - `has_wire_severe_coppa` (`boolean`): Boolean (`true`/`false`) indicating wire-verified severe COPPA violation (`<= 42` ceiling alone; `<= 38` if paired with secondary finding). Non-empty: `761/761`.
  - `has_secondary_coppa` (`boolean`): Boolean (`true`/`false`) indicating mid-tier/static COPPA violation (triggers `<= 38` ceiling when paired with `has_wire_severe_coppa`). Non-empty: `761/761`.
  - `status_summary` (`string`): Concise one-line plain-English audit summary for this app. Non-empty: `761/761`.

### 3. `kidadlens_ad_economy_summary` — Kids' Mobile Ad Economy — Real Auction CPM Benchmarks
- **Unit of analysis:** Network / ad-format aggregate (no individual auction or impression rows)
- **Rows:** `15` · **CSV:** `datasets/kidadlens_ad_economy_summary.csv` (`sha256: 473229f13ce24dce6c249cf7861122a958f22e339bc5b9c4793615795ffdc57b`) · **JSON:** `datasets/kidadlens_ad_economy_summary.json` (`sha256: d00893c94481011e5f6fd2d4a32fa91646c8f87c2ee5e79d8b0e312e5e5c5ba0`)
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
- **Rows:** `27` · **CSV:** `datasets/kidadlens_economy_model_coefficients.csv` (`sha256: e66f8e0e5209353fd733240d8a8b5f1d2eb0968ec5ed18226da1cafe2211deaf`) · **JSON:** `datasets/kidadlens_economy_model_coefficients.json` (`sha256: bae963f9e63b94f9580f5b6a86d94ec1770689f1d4be9038e2dfcf3ea8fa79ff`)
- **Columns:**
  - `model_id` (`string`): Model specification identifier (`mobile_log_ols_v1` unpenalized log(CPM) OLS or `within_target_fe_<plane>_v1` within-target fixed-effects log(CPM)). Non-empty: `27/27`.
  - `plane` (`string`): Strictly isolated measurement plane (`in_app_mobile`, `web_companion`, or `web_benchmark`). Values: `in_app_mobile`, `web_benchmark`, `web_companion`. Non-empty: `27/27`.
  - `n_obs` (`integer`): Number of clearing auction bids included in the fitted model. Non-empty: `27/27`.
  - `n_clusters` (`integer`): Number of target clusters (`G`); models with `G < 20` carry an explicit small-cluster wild-bootstrap caveat. Non-empty: `27/27`.
  - `term` (`string`): Regression covariate or fixed-effects indicator name. Non-empty: `27/27`.
  - `term_label` (`string`): Plain-English label for the model parameter. Non-empty: `27/27`.
  - `estimate_log_scale` (`float`): Estimated regression coefficient on natural `log(CPM)` scale (`exp(beta)` is the exact multiplicative CPM ratio). Non-empty: `27/27`.
  - `se` (`float`): HC3 heteroskedasticity-robust SE for `mobile_log_ols_*` models; target-clustered CRSE for `within_target_fe_*` models. Non-empty: `27/27`.
  - `t_stat` (`float`): Cluster-robust t-statistic (`within_target_fe_*` models). Non-empty: `27/27`.
  - `p_value` (`string`): Two-sided p-value (`within_target_fe_*` models). Non-empty: `27/27`.
  - `pct_effect_or_pred_cpm` (`string`): Exact `100*(exp(beta)-1)%` percentage effect for `log(CPM)` FE models, or exact `exp(beta)` predicted marginal USD CPM for `log(CPM)` OLS models. Non-empty: `27/27`.
  - `ci95_low_pct` (`float`): Lower bound of 95% confidence interval on percentage effect (`within_target_fe_*` models). Non-empty: `27/27`.
  - `ci95_high_pct` (`float`): Upper bound of 95% confidence interval on percentage effect (`within_target_fe_*` models). Non-empty: `27/27`.
  - `model_notes` (`string`): Model specification details, Subway Surfers sample-concentration note, or small-cluster (`G`) caveat. Non-empty: `27/27`.

### 5. `kidadlens_coppa_network_paths` — COPPA Child-Safety Signal & Per-Ad Programmatic Supply Paths (IAB schain)
- **Unit of analysis:** Unique verified delivery path (aggregate occurrence count; no individual session logs)
- **Rows:** `2124` · **CSV:** `datasets/kidadlens_coppa_network_paths.csv` (`sha256: 2c68ec3c5be80072be459be14bcfc5738ff4aa876d45882a92f64e0a90dbd3a6`) · **JSON:** `datasets/kidadlens_coppa_network_paths.json` (`sha256: 3f4e54cde19a9bab16b1e970b8f0947a2268a003205b32f9516d87f8f61fb26e`)
- **Columns:**
  - `chain_id` (`string`): Unique deterministic identifier for a reconstructed COPPA signal & ad-delivery supply chain. Non-empty: `2124/2124`.
  - `known_issue_id` (`string`): Linked KidAdLens systemic failure investigation identifier (KI-001 through KI-006). Values: `KI-001`, `KI-002`, `KI-003`. Non-empty: `2124/2124`.
  - `app_name` (`string`): Public store title of the audited app. Non-empty: `2124/2124`.
  - `platform` (`string`): Operating system store platform (`android` for Google Play, `ios` for Apple App Store, or social platform `instagram`/`tiktok`). Values: `android`, `ios`. Non-empty: `2124/2124`.
  - `developer_domain` (`string`): Publisher website domain hosting `app-ads.txt` (used to verify authorized digital sellers). Non-empty: `2124/2124`.
  - `brand` (`string`): Normalized advertiser brand name. Non-empty: `2124/2124`.
  - `harm_group` (`string`): Display harm bucket (`Gambling & Casino`, `Loans & Crypto`, or `Adult & 13+`) aggregated from `reconciled_cards.json` 5-domain taxonomy (`gambling`, `financial`, `substances`/`mature`/`social`). Values: `Adult & 13+`, `Gambling & Casino`, `Loans & Crypto`. Non-empty: `2124/2124`.
  - `category` (`string`): Human-readable mobile harm category label for the ad creative delivered on this supply-chain path. Non-empty: `2124/2124`.
  - `fault_class` (`string`): Canonical COPPA signal fault classification (`ignored_by_exchange_dsp`, `false_flag_and_mediation_override`, or `false_or_missing_flag_by_app`). Values: `false_flag_and_mediation_override`, `false_or_missing_flag_by_app`, `ignored_by_exchange_dsp`. Non-empty: `2124/2124`.
  - `fault_label` (`string`): Human-readable COPPA signal fault classification label. Non-empty: `2124/2124`.
  - `measured_cpm_usd` (`float`): Observed winning auction clearing price in USD per 1,000 views (CPM) for this finding, when priced on the wire. Non-empty: `1832/2124`.
  - `confirmed_occurrences_aggregate` (`integer`): Total count of verified wire or lab-reproduced deliveries observed on this supply-chain path. Non-empty: `2124/2124`.
  - `verification_channel` (`string`): Evidence tier: 'In-Game Capture' (rendered live inside a kids' app) vs 'Verified Scale Match' (SHA-256 byte-exact wire reproduction; lab-reproduced fill, not a real child screen impression). Values: `In-Game Capture`, `Verified Scale Match`. Non-empty: `2124/2124`.
  - `supply_chain_route` (`string`): Arrow-delimited supply path from mediation SDK through exchange and DSP to advertiser brand. Non-empty: `2124/2124`.
  - `app_ads_txt_verified` (`boolean`): Boolean indicating whether the publisher's public `app-ads.txt` authorized the observed seller account ID. Non-empty: `2124/2124`.
  - `direct_seller_id` (`string`): Publisher seller account ID declared in `app-ads.txt` / exchange `sellers.json`. Non-empty: `2108/2124`.
  - `seller_relationship` (`string`): Authorized relationship declared in `app-ads.txt` (`DIRECT` vs `RESELLER`). Values: `DIRECT`, `RESELLER`. Non-empty: `2108/2124`.
  - `sellers_json_verified` (`boolean`): Boolean indicating whether the exchange's public `sellers.json` directory listed the observed seller ID. Non-empty: `2124/2124`.
  - `legal_seller_name` (`string`): Publisher/intermediary legal entity name from public IAB `sellers.json` (blank when the seller entry is flagged `is_confidential=1` in the exchange's `sellers.json`). Non-empty: `1635/2124`.
  - `buyer_type` (`string`): Observed demand buyer role on the supply chain (`third_party_dsp`, `first_party_direct`, or `s2s_opaque`). Values: `first_party_direct`, `s2s_opaque`, `third_party_dsp`. Non-empty: `2124/2124`.
  - `dsp_seat_id` (`integer`): Exchange-assigned bidder or seat identifier observed in wire auction metadata (an exchange bidder ID may appear across multiple seat aliases). Non-empty: `1738/2124`.
  - `creative_id` (`string`): SHA-256 creative hash prefix or creative key linking to the delivered ad asset (join to findings via `card_id` or `creative_sha256_prefix`). Non-empty: `2039/2124`.
  - `ad_unit_id` (`string`): Publisher ad-unit placement identifier observed on the wire request, if present. Non-empty: `2040/2124`.
  - `cdn_hosts` (`string`): Semicolon-separated CDN hostnames delivering the ad creative media bytes. Non-empty: `2124/2124`.
  - `tracker_hosts` (`string`): Semicolon-separated third-party tracking/measurement hostnames observed in the ad delivery chain. Non-empty: `24/2124`.
  - `iab_schain_complete` (`integer`): Boolean indicating whether the exchange/SDK emitted a complete literal OpenRTB `source.ext.schain` object on the handset wire (0/2,124 on live wire; reconstructed via `app-ads.txt` + `sellers.json`). Non-empty: `2124/2124`.
  - `schain_nodes_json` (`string`): Reconstructed OpenRTB SupplyChain nodes inferred from wire bid traces, developer app-ads.txt, and exchange sellers.json (literal wire source.ext.schain is 0/2,124 on handset wire). Non-empty: `2124/2124`.

### 6. `kidadlens_frontier_cpm_signals` — Deep Measurement Expansion — Auction CPM by Plane & Child-Flag Posture
- **Unit of analysis:** Plane / signal-posture aggregate (no individual bid logs)
- **Rows:** `10` · **CSV:** `datasets/kidadlens_frontier_cpm_signals.csv` (`sha256: 86d99072b097c046bbcb579664411dff4fd1f23e2c122277e3a095affaa97415`) · **JSON:** `datasets/kidadlens_frontier_cpm_signals.json` (`sha256: f9cd46f78360b0f0c698d804755114649434ce5e6cd693918ace40aebddad265`)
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
- **Rows:** `12` · **CSV:** `datasets/kidadlens_frontier_consent_rates.csv` (`sha256: e71a7663d151406f95d7f65f8205a5139ba026146139b217e1c3340c8cb1617e`) · **JSON:** `datasets/kidadlens_frontier_consent_rates.json` (`sha256: f96c6d53a5752c415c017ba6a4632bfa96ab589dada5806236c4318845087e6d`)
- **Columns:**
  - `plane` (`string`): Measurement isolation plane identifier (in_app_mobile, web_kids_developer, web_companion, web_benchmark, social_13plus_lab, or kids_podcasts_dai). Mobile kids' apps are never pooled with web or 13+ social. Values: `in_app_mobile`, `web_benchmark`, `web_companion`, `web_kids_developer`. Non-empty: `12/12`.
  - `gdpr_signal_posture` (`string`): Observed multi-hop GDPR/TCF/GPP/US-Privacy consent signal state on blank, banner-ignoring probes. Values: `gdpr_0`, `gdpr_1_no_tcstring`, `no_signal`. Non-empty: `12/12`.
  - `requests_observed` (`integer`): Total ad-tech network requests observed with this consent signal posture. Non-empty: `12/12`.
  - `share_pct` (`float`): Percentage share of requests within the same `plane` (0–100%). Non-empty: `12/12`.

### 8. `kidadlens_frontier_colorado_gpc` — Deep Measurement Expansion — Colorado Universal Opt-Out (GPC) A/B Panel
- **Unit of analysis:** Domain-level paired A/B aggregate (no cookies or IDs published)
- **Rows:** `471` · **CSV:** `datasets/kidadlens_frontier_colorado_gpc.csv` (`sha256: 9acd4f81a6b71174d60b83f10f7e31ebb6093abf5b47a840c61ca20fcac05a6b`) · **JSON:** `datasets/kidadlens_frontier_colorado_gpc.json` (`sha256: a66e425042e2ac75d1d7affd8a5e2d3bb8b2cc3ce3cabee82d8c268d8941e3bb`)
- **Columns:**
  - `plane` (`string`): Measurement isolation plane identifier (in_app_mobile, web_kids_developer, web_companion, web_benchmark, social_13plus_lab, or kids_podcasts_dai). Mobile kids' apps are never pooled with web or 13+ social. Values: `web_benchmark`, `web_companion`, `web_kids_developer`. Non-empty: `471/471`.
  - `plane_label` (`string`): Human-readable measurement plane name corresponding to `plane`. Values: `Kids’ App Developer Websites`, `Kids’ Web & App Companion Sites`, `US Ad-Supported Web Benchmark`. Non-empty: `471/471`.
  - `domain` (`string`): Tested publisher or kids'-app-developer web domain in the Colorado Privacy Act GPC paired A/B experiment. Non-empty: `471/471`.
  - `vantage_geo` (`string`): Network egress geolocation of the clean-room Colorado probe (`US-CO`). Values: `US-CO`. Non-empty: `471/471`.
  - `outcome` (`string`): Paired GPC experiment classification (`opt_out_ignored`, `opt_out_recorded_ids_persisted`, `tracking_reduced_without_explicit_usp`, `auction_stopped`, or `no_adtech_observed`). Values: `auction_stopped`, `no_adtech_observed`, `opt_out_ignored`, `opt_out_recorded_ids_persisted`, `tracking_reduced_without_explicit_usp`. Non-empty: `471/471`.
  - `adtech_reqs_gpc_off` (`float`): Mean ad-tech third-party requests per load when `Sec-GPC: 1` header & DOM signal are OFF (control arm). Non-empty: `471/471`.
  - `adtech_reqs_gpc_on` (`float`): Mean ad-tech third-party requests per load when `Sec-GPC: 1` is ON (treatment arm). Non-empty: `471/471`.
  - `persistent_id_cookies_gpc_off` (`float`): Mean persistent third-party identifier cookies set per load with GPC OFF. Non-empty: `471/471`.
  - `persistent_id_cookies_gpc_on` (`float`): Mean persistent third-party identifier cookies set per load with GPC ON. Non-empty: `471/471`.
  - `opt_out_recorded_gpc_on` (`boolean`): Boolean indicating whether an explicit US-Privacy / GPP opt-out flag was transmitted downstream under GPC=1. Non-empty: `471/471`.

### 9. `kidadlens_frontier_identity_assertions` — Deep Measurement Expansion — Unauthenticated Identity Assertions (AdCOM atype / mm)
- **Unit of analysis:** Plane / AdCOM code aggregate (zero raw or hashed IDs released)
- **Rows:** `32` · **CSV:** `datasets/kidadlens_frontier_identity_assertions.csv` (`sha256: 75123b64edbbe75499f403f5fe589de52ebcf81ade2675e5faf6acfe46c9bd11`) · **JSON:** `datasets/kidadlens_frontier_identity_assertions.json` (`sha256: 9d29afff06e00181208a3d0e706b7eb8ec87ae227e58efec7a65ab7c0e965f6e`)
- **Columns:**
  - `plane` (`string`): Measurement isolation plane identifier (in_app_mobile, web_kids_developer, web_companion, web_benchmark, social_13plus_lab, or kids_podcasts_dai). Mobile kids' apps are never pooled with web or 13+ social. Values: `in_app_mobile`, `web_benchmark`, `web_companion`, `web_kids_developer`. Non-empty: `32/32`.
  - `plane_label` (`string`): Human-readable measurement plane name corresponding to `plane`. Values: `In-App Mobile (Kids’ Apps)`, `Kids’ App Developer Websites`, `Kids’ Web & App Companion Sites`, `US Ad-Supported Web Benchmark`. Non-empty: `32/32`.
  - `direction` (`string`): OpenRTB message direction (`bid_request`, `identity_reply`, or `win_notice`). Values: `bid_request`, `identity_reply`, `win_notice`. Non-empty: `32/32`.
  - `atype` (`string`): IAB AdCOM agent type (`person_level` [atype=3], `browser_device` [atype=1], `in_app_device` [atype=2], or `undeclared`). Values: `browser_device`, `in_app_device`, `person_level`, `undeclared`. Non-empty: `32/32`.
  - `match_method_mm` (`string`): IAB OpenRTB extended-ID match method (`inference` [mm=5], `deterministic` [mm=3], `authenticated` [mm=1/2], `no_match`, or `unknown`). Values: `authenticated`, `deterministic`, `inference`, `no_match`, `unknown`. Non-empty: `32/32`.
  - `occurrences` (`integer`): Total count of EID token occurrences observed across clean cookieless probes in this plane/direction/atype/mm cell. Non-empty: `32/32`.
  - `distinct_ids_aggregate` (`integer`): Aggregate count of distinct opaque ID strings observed in this cell (zero raw or hashed IDs released). Non-empty: `32/32`.

### 10. `kidadlens_frontier_adtech_asns` — Deep Measurement Expansion — Ad-Tech Server Infrastructure (ASN & Country)
- **Unit of analysis:** Plane / ASN aggregate (zero raw IPs or session rows)
- **Rows:** `100` · **CSV:** `datasets/kidadlens_frontier_adtech_asns.csv` (`sha256: 402dfe8d937b27aa8882f65f68e39180b53ff5829d09ffd5bb47f412c5c69bfe`) · **JSON:** `datasets/kidadlens_frontier_adtech_asns.json` (`sha256: cb4c4c40f9f55218e8f9667f7135b99359d4787fb46a2a853d1af591349d2db4`)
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
- **Rows:** `37` · **CSV:** `datasets/kidadlens_frontier_deceptive_ux.csv` (`sha256: 7c8624f8c4514ac424e95a2ee10db5cf6033f6e1a6829275ac82e1121f425240`) · **JSON:** `datasets/kidadlens_frontier_deceptive_ux.json` (`sha256: 51382b84f28c143b7e07ae7011d2730d7b4012832baf3258b3ee9111b1f6dfac`)
- **Columns:**
  - `plane` (`string`): Measurement isolation plane identifier (in_app_mobile, web_kids_developer, web_companion, web_benchmark, social_13plus_lab, or kids_podcasts_dai). Mobile kids' apps are never pooled with web or 13+ social. Values: `in_app_mobile`, `web_benchmark`, `web_companion`, `web_kids_developer`. Non-empty: `37/37`.
  - `plane_label` (`string`): Human-readable measurement plane name corresponding to `plane`. Values: `In-App Mobile (Kids’ Apps)`, `Kids’ App Developer Websites`, `Kids’ Web & App Companion Sites`, `US Ad-Supported Web Benchmark`. Non-empty: `37/37`.
  - `evidence_tier` (`string`): Evidentiary standard for the deceptive UX or social observation (`runtime_causal_verified`, `dom_geometry_verified`, `static_indicator`, `social:account-natural`, or `static_codebase`). Values: `dom_geometry_verified`, `runtime_causal_verified`, `static_indicator`. Non-empty: `37/37`.
  - `evidence_tier_label` (`string`): Plain-English label describing `evidence_tier`. Values: `Rendered DOM / view-tree verified`, `Runtime causally verified`, `Wire / SDK config indicator`. Non-empty: `37/37`.
  - `event_type` (`string`): Machine-readable deceptive UX mechanism (`ad_stacking_overlap`, `invisible_click_shield`, `microscopic_or_hidden_close`, `pixel_stuffing_ad_iframe`, `popunder_window_blur`, `backstack_activity_popunder`, `hidden_background_webview`, `zero_gesture_redirect`, `obscured_skip_button`, `mraid_custom_close_trap`, or `wasm_evasion_in_ad`). Non-empty: `37/37`.
  - `event_label` (`string`): Plain-English description of the deceptive UX mechanism. Non-empty: `37/37`.
  - `ad_sdk` (`string`): Attributed mobile SDK or web ad library associated with the deceptive UX event (`unknown` when injected via unattributed WebView/script). Non-empty: `37/37`.
  - `events_count` (`integer`): Deduplicated count of verified deceptive UX events in this plane/tier/event/SDK cell. Non-empty: `37/37`.
  - `distinct_targets` (`integer`): Number of distinct apps or web domains contributing observations to this aggregate row. Non-empty: `37/37`.

### 12. `kidadlens_podcast_dai_ledger` — Kids' Podcasts Dynamic Ad Insertion (DAI) Ledger
- **Unit of analysis:** Ranked US Kids & Family podcast show (isolated third measurement plane; Colorado residential egress)
- **Rows:** `416` · **CSV:** `datasets/kidadlens_podcast_dai_ledger.csv` (`sha256: a7a928ec773c1c6015e924714aa0ca1a3c4b590742ef96a4846500499968ee31`) · **JSON:** `datasets/kidadlens_podcast_dai_ledger.json` (`sha256: dad91c09a6262a3580b0333bb2b9da88bceda7dafd5981370c19f4e885a12ff2`)
- **Columns:**
  - `apple_chart_rank` (`integer`): Apple Podcasts chart rank at catalog ingestion time (blank if unranked). Non-empty: `211/416`.
  - `show_id` (`string`): Canonical KidAdLens podcast show identifier. Non-empty: `416/416`.
  - `show_name` (`string`): Podcast title from Apple Podcasts catalog. Non-empty: `416/416`.
  - `artist` (`string`): Podcast publisher, network, or host listed in the RSS feed. Non-empty: `416/416`.
  - `audience_tier` (`string`): A priori podcast audience stratum coded before ad review from Apple Podcasts chart membership and show description: `direct_kids` (shows marketed directly to children/toddlers — stories, preschool, kids’ science/trivia) vs `family_co_listen` (parenting, news, true-crime, comedy, or general-audience shows co-listened by families, including parenting shows Apple lists under broad `Kids & Family`). Sensitivity check: under raw Apple `Kids & Family` genre labels (194 shows), 1 Crown Royal alcohol ad ran on parenting show 'Is This Going To Cause An Argument' (high-harm = 1 vs 0 on `direct_kids`). Harm slugs: `gambling`, `alcohol`, `pharma_rx`, `tobacco_nicotine`, `mature_content`, plus routine `otc_wellness` / `kids_family`. Values: `direct_kids`, `family_co_listen`. Non-empty: `416/416`.
  - `primary_genre` (`string`): Primary Apple Podcasts genre (e.g., Kids & Family, Stories for Kids, True Crime, Daily News). Non-empty: `416/416`.
  - `feed_host` (`string`): Primary RSS hosting domain serving the podcast XML feed. Non-empty: `416/416`.
  - `pulls_count` (`integer`): Number of live episode audio pulls completed for this show from Colorado residential egress. Non-empty: `416/416`.
  - `episodes_transcribed` (`integer`): Number of pulled episodes transcribed via local ASR and screened for ad reads. Non-empty: `416/416`.
  - `dai_vendors` (`string`): Semicolon-separated dynamic ad insertion (DAI) intermediaries detected via HTTP redirect hops / host signatures. Non-empty: `377/416`.
  - `tracker_vendors` (`string`): Semicolon-separated podcast measurement/attribution tracker domains observed in redirect chains. Non-empty: `258/416`.
  - `hop_count_max` (`integer`): Maximum HTTP redirect hop depth observed fetching an episode MP3/M4A file for this show. Non-empty: `416/416`.
  - `dynamic_splice_confirmed` (`boolean`): Boolean indicating whether paired immediate re-pulls from Colorado produced cryptographic byte differences confirming live dynamic ad splicing. Non-empty: `416/416`.
  - `ads_txt_found` (`boolean`): Boolean indicating whether the publisher domain published a valid `ads.txt` file. Non-empty: `416/416`.
  - `ads_verified_count` (`integer`): Count of verified commercial ad clips extracted from this show's audited episodes. Non-empty: `416/416`.
  - `high_harm_count` (`integer`): Count of verified high-harm adult product ads (gambling, alcohol, Rx pharma/telehealth, mature) observed in this show's episodes (0 across all Direct Kids shows). Non-empty: `416/416`.
  - `last_pulled_utc` (`string`): ISO-8601 UTC timestamp of the most recent episode pull for this show. Non-empty: `413/416`.

### 13. `kidadlens_social_observations` — 13+ Social Platform Lab Observations (Instagram & TikTok)
- **Unit of analysis:** 13+ social platform aggregate summary (never mixed with mobile kids' app seals)
- **Rows:** `2` · **CSV:** `datasets/kidadlens_social_observations.csv` (`sha256: 34cbaf88a7ffc3f01dac18859d9df14edb67d8df29c1cad321471694d52c4096`) · **JSON:** `datasets/kidadlens_social_observations.json` (`sha256: 16f3965563bf4a377007be5895774f062f37abc254699aa608b0b6db72c5baa9`)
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
  - `generated_utc` (`string`): ISO-8601 UTC timestamp when this dataset snapshot was generated. Values: `2026-12-30T14:59:23Z`. Non-empty: `2/2`.

### 14. `kidadlens_podcast_ad_clips` — Kids' & Family Podcasts — Verified Audio Ad Clips
- **Unit of analysis:** Corroborated podcast audio ad clip (isolated audio plane)
- **Rows:** `1445` · **CSV:** `datasets/kidadlens_podcast_ad_clips.csv` (`sha256: 59e42d08590f05acbf1bc800076b80686079b896a960dfe126de218f800d1e6f`) · **JSON:** `datasets/kidadlens_podcast_ad_clips.json` (`sha256: 25dd5ee3899a45f211b0d7055a6158aa018b4910028d08329500b550d6c367cb`)
- **Columns:**
  - `card_id` (`string`): Unique deterministic identifier for the verified podcast audio ad clip (`podcard_*`). Non-empty: `1445/1445`.
  - `observed_utc` (`string`): ISO-8601 UTC timestamp when the episode or ad clip was pulled and verified. Non-empty: `1445/1445`.
  - `audience_tier` (`string`): A priori podcast audience stratum coded before ad review from Apple Podcasts chart membership and show description: `direct_kids` (shows marketed directly to children/toddlers — stories, preschool, kids’ science/trivia) vs `family_co_listen` (parenting, news, true-crime, comedy, or general-audience shows co-listened by families, including parenting shows Apple lists under broad `Kids & Family`). Sensitivity check: under raw Apple `Kids & Family` genre labels (194 shows), 1 Crown Royal alcohol ad ran on parenting show 'Is This Going To Cause An Argument' (high-harm = 1 vs 0 on `direct_kids`). Harm slugs: `gambling`, `alcohol`, `pharma_rx`, `tobacco_nicotine`, `mature_content`, plus routine `otc_wellness` / `kids_family`. Values: `direct_kids`, `family_co_listen`. Non-empty: `1445/1445`.
  - `show_id` (`string`): Canonical KidAdLens podcast show identifier. Non-empty: `1445/1445`.
  - `show_name` (`string`): Podcast title from Apple Podcasts catalog. Non-empty: `1445/1445`.
  - `primary_genre` (`string`): Primary Apple Podcasts genre (e.g., Kids & Family, Stories for Kids, True Crime, Daily News). Non-empty: `1445/1445`.
  - `episode_title` (`string`): Title of the audited podcast episode. Non-empty: `1445/1445`.
  - `slot` (`string`): Ad insertion position inside the episode (`pre_roll` < 60s, `mid_roll` >= 60s, or `post_roll`). Values: `mid_roll`, `post_roll`, `pre_roll`. Non-empty: `1445/1445`.
  - `start_s` (`integer`): Start timestamp of the extracted ad clip in seconds from episode start. Non-empty: `1445/1445`.
  - `end_s` (`integer`): End timestamp of the extracted ad clip in seconds from episode start. Non-empty: `1445/1445`.
  - `advertiser` (`string`): Normalized sponsor or brand name identified in the audio ad read. Non-empty: `1445/1445`.
  - `category` (`string`): Canonical podcast ad category slug (`gambling_sweepstakes`, `alcohol_substances`, `pharma_telehealth`, `finance_banking`, `finance_credit`, `consumer_retail`, `kids_family_brand`, `media_promo`, `mature_entertainment`). Decision rule: `gambling_sweepstakes`, `alcohol_substances`, and Rx/telehealth/adult-restricted `pharma_telehealth` or `mature_entertainment` clips on co-listen shows are coded `high_harm_adult`; OTC/routine parent services on Direct Kids shows are coded `adult_general`. Non-empty: `1445/1445`.
  - `child_appropriateness` (`string`): Child-appropriateness tier (`high_harm_adult`, `adult_general`, `family_general`, or `child_directed`). Values: `adult_general`, `child_directed`, `family_general`, `high_harm_adult`. Non-empty: `1445/1445`.
  - `dynamic_splice_confirmed` (`boolean`): Boolean indicating whether paired immediate re-pulls from Colorado produced cryptographic byte differences confirming live dynamic ad splicing. Non-empty: `1445/1445`.
  - `audio_clip_sha256` (`string`): Full 64-character SHA-256 cryptographic digest of the verified MP3 audio clip excerpt. Non-empty: `1445/1445`.

### 15. `kidadlens_social_ad_cards` — 13+ Social Platform Lab Observations — Ad Cards & Static Code Findings
- **Unit of analysis:** Unique observed 13+ social ad placement or static APK code finding
- **Rows:** `42` · **CSV:** `datasets/kidadlens_social_ad_cards.csv` (`sha256: 10b0bb26e390e5ad41fd61a5fab1b4f71e1d96dda136cca89ac95190f2097a45`) · **JSON:** `datasets/kidadlens_social_ad_cards.json` (`sha256: b6015177ab2cdf5de8e580a688fa6d9bf1111c8b9790c82bc7bcdec2bf61cf64`)
- **Columns:**
  - `record_type` (`string`): Row kind in the flat social table (`observed_ad_card` vs `static_code_finding`). Values: `observed_ad_card`, `static_code_finding`. Non-empty: `42/42`.
  - `is_ad` (`boolean`): Boolean distinguishing observed social ad creative cards (`True`, n=4) from static APK code findings (`False`, n=2). Non-empty: `42/42`.
  - `record_id` (`string`): Unique card ID (`soccard_*`) or static code rule ID (`SOC_001`/`SOC_002`). Non-empty: `42/42`.
  - `platform` (`string`): 13+ social media platform (`instagram` or `tiktok`). Values: `instagram`, `tiktok`. Non-empty: `42/42`.
  - `brand_or_rule` (`string`): Advertiser handle for `observed_ad_card` rows or plain-English code-finding title for `static_code_finding` rows. Non-empty: `42/42`.
  - `category_id` (`string`): Social ad plane harm/finding slug (`alcohol` for age-restricted alcohol ads; `other` for general-audience baseline ads; `coppa_static` for static APK/SDK privacy code findings). Values: `alcohol`, `coppa_static`, `gambling`, `other`. Non-empty: `42/42`.
  - `is_harm_restricted` (`boolean`): Boolean strictly indicating whether an observed social ad (`is_ad=True`) promotes an age-restricted product (always `False` on `static_code_finding` rows). Non-empty: `42/42`.
  - `evidence_tier` (`string`): Evidentiary standard for the deceptive UX or social observation (`runtime_causal_verified`, `dom_geometry_verified`, `static_indicator`, `social:account-natural`, or `static_codebase`). Values: `social:account-natural`, `static_codebase`. Non-empty: `42/42`.
  - `seen_at_utc` (`string`): ISO-8601 UTC timestamp when the social ad frame was captured (blank for static APK code findings). Non-empty: `40/42`.
  - `image_path` (`string`): Relative path to the archived PNG/JPEG ad screenshot inside the public site (`img/social/...`). Non-empty: `40/42`.

### Companion Replication Files (`kidadlens_economy_bids_sample.csv` & `kidadlens_screening_validity.json`)

- **`datasets/kidadlens_economy_bids_sample.csv`** (1,024 rows across 13 strictly kids-eligible apps; 0 adult-rated titles; supporting `mobile_log_ols_v1` in `REPLICATION.md`):
  - `bid_idx`: 1-based bid observation index (1..1,024).
  - `app_cluster_id`: Anonymized host app cluster (`app_01`..`app_13`, ordered by bid count). Covariate support: ALL Android/Unity bids (947/947), ALL `is_tier1_broker=1` bids (413/413), and ALL `is_child_safe_contextual=1` bids (155/155) come from `app_01` (Subway Surfers, which has 0 banners and 0 gambling/finance bids); ALL iOS/AppLovin bids (77/77), ALL banners (20/20), and ALL gambling/finance bids (19/19) come from `app_02`..`app_13`.
  - `platform`: Mobile OS (`android` or `ios`).
  - `ad_format`: Placement format (`banner`, `interstitial`, or `rewarded`).
  - `is_interstitial`, `is_rewarded`: Binary indicators (reference category = `banner` in full sample; `rewarded` in Subway-Surfers-only sensitivity).
  - `is_mega_reach_app`: Binary indicator for `app_01` (Subway Surfers, 92.5% of sample; structurally collinear with Android/Unity mediation).
  - `is_tier1_broker`: Binary indicator matching exact `TIER1_NETWORKS` set (`admob`, `inmobi`, `vungle`, `liftoff`, `superawesome`, `ironsource`).
  - `is_child_safe_contextual`: Binary indicator for SuperAwesome (155 bids, all observed within `app_01` single-app benchmark).
  - `is_gambling_or_finance_advertiser`: Binary indicator for verified gambling or credit/loan advertisers (19 bids: 15 gambling + 4 Sezzle).
  - `cpm_usd`: Exact real-time clearing CPM in USD (strictly > 0; static waterfall floors excluded).
- **`datasets/kidadlens_screening_validity.json`**: Aggregate ground-truth census (`gt_items`, `positive`, `negative`, plus non-mutually-exclusive `risk=82` non-gambling risk items tracked alongside the 3 confirmed gambling positives), negative-sample audit reconciliation (`103,413` review negative decisions out of `114,605` total negative-sample records, excluding `10,862` `phash_skipped` deduplications and `330` `chain_of_custody_mismatch_open` items), v1 confirmed-positive recall (`k=3/3`, precision `1.35%` [0.46%–3.90%], `gt_items_without_verdict` routed to other screeners), and v2 confusion counts (`TP=0, recall=null` — v2 and non-gambling recall unmeasured). Network vantages: mobile/podcast captures run on residential `AS393552`; Colorado web GPC scans span residential `AS393552` (6,223 scans) and CU Boulder campus `AS104` (6,060 scans, plus 1 on `AS30058`).
