# KidAdLens Public Research Datasets — Codebook & Data Governance

- **Institution:** University of Colorado Boulder, College of Communication, Media, Design and Information (CMDI), Department of Advertising, Public Relations and Design (APRD)
- **Principal Investigator:** Dr. Chris J. Vargo · **Doctoral Researcher:** Md Shahedur Rahman
- **Updated (UTC):** 2026-12-20T02:02:24Z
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

4. **`kidadlens_coppa_network_paths.csv` / `.json`** (1999 rows)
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


## Complete Auto-Generated Schema & Column Dictionary (All 12 Datasets)
- **Release Version:** `v2026-12-20` · **Generated UTC:** `2026-12-20T02:02:24Z`
- **License:** Creative Commons Attribution 4.0 International (`CC BY 4.0`).
- **0–100 App Safety Score Equation:** `Score = round(0.55 * Ad_Subscore + 0.45 * Privacy_Subscore)` with hard safety ceilings (`confirmed_harmful_creatives > 0` caps `Ad_Subscore <= 20` and tier at `Critical`). Explicit `17+` / `Mature 17+` adult titles are excluded from kids' scorecards.
- **Safe Seal Criterion:** `>= 2,000` clean checks with `0` confirmed harmful creatives (Rule-of-Three 95% upper bound `p < 0.15%`) and `0` violations across 14 COPPA-hold rules.

### 1. `kidadlens_verified_findings` — Verified Inappropriate Ads in Kids' Games
- **Unit of analysis:** Unique verified creative card (aggregate across apps; no raw impression logs)
- **Rows:** `570` · **CSV:** `datasets/kidadlens_verified_findings.csv` (`sha256: 0a8d49853631e1fd7a3bb0599e346cf8790714465458abb10d489ce3128785d9`) · **JSON:** `datasets/kidadlens_verified_findings.json` (`sha256: aa271e6481656cc4ab653b400086c84cedf82ba6580f19990b2e78d62cbbcba7`)
- **Columns:**
  - `card_id`: Unique identifier for the verified ad creative finding.
  - `known_issue_id`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `brand`: Normalized advertiser brand name.
  - `advertiser_domain`: Observed advertiser landing domain (adomain), if declared.
  - `harm_domain`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `category`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `age_gate`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `severity`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `apps_observed`: Semicolon-separated list of audited kids' apps where this creative was observed.
  - `platforms`: OS platform(s) where the creative was observed (android, ios, or android; ios).
  - `store_age_ratings`: Official Google Play / Apple App Store age rating(s) of the affected app(s).
  - `ad_exchange`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `buyer_dsp`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `mediation_sdk`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `failure_mechanism`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `responsible_party_short`: Primary accountable mediation/exchange/app party identified in the COPPA signal trace.
  - `measured_cpm_usd`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `verification_channel`: Evidence tier: 'In-Game Capture' (rendered live inside a kids' app) vs 'Verified Scale Match' (SHA-256 byte-exact wire reproduction; lab-reproduced fill, not a real child screen impression).
  - `creative_sha256_prefix`: SHA-256 prefix of the byte-custodied creative media file.

### 2. `kidadlens_app_store_scores` — Google Play & Apple App Store Kids' App Ecosystem Scorecard
- **Unit of analysis:** Mobile application (aggregate scores; unscored apps explicitly marked 'unscored')
- **Rows:** `795` · **CSV:** `datasets/kidadlens_app_store_scores.csv` (`sha256: 01d141896d12c3c52fa0d8fc3c8c4a1ff560110da0dd6296ad5b725496efaaf3`) · **JSON:** `datasets/kidadlens_app_store_scores.json` (`sha256: c1db04d0387a1e62b1e4631d530ad8673b3a62500739cac5d802e240739df8c0`)
- **Columns:**
  - `platform`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `store_id`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `app_name`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `developer`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `store_rank`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `age_rating`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `genre`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `audience_reach`: Empirical store reach metric in store-native units: Google Play install estimate (Android) vs Apple App Store public rating count (iOS). Never pool raw across stores.
  - `audience_label`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `ad_sdks_detected`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `combined_score_0_100`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `creative_safety_score`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `coppa_privacy_score`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `safety_tier`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `creatives_reviewed_aggregate`: Total ad creatives and clean screen checks inspected for this app across audit sessions.
  - `verified_harmful_creatives`: Count of byte-verified harmful/inappropriate creatives confirmed on this app.
  - `graduated_verified_safe`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `status_summary`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).

### 3. `kidadlens_ad_economy_summary` — Kids' Mobile Ad Economy — Real Auction CPM Benchmarks
- **Unit of analysis:** Network / ad-format aggregate (no individual auction or impression rows)
- **Rows:** `14` · **CSV:** `datasets/kidadlens_ad_economy_summary.csv` (`sha256: 800179f32c9351c9daee3f5c452660473660515457e108659eaacb408809d4a8`) · **JSON:** `datasets/kidadlens_ad_economy_summary.json` (`sha256: 83b23ee048b8bbdfa5da85524ccce974b95a9172091db059851008d8b0f9e273`)
- **Columns:**
  - `dimension`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `group_label`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `child_safe_network`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `real_bids_analyzed`: Number of real winning auction bids analyzed (static waterfall floors strictly excluded).
  - `avg_cpm_usd`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `median_cpm_usd`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `max_cpm_usd`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).

### 4. `kidadlens_coppa_network_paths` — COPPA Child-Safety Signal & Per-Ad Programmatic Supply Paths (IAB schain)
- **Unit of analysis:** Unique verified delivery path (aggregate occurrence count; no individual session logs)
- **Rows:** `1999` · **CSV:** `datasets/kidadlens_coppa_network_paths.csv` (`sha256: c0e3efe611bf6e51f6f84f48cf1ac4df8effb57332a255550662acdefb210b3c`) · **JSON:** `datasets/kidadlens_coppa_network_paths.json` (`sha256: 84e4999de0e064551175777b9a737ec2bd64ac0cb4f8743bfafae164c07562da`)
- **Columns:**
  - `chain_id`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `known_issue_id`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `app_name`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `platform`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `developer_domain`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `brand`: Normalized advertiser brand name.
  - `harm_group`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `category`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `fault_class`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `fault_label`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `measured_cpm_usd`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `confirmed_occurrences_aggregate`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `verification_channel`: Evidence tier: 'In-Game Capture' (rendered live inside a kids' app) vs 'Verified Scale Match' (SHA-256 byte-exact wire reproduction; lab-reproduced fill, not a real child screen impression).
  - `supply_chain_route`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `app_ads_txt_verified`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `direct_seller_id`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `seller_relationship`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `sellers_json_verified`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `legal_seller_name`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `buyer_type`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `dsp_seat_id`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `creative_id`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `ad_unit_id`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `cdn_hosts`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `tracker_hosts`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `iab_schain_complete`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `schain_nodes_json`: Reconstructed OpenRTB SupplyChain nodes inferred from wire bid traces, developer app-ads.txt, and exchange sellers.json (literal wire source.ext.schain is 0/1,994 on handset wire).

### 5. `kidadlens_frontier_cpm_signals` — Deep Measurement Expansion — Auction CPM by Plane & Child-Flag Posture
- **Unit of analysis:** Plane / signal-posture aggregate (no individual bid logs)
- **Rows:** `10` · **CSV:** `datasets/kidadlens_frontier_cpm_signals.csv` (`sha256: 64584fa4ab0c2d96adb6f497f4abbcd562b40785c0a8b51e320b36f160f94762`) · **JSON:** `datasets/kidadlens_frontier_cpm_signals.json` (`sha256: 3518badb3e6734318ed642d2abd7096d4ad7265c8d84b1b93d8c3ae8da5c979a`)
- **Columns:**
  - `plane`: Measurement isolation plane (mobile_in_app, web_kids_developer, web_benchmark, social_13plus_lab, or kids_podcasts_dai).
  - `plane_label`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `slice_kind`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `slice_value`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `bid_count`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `distinct_targets`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `median_cpm_usd`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `mean_cpm_usd`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).

### 6. `kidadlens_frontier_consent_rates` — Deep Measurement Expansion — Multi-Hop Privacy & Consent Signal Rates
- **Unit of analysis:** Plane / signal posture aggregate
- **Rows:** `12` · **CSV:** `datasets/kidadlens_frontier_consent_rates.csv` (`sha256: 7700ce2fd6267faee98a5a61237a3004e98edc56a17ee00fc8f1370ee5e883fb`) · **JSON:** `datasets/kidadlens_frontier_consent_rates.json` (`sha256: ce78feb9428931f8989356cc2c95282600ec929b3fa1678672162030dea0f3ef`)
- **Columns:**
  - `plane`: Measurement isolation plane (mobile_in_app, web_kids_developer, web_benchmark, social_13plus_lab, or kids_podcasts_dai).
  - `gdpr_signal_posture`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `requests_observed`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `share_pct`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).

### 7. `kidadlens_frontier_colorado_gpc` — Deep Measurement Expansion — Colorado Universal Opt-Out (GPC) A/B Panel
- **Unit of analysis:** Domain-level paired A/B aggregate (no cookies or IDs published)
- **Rows:** `464` · **CSV:** `datasets/kidadlens_frontier_colorado_gpc.csv` (`sha256: 1f2602db89687e68b4ef268d839d7ec35af6b10749f0507858d872ef561cb639`) · **JSON:** `datasets/kidadlens_frontier_colorado_gpc.json` (`sha256: de36115a79f72c91a7050ed3b8d0896c905d40900972ab6ffdb859a316bd9c7c`)
- **Columns:**
  - `plane`: Measurement isolation plane (mobile_in_app, web_kids_developer, web_benchmark, social_13plus_lab, or kids_podcasts_dai).
  - `plane_label`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `domain`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `vantage_geo`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `outcome`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `adtech_reqs_gpc_off`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `adtech_reqs_gpc_on`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `persistent_id_cookies_gpc_off`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `persistent_id_cookies_gpc_on`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `opt_out_recorded_gpc_on`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).

### 8. `kidadlens_frontier_identity_assertions` — Deep Measurement Expansion — Unauthenticated Identity Assertions (AdCOM atype / mm)
- **Unit of analysis:** Plane / AdCOM code aggregate (zero raw or hashed IDs released)
- **Rows:** `29` · **CSV:** `datasets/kidadlens_frontier_identity_assertions.csv` (`sha256: b07e50887b991e22f79857bcdc07955624add157073e358fe387b88bc90f1d3c`) · **JSON:** `datasets/kidadlens_frontier_identity_assertions.json` (`sha256: 5a0d8e852a49996ca666f1923414b1871502ad27d7792d1e9663a64f0c5629c5`)
- **Columns:**
  - `plane`: Measurement isolation plane (mobile_in_app, web_kids_developer, web_benchmark, social_13plus_lab, or kids_podcasts_dai).
  - `plane_label`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `direction`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `atype`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `match_method_mm`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `occurrences`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `distinct_ids_aggregate`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).

### 9. `kidadlens_frontier_adtech_asns` — Deep Measurement Expansion — Ad-Tech Server Infrastructure (ASN & Country)
- **Unit of analysis:** Plane / ASN aggregate (zero raw IPs or session rows)
- **Rows:** `100` · **CSV:** `datasets/kidadlens_frontier_adtech_asns.csv` (`sha256: 85c54ce888c9cdb8a1d759a85725bcf565fa8e3ec9c8f98583c84543bc7b02c4`) · **JSON:** `datasets/kidadlens_frontier_adtech_asns.json` (`sha256: a642b4c8d352c4a53df1b4a7672d01f8542a00f13ebc40a28f1c40a3c3f08d06`)
- **Columns:**
  - `plane`: Measurement isolation plane (mobile_in_app, web_kids_developer, web_benchmark, social_13plus_lab, or kids_podcasts_dai).
  - `plane_label`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `remote_country`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `remote_asn`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `remote_asn_org`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `transactions_observed`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `distinct_targets`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).

### 10. `kidadlens_frontier_deceptive_ux` — Deep Measurement Expansion — Deceptive Ad UX, Pop-Under & Layering Telemetry
- **Unit of analysis:** Plane / evidence-tier / UX-pattern / SDK aggregate (zero individual impression logs)
- **Rows:** `36` · **CSV:** `datasets/kidadlens_frontier_deceptive_ux.csv` (`sha256: 88429fb96ccaa1b95728c96b1516531647c759e2b814dcec3e460a1b741aaf0c`) · **JSON:** `datasets/kidadlens_frontier_deceptive_ux.json` (`sha256: bc78c3501a690efdeacec95cd5a804f5902c799156f8f046fd86258e6556b7ef`)
- **Columns:**
  - `plane`: Measurement isolation plane (mobile_in_app, web_kids_developer, web_benchmark, social_13plus_lab, or kids_podcasts_dai).
  - `plane_label`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `evidence_tier`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `evidence_tier_label`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `event_type`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `event_label`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `ad_sdk`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `events_count`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `distinct_targets`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).

### 11. `kidadlens_podcast_dai_ledger` — Kids' Podcasts Dynamic Ad Insertion (DAI) Ledger
- **Unit of analysis:** Ranked US Kids & Family podcast show (isolated third measurement plane; Colorado residential egress)
- **Rows:** `350` · **CSV:** `datasets/kidadlens_podcast_dai_ledger.csv` (`sha256: 459ceb7184b42665f4722858953b975330081bec5c5cd5681abe813fdefacc0b`) · **JSON:** `datasets/kidadlens_podcast_dai_ledger.json` (`sha256: 02088f4dcbb0e38098db3c6612f905659d42533953170baaee28b46fe3a91b40`)
- **Columns:**
  - `apple_chart_rank`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `show_id`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `show_name`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `artist`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `audience_tier`: Podcast stratum: 'direct_kids' (dedicated children's podcasts; 0 high-harm adult ads) vs 'family_co_listen' (general-audience/co-listen benchmark stratum).
  - `primary_genre`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `feed_host`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `pulls_count`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `episodes_transcribed`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `dai_vendors`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `tracker_vendors`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `hop_count_max`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `dynamic_splice_confirmed`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `ads_txt_found`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `ads_verified_count`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `high_harm_count`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `last_pulled_utc`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).

### 12. `kidadlens_social_observations` — 13+ Social Platform Lab Observations (Instagram & TikTok)
- **Unit of analysis:** 13+ social platform aggregate summary (never mixed with mobile kids' app seals)
- **Rows:** `2` · **CSV:** `datasets/kidadlens_social_observations.csv` (`sha256: 128da3c223c607b35dd4dd7e005fb6c43a4bf769687be6a8cff329ee2f03724a`) · **JSON:** `datasets/kidadlens_social_observations.json` (`sha256: 788fa891f1615212a6138f9bda4f4eb3ccd025132ab5564557503a6da85e8943`)
- **Columns:**
  - `platform`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `label`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `age_band`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `status`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `verified_ads_observed`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `code_findings_count`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `lab_sessions_total`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `network_flows_logged_total`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `frames_vlm_screened_total`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
  - `generated_utc`: Verified aggregate column exported directly from canonical KidAdLens snapshot (empty string denotes not applicable / unavailable).
