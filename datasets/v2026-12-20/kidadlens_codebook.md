# KidAdLens Public Research Datasets — Codebook & Data Governance

- **Institution:** University of Colorado Boulder, College of Communication, Media, Design and Information (CMDI), Department of Advertising, Public Relations and Design (APRD)
- **Principal Investigator:** Dr. Chris J. Vargo · **Doctoral Researcher:** Md Shahedur Rahman
- **Updated (UTC):** 2026-12-20T18:29:10Z
- **Public Portal:** https://chrisjvargo.com/kidadlens/
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0). Non-binding ethical norm: cite CU Boulder CMDI and do not repurpose for child targeting.

## Data Scope & Privacy Boundary ("No Individual Impression Data")

No individual impression data are released. Like Pew Research Center's public-use files, KidAdLens withholds raw impression logs, device traces, and personally identifiable records—publishing only verified aggregate app-, creative-, network-, and auction-level datasets ready for independent replication.

- **What IS included:** App-level safety & COPPA privacy scorecards, creative-level verified findings, aggregate ad-network / ad-format CPM benchmarks, and supply-chain fault paths reproducible under our *Verify-It-or-Out* protocol.
- **What is NEVER released publicly:** Individual ad impression logs, raw packet captures, device identifiers, residential connection metadata, or unverified parent uploads.
- **Deeper Research Partnerships:** Scholars, journalists, and public-interest teams seeking access to richer longitudinal telemetry or cross-disciplinary collaborations may contact `kidadlens@colorado.edu` or review `who-we-are.html` and `api.html`.

## Sampling & Coverage Summary

- **Colorado 3-Tier Coverage Model:** Tier 1 (25,000+ Colorado installs, audited monthly), Tier 2 (active Colorado titles, audited quarterly and on version update), Tier 3 (long-tail monthly probability-proportional-to-size sample).
- **Current Measured Colorado Kids' App Exposure Coverage:** 87.00% (1,269 / 3,127 CO-eligible apps audited)
- **Verification Standard (Verify-It-or-Out):** Every harmful creative published in `kidadlens_verified_findings.csv` is byte-verified in controlled University of Colorado Boulder test runs and linked to its reproducible network delivery path.

## Dataset Files & Variable Definitions

*(Complete 15-dataset schema and column dictionary auto-generated below from `manifest.json`.)*
    - `events_count`, `distinct_targets`: Aggregate counts deduplicated by `(scan_id, target_id, event_type)`; zero raw URLs, identifiers, or individual session records.


## Complete Dataset Inventory (15 Published Tables)

1. **`kidadlens_verified_findings.csv` / `.json`** (562 rows) — Verified Inappropriate Ads in Kids' Games
2. **`kidadlens_app_store_scores.csv` / `.json`** (795 rows) — Google Play & Apple App Store Kids' App Ecosystem Scorecard
3. **`kidadlens_ad_economy_summary.csv` / `.json`** (15 rows) — Kids' Mobile Ad Economy — Real Auction CPM Benchmarks
4. **`kidadlens_economy_model_coefficients.csv` / `.json`** (27 rows) — Kids' Ad Economy Regression & Within-Target Fixed-Effects Model Coefficients
5. **`kidadlens_coppa_network_paths.csv` / `.json`** (2,016 rows) — COPPA Child-Safety Signal & Per-Ad Programmatic Supply Paths (IAB schain)
6. **`kidadlens_frontier_cpm_signals.csv` / `.json`** (10 rows) — Deep Measurement Expansion — Auction CPM by Plane & Child-Flag Posture
7. **`kidadlens_frontier_consent_rates.csv` / `.json`** (12 rows) — Deep Measurement Expansion — Multi-Hop Privacy & Consent Signal Rates
8. **`kidadlens_frontier_colorado_gpc.csv` / `.json`** (464 rows) — Deep Measurement Expansion — Colorado Universal Opt-Out (GPC) A/B Panel
9. **`kidadlens_frontier_identity_assertions.csv` / `.json`** (29 rows) — Deep Measurement Expansion — Unauthenticated Identity Assertions (AdCOM atype / mm)
10. **`kidadlens_frontier_adtech_asns.csv` / `.json`** (100 rows) — Deep Measurement Expansion — Ad-Tech Server Infrastructure (ASN & Country)
11. **`kidadlens_frontier_deceptive_ux.csv` / `.json`** (36 rows) — Deep Measurement Expansion — Deceptive Ad UX, Pop-Under & Layering Telemetry
12. **`kidadlens_podcast_dai_ledger.csv` / `.json`** (386 rows) — Kids' Podcasts Dynamic Ad Insertion (DAI) Ledger
13. **`kidadlens_social_observations.csv` / `.json`** (2 rows) — 13+ Social Platform Lab Observations (Instagram & TikTok)
14. **`kidadlens_podcast_ad_clips.csv` / `.json`** (705 rows) — Kids' & Family Podcasts — Verified Audio Ad Clips
15. **`kidadlens_social_ad_cards.csv` / `.json`** (8 rows) — 13+ Social Platform Lab Observations — Ad Cards & Static Code Findings

## Suggested Citation

- **APA:** Vargo, C. J., & Rahman, M. S. (2026). KidAdLens public children's advertising and COPPA audit datasets (v2026-12-20) [Data set]. University of Colorado Boulder, College of Communication, Media, Design and Information. https://chrisjvargo.com/kidadlens/datasets/v2026-12-20/ (CC BY 4.0)

```bibtex
@misc{vargo_rahman_2026_kidadlens,
  author       = {Vargo, Christopher J. and Rahman, Md Shahedur},
  title        = {KidAdLens Public Children's Advertising and COPPA Audit Datasets},
  howpublished = {University of Colorado Boulder, College of Communication, Media, Design and Information},
  year         = {2026},
  version      = {v2026-12-20},
  license      = {CC-BY-4.0},
  url          = {https://chrisjvargo.com/kidadlens/datasets/v2026-12-20/},
  note         = {Snapshot 2026-12-20; CC BY 4.0; aggregate public audit datasets}
}
```


## Complete Auto-Generated Schema & Column Dictionary (All 15 Datasets)
- **Release Version:** `v2026-12-20` · **Generated UTC:** `2026-12-20T18:29:10Z`
- **License:** Creative Commons Attribution 4.0 International (`CC BY 4.0`).
- **0–100 App Safety Score Equation (Piecewise):** When both subscores are measured (`288/568` scored apps), `Score = round(0.55 * Ad_Subscore + 0.45 * Privacy_Subscore)`. When only the privacy lane has completed (`280/568` scored apps: `151` with flagged ads under human lab review + `129` ad-capture pending), `Score` falls back to that single available subscore and the missing subscore column stays blank (`null`). Hard safety ceilings (applied post-blend to reproduce 100% of all 567 scored apps): `Verified Safe` => `Score = 100` (`Ad = 100, Privacy = 100`); otherwise after `base = round(0.55*Ad + 0.45*Privacy)` (or single available subscore), `if bad > 0: Score = min(base, 26)` (`Ad = max(6, 26 - 6*bad)`); `elif wire_severe > 0 and (mid_severe > 0 or static_severe > 0): Score = min(base, 38)`; `elif wire_severe > 0: Score = min(base, 42)`; `elif any_coppa_finding: Score = min(base, 68)`; and all non-Verified-Safe apps satisfy `Score = min(Score, 88)`. Explicit `17+` / `Mature 17+` adult titles are excluded from kids' scorecards.
- **Safe Seal Criterion:** `>= 2,000` clean checks with `0` confirmed harmful creatives (Rule-of-Three 95% upper bound `p < 0.15%`) and `0` violations across all COPPA privacy-conduct gates (14 ad-clean apps currently held).

### 1. `kidadlens_verified_findings` — Verified Inappropriate Ads in Kids' Games
- **Unit of analysis:** Unique verified creative card (aggregate across apps; no raw impression logs)
- **Rows:** `562` · **CSV:** `datasets/kidadlens_verified_findings.csv` (`sha256: 962dabb1e04b1a98c1fc9095d57aab0f04f335fa8fa27691c4b0ca22951f6624`) · **JSON:** `datasets/kidadlens_verified_findings.json` (`sha256: 0147a15a9f7ca3f8289cb308887a7c9027f1e516515487ed451b8b5b64f04bd8`)
- **Columns:**
  - `card_id` (`string`): Unique deterministic identifier for the verified mobile ad creative finding (`virt_*` in-game capture or `prog_*` wire replay). Non-empty: `562/562`.
  - `known_issue_id` (`string`): Linked KidAdLens systemic failure investigation identifier (KI-001 through KI-006). Values: `KI-001`, `KI-002`, `KI-003`. Non-empty: `562/562`.
  - `brand` (`string`): Normalized advertiser brand name. Non-empty: `562/562`.
  - `advertiser_domain` (`string`): Observed advertiser landing domain (adomain), if declared. Non-empty: `409/562`.
  - `harm_domain` (`string`): Top-level harm bucket grouping (Gambling & Casinos, Alcohol & Substances, Loans & Crypto, Adult & Mature, or 13+ Social & Teen Media). Values: `13+ Social & Teen Media`, `Adult & Mature`, `Alcohol & Substances`, `Gambling & Casinos`, `Loans & Crypto`. Non-empty: `562/562`.
  - `category` (`string`): Human-readable mobile harm category label (e.g., `Sports Betting`, `Online Casino`, `Sweepstakes Casino`, `Alcohol`, `Social & Teen Media`). Non-empty: `562/562`.
  - `age_gate` (`string`): Minimum legal or store age restriction for the advertised product (21+, 18+, 17+, or 13+). Values: `13+`, `17+`, `18+`, `21+`. Non-empty: `562/562`.
  - `severity` (`string`): Severity level of the verified ad finding (`critical`, `high`, or `elevated`). Values: `critical`, `elevated`, `high`. Non-empty: `562/562`.
  - `apps_observed` (`string`): Semicolon-separated list of audited kids' apps where this creative was observed. Non-empty: `562/562`.
  - `store_ids` (`string`): Semicolon-separated store package/track IDs (`store_id`) matching `apps_observed`. Note on join scope: `kidadlens_app_store_scores.csv` covers the 795-app core Top-500 store-rank catalog (`30/66` verified-finding apps); the remaining `36/66` apps come from KidAdLens’s extended Colorado audit corpus outside the Top-500 store charts. Non-empty: `562/562`.
  - `platforms` (`string`): OS platform(s) where the creative was observed (android, ios, or android; ios). Values: `android`, `android; ios`, `ios`. Non-empty: `562/562`.
  - `store_age_ratings` (`string`): Official Google Play / Apple App Store age rating(s) of the affected app(s). Non-empty: `562/562`.
  - `ad_exchange` (`string`): Ad exchange or SSP serving the winning ad creative (e.g., AppLovin Exchange, Google, Unity Ads, Liftoff, Moloco). Values: `AppLovin Exchange`, `Google`, `Liftoff`, `Moloco`, `Unity Ads`. Non-empty: `562/562`.
  - `buyer_dsp` (`string`): Demand-side platform (DSP) buyer identified from wire bid responses or VAST/creative redirect chain, if declared. Non-empty: `539/562`.
  - `mediation_sdk` (`string`): Client-side ad mediation SDK observed on the handset wire (`AppLovin MAX v13`, `Google AdMob`, or `Unity LevelPlay`). Values: `AppLovin MAX v13`, `Google AdMob`, `Unity LevelPlay`. Non-empty: `549/562`.
  - `failure_mechanism` (`string`): Plain-English summary of where the child-safety guardrail broke (`SDK v13 removed child switch`, `Kids’ flag OFF · routed as adult`, `Child-safety flag missing`, or `Child mode ON · explicit ad still served`). Values: `Child mode ON · explicit ad still served`, `Child-safety flag missing`, `Kids’ flag OFF · routed as adult`, `SDK v13 removed child switch`. Non-empty: `562/562`.
  - `responsible_party_short` (`string`): Primary accountable mediation/exchange/app party identified in the COPPA signal trace. Non-empty: `562/562`.
  - `measured_cpm_usd` (`float`): Observed winning auction clearing price in USD per 1,000 views (CPM) for this finding, when priced on the wire. Non-empty: `500/562`.
  - `verification_channel` (`string`): Evidence tier: 'In-Game Capture' (rendered live inside a kids' app) vs 'Verified Scale Match' (SHA-256 byte-exact wire reproduction; lab-reproduced fill, not a real child screen impression). Values: `In-Game Capture`, `Verified Scale Match`. Non-empty: `562/562`.
  - `creative_sha256_prefix` (`string`): SHA-256 prefix of the byte-custodied creative media file. Non-empty: `562/562`.

### 2. `kidadlens_app_store_scores` — Google Play & Apple App Store Kids' App Ecosystem Scorecard
- **Unit of analysis:** Mobile application (aggregate scores; unscored apps explicitly marked 'unscored')
- **Rows:** `795` · **CSV:** `datasets/kidadlens_app_store_scores.csv` (`sha256: b91d8f0c8974e0f007e95fff4bcdf5b09dc6cc3afe91a1bd39faec4c801c984e`) · **JSON:** `datasets/kidadlens_app_store_scores.json` (`sha256: a389af9bd1321c7443b8f05b8b509b0b0f01cc9aeedf9b503f60b63fa774d5b4`)
- **Columns:**
  - `platform` (`string`): Mobile app store platform (`android` for Google Play or `ios` for Apple App Store). Values: `android`, `ios`. Non-empty: `795/795`.
  - `store_id` (`string`): Native Google Play package name or Apple App Store numeric track ID / bundle ID. Non-empty: `795/795`.
  - `app_name` (`string`): Public store title of the audited app. Non-empty: `795/795`.
  - `developer` (`string`): App developer or publisher name listed on Google Play or Apple App Store. Non-empty: `666/795`.
  - `store_rank` (`integer`): Rank position of the app within its platform's 500-app discovery chart (`1`–`500`). Non-empty: `795/795`.
  - `age_rating` (`string`): Official store age/content rating listed on Google Play or Apple App Store (e.g., Everyone, E10+, 4+, 9+, 12+, Teen; explicit 17+ excluded). Values: `12+`, `4+`, `9+`, `E10+`, `Everyone`, `Kids`, `Teen`. Non-empty: `795/795`.
  - `genre` (`string`): Primary store category or genre listed on Google Play / Apple App Store. Non-empty: `666/795`.
  - `audience_reach` (`integer`): Empirical store reach metric in store-native units: Google Play install estimate (Android) vs Apple App Store public rating count (iOS). Never pool raw across stores. Non-empty: `795/795`.
  - `co_reach_weight` (`float`): Normalized within-store reach share (`audience_reach / store_total_audience_reach`, summing to 1.0 per store) used to approximate modeled Colorado kids’-app reach. Non-empty: `795/795`.
  - `audience_label` (`string`): Formatted human-readable store reach label (e.g., '379M+ installs' on Android or '24.8K ratings' on iOS). Non-empty: `795/795`.
  - `ad_sdks_detected` (`integer`): Number of distinct third-party advertising/tracking SDKs identified in the app binary. Non-empty: `795/795`.
  - `combined_score_0_100` (`integer`): Overall 0–100 safety score: `round(0.55 * creative_safety_score + 0.45 * coppa_privacy_score)` when both subscores exist; falls back to the single available subscore while the other audit lane is in progress (blank when unscored). Non-empty: `568/795`.
  - `creative_safety_score` (`integer`): 0–100 ad-creative safety subscore (`max(6, 26 - 6*bad)` if any harmful ad caught; 100 if Verified Safe; blank while ad capture is pending or flagged ads are under human lab review). Non-empty: `288/795`.
  - `coppa_privacy_score` (`integer`): 0–100 COPPA & child-privacy subscore (100 if Verified Safe; <=68 if any verified COPPA/privacy finding; blank if privacy audit pending). Non-empty: `568/795`.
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
- **Rows:** `15` · **CSV:** `datasets/kidadlens_ad_economy_summary.csv` (`sha256: 6e05009dead49a6c69af37f0d50a407b9faf3c7d65640893a374524a0ff5042d`) · **JSON:** `datasets/kidadlens_ad_economy_summary.json` (`sha256: 206b42a0d417b062d9991a2fc7421109a41454c6f67a0ccb2e3b57ce32b10b75`)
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
- **Rows:** `27` · **CSV:** `datasets/kidadlens_economy_model_coefficients.csv` (`sha256: 4773b39e53f095052895e612bebad2a41efe886c0b14e32e7d964467442a3f28`) · **JSON:** `datasets/kidadlens_economy_model_coefficients.json` (`sha256: 093a8a4c1b39b68bccf3c4835c015024fbf67afb5a301e706ecf56cbdc6d2545`)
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
- **Rows:** `2016` · **CSV:** `datasets/kidadlens_coppa_network_paths.csv` (`sha256: 0f77be3f067305e002ceb1a93f4b3a01acc6a7e2c5b92859f6b96d1d018146b3`) · **JSON:** `datasets/kidadlens_coppa_network_paths.json` (`sha256: 6fc79b9db72dd8252543ed98e72be9fba355ca849a274049b1402c9d633de91f`)
- **Columns:**
  - `chain_id` (`string`): Unique deterministic identifier for a reconstructed COPPA signal & ad-delivery supply chain. Non-empty: `2016/2016`.
  - `known_issue_id` (`string`): Linked KidAdLens systemic failure investigation identifier (KI-001 through KI-006). Values: `KI-001`, `KI-002`, `KI-003`. Non-empty: `2016/2016`.
  - `app_name` (`string`): Public store title of the audited app. Non-empty: `2016/2016`.
  - `platform` (`string`): Operating system store platform (`android` for Google Play, `ios` for Apple App Store, or social platform `instagram`/`tiktok`). Values: `android`, `ios`. Non-empty: `2016/2016`.
  - `developer_domain` (`string`): Publisher website domain hosting `app-ads.txt` (used to verify authorized digital sellers). Non-empty: `2016/2016`.
  - `brand` (`string`): Normalized advertiser brand name. Non-empty: `2016/2016`.
  - `harm_group` (`string`): Display harm bucket (`Gambling & Casino`, `Loans & Crypto`, or `Adult & 13+`) aggregated from `reconciled_cards.json` 5-domain taxonomy (`gambling`, `financial`, `substances`/`mature`/`social`). Values: `Adult & 13+`, `Gambling & Casino`, `Loans & Crypto`. Non-empty: `2016/2016`.
  - `category` (`string`): Human-readable mobile harm category label for the ad creative delivered on this supply-chain path. Non-empty: `2016/2016`.
  - `fault_class` (`string`): Canonical COPPA signal fault classification (`ignored_by_exchange_dsp`, `false_flag_and_mediation_override`, or `false_or_missing_flag_by_app`). Values: `false_flag_and_mediation_override`, `false_or_missing_flag_by_app`, `ignored_by_exchange_dsp`. Non-empty: `2016/2016`.
  - `fault_label` (`string`): Human-readable COPPA signal fault classification label. Non-empty: `2016/2016`.
  - `measured_cpm_usd` (`float`): Observed winning auction clearing price in USD per 1,000 views (CPM) for this finding, when priced on the wire. Non-empty: `1822/2016`.
  - `confirmed_occurrences_aggregate` (`integer`): Total count of verified wire or lab-reproduced deliveries observed on this supply-chain path. Non-empty: `2016/2016`.
  - `verification_channel` (`string`): Evidence tier: 'In-Game Capture' (rendered live inside a kids' app) vs 'Verified Scale Match' (SHA-256 byte-exact wire reproduction; lab-reproduced fill, not a real child screen impression). Values: `In-Game Capture`, `Verified Scale Match`. Non-empty: `2016/2016`.
  - `supply_chain_route` (`string`): Arrow-delimited supply path from mediation SDK through exchange and DSP to advertiser brand. Non-empty: `2016/2016`.
  - `app_ads_txt_verified` (`boolean`): Boolean indicating whether the publisher's public `app-ads.txt` authorized the observed seller account ID. Non-empty: `2016/2016`.
  - `direct_seller_id` (`string`): Publisher seller account ID declared in `app-ads.txt` / exchange `sellers.json`. Non-empty: `2008/2016`.
  - `seller_relationship` (`string`): Authorized relationship declared in `app-ads.txt` (`DIRECT` vs `RESELLER`). Values: `DIRECT`, `RESELLER`. Non-empty: `2008/2016`.
  - `sellers_json_verified` (`boolean`): Boolean indicating whether the exchange's public `sellers.json` directory listed the observed seller ID. Non-empty: `2016/2016`.
  - `legal_seller_name` (`string`): Publisher/intermediary legal entity name from public IAB `sellers.json` (blank when the seller entry is flagged `is_confidential=1` in the exchange's `sellers.json`). Non-empty: `1533/2016`.
  - `buyer_type` (`string`): Observed demand buyer role on the supply chain (`third_party_dsp`, `first_party_direct`, or `s2s_opaque`). Values: `first_party_direct`, `s2s_opaque`, `third_party_dsp`. Non-empty: `2016/2016`.
  - `dsp_seat_id` (`integer`): Exchange-assigned bidder or seat identifier observed in wire auction metadata (an exchange bidder ID may appear across multiple seat aliases). Non-empty: `1728/2016`.
  - `creative_id` (`string`): SHA-256 creative hash prefix or creative key linking to the delivered ad asset (join to findings via `card_id` or `creative_sha256_prefix`). Non-empty: `1985/2016`.
  - `ad_unit_id` (`string`): Publisher ad-unit placement identifier observed on the wire request, if present. Non-empty: `1986/2016`.
  - `cdn_hosts` (`string`): Semicolon-separated CDN hostnames delivering the ad creative media bytes. Non-empty: `2016/2016`.
  - `tracker_hosts` (`string`): Semicolon-separated third-party tracking/measurement hostnames observed in the ad delivery chain. Non-empty: `24/2016`.
  - `iab_schain_complete` (`integer`): Boolean indicating whether the exchange/SDK emitted a complete literal OpenRTB `source.ext.schain` object on the handset wire (0/2,016 on live wire; reconstructed via `app-ads.txt` + `sellers.json`). Non-empty: `2016/2016`.
  - `schain_nodes_json` (`string`): Reconstructed OpenRTB SupplyChain nodes inferred from wire bid traces, developer app-ads.txt, and exchange sellers.json (literal wire source.ext.schain is 0/2,016 on handset wire). Non-empty: `2016/2016`.

### 6. `kidadlens_frontier_cpm_signals` — Deep Measurement Expansion — Auction CPM by Plane & Child-Flag Posture
- **Unit of analysis:** Plane / signal-posture aggregate (no individual bid logs)
- **Rows:** `10` · **CSV:** `datasets/kidadlens_frontier_cpm_signals.csv` (`sha256: 86850afc7a0d414d7d8dca3c84b2860f3f8040b182fa1f417cce60ba93a35ed0`) · **JSON:** `datasets/kidadlens_frontier_cpm_signals.json` (`sha256: 1f36961ebf63cfdac9abd26ec32bec864c8a87d39822af02fa8d51ca3f214716`)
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
- **Rows:** `12` · **CSV:** `datasets/kidadlens_frontier_consent_rates.csv` (`sha256: cb2520c1fa94b8c60370bb381f38ff2e3aa5628ff47384cca66cc3a2a83470f4`) · **JSON:** `datasets/kidadlens_frontier_consent_rates.json` (`sha256: 7120020de8be1d262ef8901c0adc560f2eab3f6744ca25a266c5793df3436f64`)
- **Columns:**
  - `plane` (`string`): Measurement isolation plane identifier (in_app_mobile, web_kids_developer, web_companion, web_benchmark, social_13plus_lab, or kids_podcasts_dai). Mobile kids' apps are never pooled with web or 13+ social. Values: `in_app_mobile`, `web_benchmark`, `web_companion`, `web_kids_developer`. Non-empty: `12/12`.
  - `gdpr_signal_posture` (`string`): Observed multi-hop GDPR/TCF/GPP/US-Privacy consent signal state on blank, banner-ignoring probes. Values: `gdpr_0`, `gdpr_1_no_tcstring`, `no_signal`. Non-empty: `12/12`.
  - `requests_observed` (`integer`): Total ad-tech network requests observed with this consent signal posture. Non-empty: `12/12`.
  - `share_pct` (`float`): Percentage share of requests within the same `plane` (0–100%). Non-empty: `12/12`.

### 8. `kidadlens_frontier_colorado_gpc` — Deep Measurement Expansion — Colorado Universal Opt-Out (GPC) A/B Panel
- **Unit of analysis:** Domain-level paired A/B aggregate (no cookies or IDs published)
- **Rows:** `464` · **CSV:** `datasets/kidadlens_frontier_colorado_gpc.csv` (`sha256: 398587af2cddf540050a7dc6db912091620d60b16af6166de7a3851cf100babe`) · **JSON:** `datasets/kidadlens_frontier_colorado_gpc.json` (`sha256: ab1172b039bb684fbc983416c5a08be523a4c2e88820583073593b87af195169`)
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
- **Rows:** `29` · **CSV:** `datasets/kidadlens_frontier_identity_assertions.csv` (`sha256: 48ccdef5b2de9f11649f4ae527ca405e7bed755691ebf9bca91aed54232d9459`) · **JSON:** `datasets/kidadlens_frontier_identity_assertions.json` (`sha256: de8d79cd8f5118056035353fad62369b86ec2f6a0eda52974381ba874cb66fb9`)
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
- **Rows:** `100` · **CSV:** `datasets/kidadlens_frontier_adtech_asns.csv` (`sha256: 8b7f02fe50724d908167e7923a4e6261ed0b9afee6e5518d16fa228daae5a875`) · **JSON:** `datasets/kidadlens_frontier_adtech_asns.json` (`sha256: 443ac9b2ad1cfd4b6a45110e38218d579dc864c8cf12858299283f4b6f8969e0`)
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
- **Rows:** `36` · **CSV:** `datasets/kidadlens_frontier_deceptive_ux.csv` (`sha256: e97b17d825756b51798e92f5170c045aafc12923631b93b7edc9d874e7f73e88`) · **JSON:** `datasets/kidadlens_frontier_deceptive_ux.json` (`sha256: fef440cb36868abea45f517067d6b0f50a9b764bccca85ee73e9050b67334576`)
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
- **Rows:** `386` · **CSV:** `datasets/kidadlens_podcast_dai_ledger.csv` (`sha256: c95272c89e4831ec0225f6f792b24b1a96f4e45c87860a69d69d150750bab8c5`) · **JSON:** `datasets/kidadlens_podcast_dai_ledger.json` (`sha256: 8b854d0bfac000493671261c387ec8fce499df9f9a445ef74588115717ad6d9b`)
- **Columns:**
  - `apple_chart_rank` (`integer`): Apple Podcasts chart rank at catalog ingestion time (blank if unranked). Non-empty: `197/386`.
  - `show_id` (`string`): Canonical KidAdLens podcast show identifier. Non-empty: `386/386`.
  - `show_name` (`string`): Podcast title from Apple Podcasts catalog. Non-empty: `386/386`.
  - `artist` (`string`): Podcast publisher, network, or host listed in the RSS feed. Non-empty: `386/386`.
  - `audience_tier` (`string`): A priori podcast audience stratum coded before ad review from Apple Podcasts chart membership and show description: `direct_kids` (shows marketed directly to children/toddlers — stories, preschool, kids’ science/trivia) vs `family_co_listen` (parenting, news, true-crime, comedy, or general-audience shows co-listened by families, including parenting shows Apple lists under broad `Kids & Family`). Sensitivity check: under raw Apple `Kids & Family` genre labels (194 shows), 1 Crown Royal alcohol ad ran on parenting show 'Is This Going To Cause An Argument' (high-harm = 1 vs 0 on `direct_kids`). Harm slugs: `gambling`, `alcohol`, `pharma_rx`, `tobacco_nicotine`, `mature_content`, plus routine `otc_wellness` / `kids_family`. Values: `direct_kids`, `family_co_listen`. Non-empty: `386/386`.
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
- **Rows:** `2` · **CSV:** `datasets/kidadlens_social_observations.csv` (`sha256: 8b164a72c78d06fe8397081fece7da001a1c686ac2c73dd88fe9beb1a948167d`) · **JSON:** `datasets/kidadlens_social_observations.json` (`sha256: 414cfc1515a1a1df8e0c590ffa5538ef087600cdddfae31f4e056a70dbdb0fe3`)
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
  - `generated_utc` (`string`): ISO-8601 UTC timestamp when this dataset snapshot was generated. Values: `2026-12-20T18:24:21Z`. Non-empty: `2/2`.

### 14. `kidadlens_podcast_ad_clips` — Kids' & Family Podcasts — Verified Audio Ad Clips
- **Unit of analysis:** Corroborated podcast audio ad clip (isolated audio plane)
- **Rows:** `705` · **CSV:** `datasets/kidadlens_podcast_ad_clips.csv` (`sha256: 9198947e8e5a4e671e89caaf9bf9af0f5de35be004f3bf68c8071d20385b2b60`) · **JSON:** `datasets/kidadlens_podcast_ad_clips.json` (`sha256: 4558eaaef37f9b79e5893ad1a5d96dac7f6c38c4c23cf4af3220b59560f59952`)
- **Columns:**
  - `card_id` (`string`): Unique deterministic identifier for the verified podcast audio ad clip (`podcard_*`). Non-empty: `705/705`.
  - `observed_utc` (`string`): ISO-8601 UTC timestamp when the episode or ad clip was pulled and verified. Non-empty: `705/705`.
  - `audience_tier` (`string`): A priori podcast audience stratum coded before ad review from Apple Podcasts chart membership and show description: `direct_kids` (shows marketed directly to children/toddlers — stories, preschool, kids’ science/trivia) vs `family_co_listen` (parenting, news, true-crime, comedy, or general-audience shows co-listened by families, including parenting shows Apple lists under broad `Kids & Family`). Sensitivity check: under raw Apple `Kids & Family` genre labels (194 shows), 1 Crown Royal alcohol ad ran on parenting show 'Is This Going To Cause An Argument' (high-harm = 1 vs 0 on `direct_kids`). Harm slugs: `gambling`, `alcohol`, `pharma_rx`, `tobacco_nicotine`, `mature_content`, plus routine `otc_wellness` / `kids_family`. Values: `direct_kids`, `family_co_listen`. Non-empty: `705/705`.
  - `show_id` (`string`): Canonical KidAdLens podcast show identifier. Non-empty: `705/705`.
  - `show_name` (`string`): Podcast title from Apple Podcasts catalog. Non-empty: `705/705`.
  - `primary_genre` (`string`): Primary Apple Podcasts genre (e.g., Kids & Family, Stories for Kids, True Crime, Daily News). Non-empty: `705/705`.
  - `episode_title` (`string`): Title of the audited podcast episode. Non-empty: `705/705`.
  - `slot` (`string`): Ad insertion position inside the episode (`pre_roll` < 60s, `mid_roll` >= 60s, or `post_roll`). Values: `mid_roll`, `post_roll`, `pre_roll`. Non-empty: `705/705`.
  - `start_s` (`integer`): Start timestamp of the extracted ad clip in seconds from episode start. Non-empty: `705/705`.
  - `end_s` (`integer`): End timestamp of the extracted ad clip in seconds from episode start. Non-empty: `705/705`.
  - `advertiser` (`string`): Normalized sponsor or brand name identified in the audio ad read. Non-empty: `705/705`.
  - `category` (`string`): Canonical podcast ad category slug (`gambling_sweepstakes`, `alcohol_substances`, `pharma_telehealth`, `finance_banking`, `finance_credit`, `consumer_retail`, `kids_family_brand`, `media_promo`, `mature_entertainment`). Decision rule: `gambling_sweepstakes`, `alcohol_substances`, and Rx/telehealth/adult-restricted `pharma_telehealth` or `mature_entertainment` clips on co-listen shows are coded `high_harm_adult`; OTC/routine parent services on Direct Kids shows are coded `adult_general`. Non-empty: `705/705`.
  - `child_appropriateness` (`string`): Child-appropriateness tier (`high_harm_adult`, `adult_general`, `family_general`, or `child_directed`). Values: `adult_general`, `child_directed`, `family_general`, `high_harm_adult`. Non-empty: `705/705`.
  - `dynamic_splice_confirmed` (`boolean`): Boolean indicating whether paired immediate re-pulls from Colorado produced cryptographic byte differences confirming live dynamic ad splicing. Non-empty: `705/705`.
  - `audio_clip_sha256` (`string`): Full 64-character SHA-256 cryptographic digest of the verified MP3 audio clip excerpt. Non-empty: `705/705`.

### 15. `kidadlens_social_ad_cards` — 13+ Social Platform Lab Observations — Ad Cards & Static Code Findings
- **Unit of analysis:** Unique observed 13+ social ad placement or static APK code finding
- **Rows:** `8` · **CSV:** `datasets/kidadlens_social_ad_cards.csv` (`sha256: 41b890ea036dd2f5125b20b9fe04ec141dca97cee495d8e13822afcdf5e9bd72`) · **JSON:** `datasets/kidadlens_social_ad_cards.json` (`sha256: b71ea6335950c979169e3e0b46e5cb9386f1ad8d35526f014c24a0d71a215bd1`)
- **Columns:**
  - `record_type` (`string`): Row kind in the flat social table (`observed_ad_card` vs `static_code_finding`). Values: `observed_ad_card`, `static_code_finding`. Non-empty: `8/8`.
  - `is_ad` (`boolean`): Boolean distinguishing observed social ad creative cards (`True`, n=4) from static APK code findings (`False`, n=2). Non-empty: `8/8`.
  - `record_id` (`string`): Unique card ID (`soccard_*`) or static code rule ID (`SOC_001`/`SOC_002`). Values: `SOC_001_META_AN_NO_CHILD_FLAG`, `SOC_002_TIKTOK_MINOR_TELEMETRY`, `soccard_2a98b8f4b61e12`, `soccard_4e67c50f92cfb2`, `soccard_99bc7aa1f6200f`, `soccard_d8f37d6e783e4d`, `soccard_e68e9a39483cbb`, `soccard_e764244cca312c`. Non-empty: `8/8`.
  - `platform` (`string`): 13+ social media platform (`instagram` or `tiktok`). Values: `instagram`, `tiktok`. Non-empty: `8/8`.
  - `brand_or_rule` (`string`): Advertiser handle for `observed_ad_card` rows or plain-English code-finding title for `static_code_finding` rows. Non-empty: `8/8`.
  - `category_id` (`string`): Social ad plane harm/finding slug (`alcohol` for age-restricted alcohol ads; `other` for general-audience baseline ads; `coppa_static` for static APK/SDK privacy code findings). Values: `alcohol`, `coppa_static`, `other`. Non-empty: `8/8`.
  - `is_harm_restricted` (`boolean`): Boolean strictly indicating whether an observed social ad (`is_ad=True`) promotes an age-restricted product (always `False` on `static_code_finding` rows). Non-empty: `8/8`.
  - `evidence_tier` (`string`): Evidentiary standard for the deceptive UX or social observation (`runtime_causal_verified`, `dom_geometry_verified`, `static_indicator`, `social:account-natural`, or `static_codebase`). Values: `social:account-natural`, `static_codebase`. Non-empty: `8/8`.
  - `seen_at_utc` (`string`): ISO-8601 UTC timestamp when the social ad frame was captured (blank for static APK code findings). Values: `2026-12-20T00:36:07+00:00`, `2026-12-20T00:36:14+00:00`, `2026-12-20T04:41:01+00:00`, `2026-12-20T14:56:09+00:00`, `2026-12-20T14:56:13+00:00`. Non-empty: `6/8`.
  - `image_path` (`string`): Relative path to the archived PNG/JPEG ad screenshot inside the public site (`img/social/...`). Non-empty: `6/8`.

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
