# KidAdLens Public Research Datasets — Codebook & Data Governance

- **Institution:** University of Colorado Boulder, College of Communication, Media, Design and Information (CMDI), Department of Advertising, Public Relations and Design (APRD)
- **Principal Investigator:** Dr. Chris J. Vargo · **Doctoral Researcher:** Md Shahedur Rahman
- **Updated (UTC):** 2026-12-20T02:43:36Z
- **Public Portal:** https://chrisjvargo.com/kidadlens/
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — Creative Commons Attribution 4.0 International (CC BY 4.0). Non-binding ethical norm: cite CU Boulder CMDI and do not repurpose for child targeting.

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

1. **`kidadlens_verified_findings.csv` / `.json`** (570 rows)
   - `card_id`: Stable KidAdLens identifier for a unique verified creative.
   - `known_issue_id`: Systemic investigation grouping (`KI-001` AppLovin MAX/Exchange, `KI-002` Unity LevelPlay/Kayzen, `KI-003` Google AdMob/Toddler Apps).
   - `harm_domain`, `category`, `age_gate`, `severity`: Standardized child-appropriateness classification.
   - `ad_exchange`, `buyer_dsp`, `mediation_sdk`, `failure_mechanism`: Verified programmatic route and exact point where child protection failed.
   - `measured_cpm_usd`: Decrypted winning auction bid (USD per 1,000 impressions) only where directly measured in bid telemetry; blank otherwise.

2. **`kidadlens_app_store_scores.csv` / `.json`** (795 rows)
   - `platform`, `store_id`, `app_name`, `developer`, `store_rank`, `age_rating`: Store listing metadata across Google Play and Apple App Store.
   - `combined_score_0_100`, `creative_safety_score`, `coppa_privacy_score`: Composite and sub-scores (`0–100`; blank when `safety_tier == "unscored"`—never assumed safe or unsafe).
   - `graduated_verified_safe`: `True` only after clearing `>= 2,000` distinct clean ad creative reviews and zero COPPA/CPA privacy conduct flags.

3. **`kidadlens_ad_economy_summary.csv` / `.json`** (14 rows)
   - `dimension`, `group_label`, `child_safe_network`: Grouping dimension (`ad_network`, `ad_format`, or `benchmark_summary`).
   - `real_bids_analyzed`, `avg_cpm_usd`, `median_cpm_usd`, `max_cpm_usd`: Summary statistics strictly excluding static mediation waterfall floors.

4. **`kidadlens_coppa_network_paths.csv` / `.json`** (2002 rows)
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

## Suggested Citation

- **APA:** Vargo, C. J., & Rahman, M. S. (2026). *KidAdLens Public Research Datasets: Children's Mobile Advertising Safety & COPPA Transparency* [Dataset]. University of Colorado Boulder, College of Communication, Media, Design and Information. https://chrisjvargo.com/kidadlens/datasets.html


## Complete Auto-Generated Schema & Column Dictionary (All 14 Datasets)
- **Release Version:** `v2026-12-20` · **Generated UTC:** `2026-12-20T02:43:36Z`
- **License:** Creative Commons Attribution 4.0 International (`CC BY 4.0`).
- **0–100 App Safety Score Equation:** `Score = round(0.55 * Ad_Subscore + 0.45 * Privacy_Subscore)` with hard safety ceilings (`confirmed_harmful_creatives > 0` caps `Ad_Subscore <= 20` and tier at `Critical`). Explicit `17+` / `Mature 17+` adult titles are excluded from kids' scorecards.
- **Safe Seal Criterion:** `>= 2,000` clean checks with `0` confirmed harmful creatives (Rule-of-Three 95% upper bound `p < 0.15%`) and `0` violations across 14 COPPA-hold rules.

### 1. `kidadlens_verified_findings` — Verified Inappropriate Ads in Kids' Games
- **Unit of analysis:** Unique verified creative card (aggregate across apps; no raw impression logs)
- **Rows:** `570` · **CSV:** `datasets/kidadlens_verified_findings.csv` (`sha256: f619e66a7804bef5ec22a58627245b37abb35dd891471fe59a40a350255c8549`) · **JSON:** `datasets/kidadlens_verified_findings.json` (`sha256: f3c67ad761af9dec9306471b362c76836fe23c790fbbd24be8d5d46698701859`)
- **Columns:**
  - `card_id` (`string`): Unique identifier for the verified ad creative finding. Non-empty: `570/570`.
  - `known_issue_id` (`string`): Aggregate known issue id exported from verified KidAdLens snapshot. Values: `KI-001`, `KI-002`, `KI-003`. Non-empty: `570/570`.
  - `brand` (`string`): Normalized advertiser brand name. Non-empty: `570/570`.
  - `advertiser_domain` (`string`): Observed advertiser landing domain (adomain), if declared. Non-empty: `415/570`.
  - `harm_domain` (`string`): Aggregate harm domain exported from verified KidAdLens snapshot. Values: `13+ Social & Media`, `Adult & Mature`, `Alcohol & Substances`, `Gambling & Casinos`, `Loans & Crypto`. Non-empty: `570/570`.
  - `category` (`string`): Aggregate category exported from verified KidAdLens snapshot. Non-empty: `570/570`.
  - `age_gate` (`string`): Aggregate age gate exported from verified KidAdLens snapshot. Values: `13+`, `17+`, `18+`, `21+`. Non-empty: `570/570`.
  - `severity` (`string`): Aggregate severity exported from verified KidAdLens snapshot. Values: `critical`, `elevated`, `high`. Non-empty: `570/570`.
  - `apps_observed` (`string`): Semicolon-separated list of audited kids' apps where this creative was observed. Non-empty: `570/570`.
  - `platforms` (`string`): OS platform(s) where the creative was observed (android, ios, or android; ios). Values: `android`, `android; ios`, `ios`. Non-empty: `570/570`.
  - `store_age_ratings` (`string`): Official Google Play / Apple App Store age rating(s) of the affected app(s). Non-empty: `570/570`.
  - `ad_exchange` (`string`): Aggregate ad exchange exported from verified KidAdLens snapshot. Values: `AppLovin Exchange`, `Google`, `Liftoff`, `Moloco`, `Unity Ads`. Non-empty: `570/570`.
  - `buyer_dsp` (`string`): Aggregate buyer dsp exported from verified KidAdLens snapshot. Non-empty: `539/570`.
  - `mediation_sdk` (`string`): Aggregate mediation sdk exported from verified KidAdLens snapshot. Values: `AppLovin MAX v13`, `Google AdMob`, `Unity LevelPlay`. Non-empty: `550/570`.
  - `failure_mechanism` (`string`): Aggregate failure mechanism exported from verified KidAdLens snapshot. Values: `Child mode ON · explicit ad still served`, `Child-safety flag missing`, `Kids’ flag OFF · routed as adult`, `SDK v13 removed child switch`, `Toddler app sent kids’ flag OFF`. Non-empty: `570/570`.
  - `responsible_party_short` (`string`): Primary accountable mediation/exchange/app party identified in the COPPA signal trace. Non-empty: `570/570`.
  - `measured_cpm_usd` (`float`): Aggregate measured cpm usd exported from verified KidAdLens snapshot. Non-empty: `500/570`.
  - `verification_channel` (`string`): Evidence tier: 'In-Game Capture' (rendered live inside a kids' app) vs 'Verified Scale Match' (SHA-256 byte-exact wire reproduction; lab-reproduced fill, not a real child screen impression). Values: `In-Game Capture`, `Verified Scale Match`. Non-empty: `570/570`.
  - `creative_sha256_prefix` (`string`): SHA-256 prefix of the byte-custodied creative media file. Non-empty: `570/570`.

### 2. `kidadlens_app_store_scores` — Google Play & Apple App Store Kids' App Ecosystem Scorecard
- **Unit of analysis:** Mobile application (aggregate scores; unscored apps explicitly marked 'unscored')
- **Rows:** `795` · **CSV:** `datasets/kidadlens_app_store_scores.csv` (`sha256: dfc957767f5a795384eccc4b3f00ae2751b20b9e9580a9af7f212e311434958d`) · **JSON:** `datasets/kidadlens_app_store_scores.json` (`sha256: d4cb149d1be0cfb4ddb4c563bedc113abdb2d94c172585ee987d5eca89bfab90`)
- **Columns:**
  - `platform` (`string`): Aggregate platform exported from verified KidAdLens snapshot. Values: `android`, `ios`. Non-empty: `795/795`.
  - `store_id` (`string`): Aggregate store id exported from verified KidAdLens snapshot. Non-empty: `795/795`.
  - `app_name` (`string`): Aggregate app name exported from verified KidAdLens snapshot. Non-empty: `795/795`.
  - `developer` (`string`): Aggregate developer exported from verified KidAdLens snapshot. Non-empty: `666/795`.
  - `store_rank` (`integer`): Aggregate store rank exported from verified KidAdLens snapshot. Non-empty: `795/795`.
  - `age_rating` (`string`): Aggregate age rating exported from verified KidAdLens snapshot. Values: `12+`, `4+`, `9+`, `E10+`, `Everyone`, `Kids`, `Teen`. Non-empty: `795/795`.
  - `genre` (`string`): Aggregate genre exported from verified KidAdLens snapshot. Non-empty: `666/795`.
  - `audience_reach` (`integer`): Empirical store reach metric in store-native units: Google Play install estimate (Android) vs Apple App Store public rating count (iOS). Never pool raw across stores. Non-empty: `795/795`.
  - `audience_label` (`string`): Aggregate audience label exported from verified KidAdLens snapshot. Non-empty: `795/795`.
  - `ad_sdks_detected` (`integer`): Aggregate ad sdks detected exported from verified KidAdLens snapshot. Non-empty: `795/795`.
  - `combined_score_0_100` (`integer`): Aggregate combined score 0 100 exported from verified KidAdLens snapshot. Non-empty: `567/795`.
  - `creative_safety_score` (`integer`): Aggregate creative safety score exported from verified KidAdLens snapshot. Non-empty: `438/795`.
  - `coppa_privacy_score` (`integer`): Aggregate coppa privacy score exported from verified KidAdLens snapshot. Non-empty: `567/795`.
  - `safety_tier` (`string`): Aggregate safety tier exported from verified KidAdLens snapshot. Values: `caution`, `clean_so_far`, `critical`, `unscored`, `verified_safe`. Non-empty: `795/795`.
  - `creatives_reviewed_aggregate` (`integer`): Total ad creatives and clean screen checks inspected for this app across audit sessions. Non-empty: `795/795`.
  - `verified_harmful_creatives` (`integer`): Count of byte-verified harmful/inappropriate creatives confirmed on this app. Non-empty: `795/795`.
  - `graduated_verified_safe` (`boolean`): Aggregate graduated verified safe exported from verified KidAdLens snapshot. Non-empty: `795/795`.
  - `status_summary` (`string`): Aggregate status summary exported from verified KidAdLens snapshot. Non-empty: `795/795`.

### 3. `kidadlens_ad_economy_summary` — Kids' Mobile Ad Economy — Real Auction CPM Benchmarks
- **Unit of analysis:** Network / ad-format aggregate (no individual auction or impression rows)
- **Rows:** `14` · **CSV:** `datasets/kidadlens_ad_economy_summary.csv` (`sha256: 800179f32c9351c9daee3f5c452660473660515457e108659eaacb408809d4a8`) · **JSON:** `datasets/kidadlens_ad_economy_summary.json` (`sha256: dd85d3c113680dcdac7a5f9153a16a69400fd518645d1d964aa5fe15484d0939`)
- **Columns:**
  - `dimension` (`string`): Aggregate dimension exported from verified KidAdLens snapshot. Values: `ad_format`, `ad_network`, `benchmark_summary`. Non-empty: `14/14`.
  - `group_label` (`string`): Aggregate group label exported from verified KidAdLens snapshot. Non-empty: `14/14`.
  - `child_safe_network` (`boolean`): Aggregate child safe network exported from verified KidAdLens snapshot. Non-empty: `10/14`.
  - `real_bids_analyzed` (`integer`): Number of real winning auction bids analyzed (static waterfall floors strictly excluded). Non-empty: `14/14`.
  - `avg_cpm_usd` (`float`): Aggregate avg cpm usd exported from verified KidAdLens snapshot. Non-empty: `14/14`.
  - `median_cpm_usd` (`float`): Aggregate median cpm usd exported from verified KidAdLens snapshot. Non-empty: `13/14`.
  - `max_cpm_usd` (`float`): Aggregate max cpm usd exported from verified KidAdLens snapshot. Non-empty: `12/14`.

### 4. `kidadlens_coppa_network_paths` — COPPA Child-Safety Signal & Per-Ad Programmatic Supply Paths (IAB schain)
- **Unit of analysis:** Unique verified delivery path (aggregate occurrence count; no individual session logs)
- **Rows:** `2002` · **CSV:** `datasets/kidadlens_coppa_network_paths.csv` (`sha256: c41fc0a59fe6a1fd9bd187c7891da60682840913462c35c0bb3fd982b9e5f0da`) · **JSON:** `datasets/kidadlens_coppa_network_paths.json` (`sha256: 6a65f3d1e8d0133652f2d152daa2628af7e005d24d17e539637506d514f74862`)
- **Columns:**
  - `chain_id` (`string`): Aggregate chain id exported from verified KidAdLens snapshot. Non-empty: `2002/2002`.
  - `known_issue_id` (`string`): Aggregate known issue id exported from verified KidAdLens snapshot. Values: `KI-001`, `KI-002`, `KI-003`. Non-empty: `2002/2002`.
  - `app_name` (`string`): Aggregate app name exported from verified KidAdLens snapshot. Non-empty: `2002/2002`.
  - `platform` (`string`): Aggregate platform exported from verified KidAdLens snapshot. Values: `android`, `ios`. Non-empty: `2002/2002`.
  - `developer_domain` (`string`): Aggregate developer domain exported from verified KidAdLens snapshot. Non-empty: `2002/2002`.
  - `brand` (`string`): Normalized advertiser brand name. Non-empty: `2002/2002`.
  - `harm_group` (`string`): Aggregate harm group exported from verified KidAdLens snapshot. Values: `Adult & 13+`, `Gambling & Casino`, `Loans & Crypto`. Non-empty: `2002/2002`.
  - `category` (`string`): Aggregate category exported from verified KidAdLens snapshot. Non-empty: `2002/2002`.
  - `fault_class` (`string`): Aggregate fault class exported from verified KidAdLens snapshot. Values: `false_flag_and_mediation_override`, `false_or_missing_flag_by_app`, `ignored_by_exchange_dsp`. Non-empty: `2002/2002`.
  - `fault_label` (`string`): Aggregate fault label exported from verified KidAdLens snapshot. Non-empty: `2002/2002`.
  - `measured_cpm_usd` (`float`): Aggregate measured cpm usd exported from verified KidAdLens snapshot. Non-empty: `1805/2002`.
  - `confirmed_occurrences_aggregate` (`integer`): Aggregate confirmed occurrences aggregate exported from verified KidAdLens snapshot. Non-empty: `2002/2002`.
  - `verification_channel` (`string`): Evidence tier: 'In-Game Capture' (rendered live inside a kids' app) vs 'Verified Scale Match' (SHA-256 byte-exact wire reproduction; lab-reproduced fill, not a real child screen impression). Values: `In-Game Capture`, `Verified Scale Match`. Non-empty: `2002/2002`.
  - `supply_chain_route` (`string`): Aggregate supply chain route exported from verified KidAdLens snapshot. Non-empty: `2002/2002`.
  - `app_ads_txt_verified` (`boolean`): Aggregate app ads txt verified exported from verified KidAdLens snapshot. Non-empty: `2002/2002`.
  - `direct_seller_id` (`string`): Aggregate direct seller id exported from verified KidAdLens snapshot. Non-empty: `1989/2002`.
  - `seller_relationship` (`string`): Aggregate seller relationship exported from verified KidAdLens snapshot. Values: `DIRECT`, `RESELLER`. Non-empty: `1989/2002`.
  - `sellers_json_verified` (`boolean`): Aggregate sellers json verified exported from verified KidAdLens snapshot. Non-empty: `2002/2002`.
  - `legal_seller_name` (`string`): Aggregate legal seller name exported from verified KidAdLens snapshot. Non-empty: `1521/2002`.
  - `buyer_type` (`string`): Aggregate buyer type exported from verified KidAdLens snapshot. Values: `first_party_direct`, `s2s_opaque`, `third_party_dsp`. Non-empty: `2002/2002`.
  - `dsp_seat_id` (`integer`): Aggregate dsp seat id exported from verified KidAdLens snapshot. Non-empty: `1716/2002`.
  - `creative_id` (`string`): Aggregate creative id exported from verified KidAdLens snapshot. Non-empty: `1963/2002`.
  - `ad_unit_id` (`string`): Aggregate ad unit id exported from verified KidAdLens snapshot. Non-empty: `1964/2002`.
  - `cdn_hosts` (`string`): Aggregate cdn hosts exported from verified KidAdLens snapshot. Non-empty: `2002/2002`.
  - `tracker_hosts` (`string`): Aggregate tracker hosts exported from verified KidAdLens snapshot. Non-empty: `24/2002`.
  - `iab_schain_complete` (`integer`): Aggregate iab schain complete exported from verified KidAdLens snapshot. Non-empty: `2002/2002`.
  - `schain_nodes_json` (`string`): Reconstructed OpenRTB SupplyChain nodes inferred from wire bid traces, developer app-ads.txt, and exchange sellers.json (literal wire source.ext.schain is 0/1,994 on handset wire). Non-empty: `2002/2002`.

### 5. `kidadlens_frontier_cpm_signals` — Deep Measurement Expansion — Auction CPM by Plane & Child-Flag Posture
- **Unit of analysis:** Plane / signal-posture aggregate (no individual bid logs)
- **Rows:** `10` · **CSV:** `datasets/kidadlens_frontier_cpm_signals.csv` (`sha256: 64584fa4ab0c2d96adb6f497f4abbcd562b40785c0a8b51e320b36f160f94762`) · **JSON:** `datasets/kidadlens_frontier_cpm_signals.json` (`sha256: 1eb48905648ee9dc698ebe16826b38fa5c77fc1db48ab6651b0cde6134f32007`)
- **Columns:**
  - `plane` (`string`): Measurement isolation plane (in_app_mobile, web_kids_developer, web_benchmark, social_13plus_lab, or kids_podcasts_dai). Values: `in_app_mobile`, `web_benchmark`, `web_companion`. Non-empty: `10/10`.
  - `plane_label` (`string`): Aggregate plane label exported from verified KidAdLens snapshot. Values: `In-App Mobile (Kids’ Apps)`, `Kids’ Web & App Companion Sites`, `US Ad-Supported Web Benchmark`. Non-empty: `10/10`.
  - `slice_kind` (`string`): Aggregate slice kind exported from verified KidAdLens snapshot. Values: `child_flag_posture`, `plane_overall`. Non-empty: `10/10`.
  - `slice_value` (`string`): Aggregate slice value exported from verified KidAdLens snapshot. Values: `all`, `child_off`, `child_on`, `omitted`. Non-empty: `10/10`.
  - `bid_count` (`integer`): Aggregate bid count exported from verified KidAdLens snapshot. Non-empty: `10/10`.
  - `distinct_targets` (`integer`): Aggregate distinct targets exported from verified KidAdLens snapshot. Non-empty: `10/10`.
  - `median_cpm_usd` (`float`): Aggregate median cpm usd exported from verified KidAdLens snapshot. Non-empty: `10/10`.
  - `mean_cpm_usd` (`float`): Aggregate mean cpm usd exported from verified KidAdLens snapshot. Non-empty: `10/10`.

### 6. `kidadlens_frontier_consent_rates` — Deep Measurement Expansion — Multi-Hop Privacy & Consent Signal Rates
- **Unit of analysis:** Plane / signal posture aggregate
- **Rows:** `12` · **CSV:** `datasets/kidadlens_frontier_consent_rates.csv` (`sha256: 7700ce2fd6267faee98a5a61237a3004e98edc56a17ee00fc8f1370ee5e883fb`) · **JSON:** `datasets/kidadlens_frontier_consent_rates.json` (`sha256: 01d9117363560504b63ec179e5d3f8e793cb091b8b0584fb66e80c542ed6c6e5`)
- **Columns:**
  - `plane` (`string`): Measurement isolation plane (in_app_mobile, web_kids_developer, web_benchmark, social_13plus_lab, or kids_podcasts_dai). Values: `in_app_mobile`, `web_benchmark`, `web_companion`, `web_kids_developer`. Non-empty: `12/12`.
  - `gdpr_signal_posture` (`string`): Aggregate gdpr signal posture exported from verified KidAdLens snapshot. Values: `gdpr_0`, `gdpr_1_no_tcstring`, `no_signal`. Non-empty: `12/12`.
  - `requests_observed` (`integer`): Aggregate requests observed exported from verified KidAdLens snapshot. Non-empty: `12/12`.
  - `share_pct` (`float`): Aggregate share pct exported from verified KidAdLens snapshot. Non-empty: `12/12`.

### 7. `kidadlens_frontier_colorado_gpc` — Deep Measurement Expansion — Colorado Universal Opt-Out (GPC) A/B Panel
- **Unit of analysis:** Domain-level paired A/B aggregate (no cookies or IDs published)
- **Rows:** `464` · **CSV:** `datasets/kidadlens_frontier_colorado_gpc.csv` (`sha256: 1f2602db89687e68b4ef268d839d7ec35af6b10749f0507858d872ef561cb639`) · **JSON:** `datasets/kidadlens_frontier_colorado_gpc.json` (`sha256: ff4ca5076319e033938aeb92168e99ca7ea9129ea9245572ec5d5407641aba3b`)
- **Columns:**
  - `plane` (`string`): Measurement isolation plane (in_app_mobile, web_kids_developer, web_benchmark, social_13plus_lab, or kids_podcasts_dai). Values: `web_benchmark`, `web_companion`, `web_kids_developer`. Non-empty: `464/464`.
  - `plane_label` (`string`): Aggregate plane label exported from verified KidAdLens snapshot. Values: `Kids’ Web & App Companion Sites`, `US Ad-Supported Web Benchmark`, `web_kids_developer`. Non-empty: `464/464`.
  - `domain` (`string`): Aggregate domain exported from verified KidAdLens snapshot. Non-empty: `464/464`.
  - `vantage_geo` (`string`): Aggregate vantage geo exported from verified KidAdLens snapshot. Values: `US-CO`. Non-empty: `464/464`.
  - `outcome` (`string`): Aggregate outcome exported from verified KidAdLens snapshot. Values: `auction_stopped`, `no_adtech_observed`, `opt_out_ignored`, `opt_out_recorded_ids_persisted`, `tracking_reduced_without_explicit_usp`. Non-empty: `464/464`.
  - `adtech_reqs_gpc_off` (`float`): Aggregate adtech reqs gpc off exported from verified KidAdLens snapshot. Non-empty: `464/464`.
  - `adtech_reqs_gpc_on` (`float`): Aggregate adtech reqs gpc on exported from verified KidAdLens snapshot. Non-empty: `464/464`.
  - `persistent_id_cookies_gpc_off` (`float`): Aggregate persistent id cookies gpc off exported from verified KidAdLens snapshot. Non-empty: `464/464`.
  - `persistent_id_cookies_gpc_on` (`float`): Aggregate persistent id cookies gpc on exported from verified KidAdLens snapshot. Non-empty: `464/464`.
  - `opt_out_recorded_gpc_on` (`boolean`): Aggregate opt out recorded gpc on exported from verified KidAdLens snapshot. Non-empty: `464/464`.

### 8. `kidadlens_frontier_identity_assertions` — Deep Measurement Expansion — Unauthenticated Identity Assertions (AdCOM atype / mm)
- **Unit of analysis:** Plane / AdCOM code aggregate (zero raw or hashed IDs released)
- **Rows:** `29` · **CSV:** `datasets/kidadlens_frontier_identity_assertions.csv` (`sha256: 03ea78157ed7f6a950c2a308638e3fa7e20f7641fac75eedb371c15e10717d59`) · **JSON:** `datasets/kidadlens_frontier_identity_assertions.json` (`sha256: eaaaa07ebf1c6d10de8be3c64839ff766170efa773af7883fd889c34bc005561`)
- **Columns:**
  - `plane` (`string`): Measurement isolation plane (in_app_mobile, web_kids_developer, web_benchmark, social_13plus_lab, or kids_podcasts_dai). Values: `in_app_mobile`, `web_benchmark`, `web_companion`, `web_kids_developer`. Non-empty: `29/29`.
  - `plane_label` (`string`): Aggregate plane label exported from verified KidAdLens snapshot. Values: `In-App Mobile (Kids’ Apps)`, `Kids’ Web & App Companion Sites`, `US Ad-Supported Web Benchmark`, `web_kids_developer`. Non-empty: `29/29`.
  - `direction` (`string`): Aggregate direction exported from verified KidAdLens snapshot. Values: `bid_request`, `identity_reply`, `win_notice`. Non-empty: `29/29`.
  - `atype` (`string`): Aggregate atype exported from verified KidAdLens snapshot. Values: `browser_device`, `in_app_device`, `person_level`, `undeclared`. Non-empty: `29/29`.
  - `match_method_mm` (`string`): Aggregate match method mm exported from verified KidAdLens snapshot. Values: `authenticated`, `deterministic`, `inference`, `no_match`, `unknown`. Non-empty: `29/29`.
  - `occurrences` (`integer`): Aggregate occurrences exported from verified KidAdLens snapshot. Non-empty: `29/29`.
  - `distinct_ids_aggregate` (`integer`): Aggregate distinct ids aggregate exported from verified KidAdLens snapshot. Non-empty: `29/29`.

### 9. `kidadlens_frontier_adtech_asns` — Deep Measurement Expansion — Ad-Tech Server Infrastructure (ASN & Country)
- **Unit of analysis:** Plane / ASN aggregate (zero raw IPs or session rows)
- **Rows:** `100` · **CSV:** `datasets/kidadlens_frontier_adtech_asns.csv` (`sha256: 85c54ce888c9cdb8a1d759a85725bcf565fa8e3ec9c8f98583c84543bc7b02c4`) · **JSON:** `datasets/kidadlens_frontier_adtech_asns.json` (`sha256: d19b8d292f6e3c0bc174ae4fca410fafaa0a984173bfb90aa2d1f818d30b5949`)
- **Columns:**
  - `plane` (`string`): Measurement isolation plane (in_app_mobile, web_kids_developer, web_benchmark, social_13plus_lab, or kids_podcasts_dai). Values: `in_app_mobile`, `web_benchmark`, `web_companion`, `web_kids_developer`. Non-empty: `100/100`.
  - `plane_label` (`string`): Aggregate plane label exported from verified KidAdLens snapshot. Values: `In-App Mobile (Kids’ Apps)`, `Kids’ Web & App Companion Sites`, `US Ad-Supported Web Benchmark`, `web_kids_developer`. Non-empty: `100/100`.
  - `remote_country` (`string`): Aggregate remote country exported from verified KidAdLens snapshot. Non-empty: `99/100`.
  - `remote_asn` (`string`): Aggregate remote asn exported from verified KidAdLens snapshot. Non-empty: `100/100`.
  - `remote_asn_org` (`string`): Aggregate remote asn org exported from verified KidAdLens snapshot. Non-empty: `100/100`.
  - `transactions_observed` (`integer`): Aggregate transactions observed exported from verified KidAdLens snapshot. Non-empty: `100/100`.
  - `distinct_targets` (`integer`): Aggregate distinct targets exported from verified KidAdLens snapshot. Non-empty: `100/100`.

### 10. `kidadlens_frontier_deceptive_ux` — Deep Measurement Expansion — Deceptive Ad UX, Pop-Under & Layering Telemetry
- **Unit of analysis:** Plane / evidence-tier / UX-pattern / SDK aggregate (zero individual impression logs)
- **Rows:** `36` · **CSV:** `datasets/kidadlens_frontier_deceptive_ux.csv` (`sha256: edbe7fde5a292f2beec68b063f3f9e7b72a1e0c7edfcec58da9d1a257cb1b2cb`) · **JSON:** `datasets/kidadlens_frontier_deceptive_ux.json` (`sha256: 53ab1c20691b10ad3a83d742512ef2842a76bd301e0d04483fec0185f9ee9e02`)
- **Columns:**
  - `plane` (`string`): Measurement isolation plane (in_app_mobile, web_kids_developer, web_benchmark, social_13plus_lab, or kids_podcasts_dai). Values: `in_app_mobile`, `web_benchmark`, `web_companion`, `web_kids_developer`. Non-empty: `36/36`.
  - `plane_label` (`string`): Aggregate plane label exported from verified KidAdLens snapshot. Values: `In-App Mobile (Kids’ Apps)`, `Kids’ Web & App Companion Sites`, `US Ad-Supported Web Benchmark`, `web_kids_developer`. Non-empty: `36/36`.
  - `evidence_tier` (`string`): Aggregate evidence tier exported from verified KidAdLens snapshot. Values: `dom_geometry_verified`, `runtime_causal_verified`, `static_indicator`. Non-empty: `36/36`.
  - `evidence_tier_label` (`string`): Aggregate evidence tier label exported from verified KidAdLens snapshot. Values: `Rendered DOM / view-tree verified`, `Runtime causally verified`, `Wire / SDK config indicator`. Non-empty: `36/36`.
  - `event_type` (`string`): Aggregate event type exported from verified KidAdLens snapshot. Non-empty: `36/36`.
  - `event_label` (`string`): Aggregate event label exported from verified KidAdLens snapshot. Non-empty: `36/36`.
  - `ad_sdk` (`string`): Aggregate ad sdk exported from verified KidAdLens snapshot. Non-empty: `36/36`.
  - `events_count` (`integer`): Aggregate events count exported from verified KidAdLens snapshot. Non-empty: `36/36`.
  - `distinct_targets` (`integer`): Aggregate distinct targets exported from verified KidAdLens snapshot. Non-empty: `36/36`.

### 11. `kidadlens_podcast_dai_ledger` — Kids' Podcasts Dynamic Ad Insertion (DAI) Ledger
- **Unit of analysis:** Ranked US Kids & Family podcast show (isolated third measurement plane; Colorado residential egress)
- **Rows:** `350` · **CSV:** `datasets/kidadlens_podcast_dai_ledger.csv` (`sha256: 459ceb7184b42665f4722858953b975330081bec5c5cd5681abe813fdefacc0b`) · **JSON:** `datasets/kidadlens_podcast_dai_ledger.json` (`sha256: 5bb7cbba83e798e2214c64bccf574d7205976255745bb79dcd65a5a04c13f299`)
- **Columns:**
  - `apple_chart_rank` (`integer`): Aggregate apple chart rank exported from verified KidAdLens snapshot. Non-empty: `181/350`.
  - `show_id` (`string`): Aggregate show id exported from verified KidAdLens snapshot. Non-empty: `350/350`.
  - `show_name` (`string`): Aggregate show name exported from verified KidAdLens snapshot. Non-empty: `350/350`.
  - `artist` (`string`): Aggregate artist exported from verified KidAdLens snapshot. Non-empty: `350/350`.
  - `audience_tier` (`string`): Podcast stratum: 'direct_kids' (dedicated children's podcasts; 0 high-harm adult ads) vs 'family_co_listen' (general-audience/co-listen benchmark stratum). Values: `direct_kids`, `family_co_listen`. Non-empty: `350/350`.
  - `primary_genre` (`string`): Aggregate primary genre exported from verified KidAdLens snapshot. Non-empty: `350/350`.
  - `feed_host` (`string`): Aggregate feed host exported from verified KidAdLens snapshot. Non-empty: `350/350`.
  - `pulls_count` (`integer`): Aggregate pulls count exported from verified KidAdLens snapshot. Non-empty: `350/350`.
  - `episodes_transcribed` (`integer`): Aggregate episodes transcribed exported from verified KidAdLens snapshot. Non-empty: `350/350`.
  - `dai_vendors` (`string`): Aggregate dai vendors exported from verified KidAdLens snapshot. Non-empty: `322/350`.
  - `tracker_vendors` (`string`): Aggregate tracker vendors exported from verified KidAdLens snapshot. Non-empty: `222/350`.
  - `hop_count_max` (`integer`): Aggregate hop count max exported from verified KidAdLens snapshot. Non-empty: `350/350`.
  - `dynamic_splice_confirmed` (`boolean`): Aggregate dynamic splice confirmed exported from verified KidAdLens snapshot. Non-empty: `350/350`.
  - `ads_txt_found` (`boolean`): Aggregate ads txt found exported from verified KidAdLens snapshot. Non-empty: `350/350`.
  - `ads_verified_count` (`integer`): Aggregate ads verified count exported from verified KidAdLens snapshot. Non-empty: `350/350`.
  - `high_harm_count` (`integer`): Aggregate high harm count exported from verified KidAdLens snapshot. Non-empty: `350/350`.
  - `last_pulled_utc` (`string`): Aggregate last pulled utc exported from verified KidAdLens snapshot. Non-empty: `347/350`.

### 12. `kidadlens_social_observations` — 13+ Social Platform Lab Observations (Instagram & TikTok)
- **Unit of analysis:** 13+ social platform aggregate summary (never mixed with mobile kids' app seals)
- **Rows:** `2` · **CSV:** `datasets/kidadlens_social_observations.csv` (`sha256: 52540c289b693501b4e3c748049bde750e6c932a0b72a1cc1c518b81e8927829`) · **JSON:** `datasets/kidadlens_social_observations.json` (`sha256: 4dda001091e671f21ec748fb9c16269f829df86ee9f292f91aba2c0c3e39b360`)
- **Columns:**
  - `platform` (`string`): Aggregate platform exported from verified KidAdLens snapshot. Values: `instagram`, `tiktok`. Non-empty: `2/2`.
  - `label` (`string`): Aggregate label exported from verified KidAdLens snapshot. Values: `Instagram`, `TikTok`. Non-empty: `2/2`.
  - `age_band` (`string`): Aggregate age band exported from verified KidAdLens snapshot. Values: `13+`. Non-empty: `2/2`.
  - `status` (`string`): Aggregate status exported from verified KidAdLens snapshot. Non-empty: `2/2`.
  - `verified_ads_observed` (`integer`): Aggregate verified ads observed exported from verified KidAdLens snapshot. Non-empty: `2/2`.
  - `code_findings_count` (`integer`): Aggregate code findings count exported from verified KidAdLens snapshot. Non-empty: `2/2`.
  - `lab_sessions_corpus_total` (`integer`): Aggregate lab sessions corpus total exported from verified KidAdLens snapshot. Non-empty: `2/2`.
  - `network_flows_logged_corpus_total` (`integer`): Aggregate network flows logged corpus total exported from verified KidAdLens snapshot. Non-empty: `2/2`.
  - `frames_vlm_screened_corpus_total` (`integer`): Aggregate frames vlm screened corpus total exported from verified KidAdLens snapshot. Non-empty: `2/2`.
  - `generated_utc` (`string`): Aggregate generated utc exported from verified KidAdLens snapshot. Values: `2026-12-20T02:43:20Z`. Non-empty: `2/2`.

### 13. `kidadlens_podcast_ad_clips` — Kids' & Family Podcasts — Verified Audio Ad Clips
- **Unit of analysis:** Corroborated podcast audio ad clip (isolated audio plane)
- **Rows:** `709` · **CSV:** `datasets/kidadlens_podcast_ad_clips.csv` (`sha256: 91f6b1b88dcb9b38c342e1e19fcfdfb12d853cf74a0d3503803e9b710166189a`) · **JSON:** `datasets/kidadlens_podcast_ad_clips.json` (`sha256: 27c632661388f58aff5d62fa11bd3beb7a70a5095097bbf15897d3b6d400b4b5`)
- **Columns:**
  - `card_id` (`string`): Unique identifier for the verified ad creative finding. Non-empty: `709/709`.
  - `observed_utc` (`string`): Aggregate observed utc exported from verified KidAdLens snapshot. Non-empty: `709/709`.
  - `audience_tier` (`string`): Podcast stratum: 'direct_kids' (dedicated children's podcasts; 0 high-harm adult ads) vs 'family_co_listen' (general-audience/co-listen benchmark stratum). Values: `direct_kids`, `family_co_listen`. Non-empty: `709/709`.
  - `show_id` (`string`): Aggregate show id exported from verified KidAdLens snapshot. Non-empty: `709/709`.
  - `show_name` (`string`): Aggregate show name exported from verified KidAdLens snapshot. Non-empty: `709/709`.
  - `primary_genre` (`string`): Aggregate primary genre exported from verified KidAdLens snapshot. Non-empty: `709/709`.
  - `episode_title` (`string`): Aggregate episode title exported from verified KidAdLens snapshot. Non-empty: `709/709`.
  - `slot` (`string`): Aggregate slot exported from verified KidAdLens snapshot. Values: `mid_roll`, `post_roll`, `pre_roll`. Non-empty: `709/709`.
  - `start_s` (`integer`): Aggregate start s exported from verified KidAdLens snapshot. Non-empty: `709/709`.
  - `end_s` (`integer`): Aggregate end s exported from verified KidAdLens snapshot. Non-empty: `709/709`.
  - `advertiser` (`string`): Aggregate advertiser exported from verified KidAdLens snapshot. Non-empty: `709/709`.
  - `category` (`string`): Aggregate category exported from verified KidAdLens snapshot. Values: `alcohol_substances`, `consumer_retail`, `finance_credit`, `gambling_sweepstakes`, `kids_family_brand`, `mature_entertainment`, `media_promo`, `pharma_telehealth`. Non-empty: `709/709`.
  - `child_appropriateness` (`string`): Aggregate child appropriateness exported from verified KidAdLens snapshot. Values: `adult_general`, `child_directed`, `family_general`, `high_harm_adult`. Non-empty: `709/709`.
  - `dynamic_splice_confirmed` (`boolean`): Aggregate dynamic splice confirmed exported from verified KidAdLens snapshot. Non-empty: `709/709`.
  - `audio_clip_sha256` (`string`): Aggregate audio clip sha256 exported from verified KidAdLens snapshot. Non-empty: `709/709`.

### 14. `kidadlens_social_ad_cards` — 13+ Social Platform Lab Observations — Ad Cards & Static Code Findings
- **Unit of analysis:** Unique observed 13+ social ad placement or static APK code finding
- **Rows:** `5` · **CSV:** `datasets/kidadlens_social_ad_cards.csv` (`sha256: 2bde8e4d7432b99afcdb14ee47378f998ad8dbec2291c750e1095a7f85a5a60d`) · **JSON:** `datasets/kidadlens_social_ad_cards.json` (`sha256: 79b936ee995c6ea26a5a609923bd1cf65cbf6c0f70b5216f32ba85d53a971d72`)
- **Columns:**
  - `record_type` (`string`): Aggregate record type exported from verified KidAdLens snapshot. Values: `observed_ad_card`, `static_code_finding`. Non-empty: `5/5`.
  - `record_id` (`string`): Aggregate record id exported from verified KidAdLens snapshot. Values: `FP_KI004_META_AN_NO_CHILD_FLAG`, `FP_KI005_TIKTOK_MINOR_TELEMETRY`, `soccard_2a98b8f4b61e12`, `soccard_99bc7aa1f6200f`, `soccard_e764244cca312c`. Non-empty: `5/5`.
  - `platform` (`string`): Aggregate platform exported from verified KidAdLens snapshot. Values: `instagram`, `tiktok`. Non-empty: `5/5`.
  - `brand_or_rule` (`string`): Aggregate brand or rule exported from verified KidAdLens snapshot. Non-empty: `5/5`.
  - `category_id` (`string`): Aggregate category id exported from verified KidAdLens snapshot. Values: `alcohol`, `coppa_static`, `other`. Non-empty: `5/5`.
  - `is_harm_restricted` (`boolean`): Aggregate is harm restricted exported from verified KidAdLens snapshot. Non-empty: `5/5`.
  - `evidence_tier` (`string`): Aggregate evidence tier exported from verified KidAdLens snapshot. Values: `social:account-natural`, `static_codebase`. Non-empty: `5/5`.
  - `seen_at_utc` (`string`): Aggregate seen at utc exported from verified KidAdLens snapshot. Values: `2026-12-20T00:36:07+00:00`, `2026-12-20T00:36:14+00:00`. Non-empty: `3/5`.
  - `image_path` (`string`): Aggregate image path exported from verified KidAdLens snapshot. Non-empty: `3/5`.
