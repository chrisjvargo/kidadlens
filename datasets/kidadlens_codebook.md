# KidAdLens Public Research Datasets — Codebook & Data Governance

- **Institution:** University of Colorado Boulder, College of Communication, Media, Design and Information (CMDI), Department of Advertising, Public Relations and Design (APRD)
- **Principal Investigator:** Dr. Chris J. Vargo · **Doctoral Researcher:** Md Shahedur Rahman
- **Updated (UTC):** 2026-12-19T16:29:04Z
- **Public Portal:** https://chrisjvargo.com/kidadlens/
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — attribution required; zero commercial ad-targeting or profiling resale.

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

1. **`kidadlens_verified_findings.csv` / `.json`** (571 rows)
   - `card_id`: Stable KidAdLens identifier for a unique verified creative.
   - `known_issue_id`: Systemic investigation grouping (`KI-001` AppLovin MAX/Exchange, `KI-002` Unity LevelPlay/Kayzen, `KI-003` Google AdMob/Toddler Apps).
   - `harm_domain`, `category`, `age_gate`, `severity`: Standardized child-appropriateness classification.
   - `ad_exchange`, `buyer_dsp`, `mediation_sdk`, `failure_mechanism`: Verified programmatic route and exact point where child protection failed.
   - `measured_cpm_usd`: Decrypted winning auction bid (USD per 1,000 impressions) only where directly measured in bid telemetry; blank otherwise.

2. **`kidadlens_app_store_scores.csv` / `.json`** (812 rows)
   - `platform`, `store_id`, `app_name`, `developer`, `store_rank`, `age_rating`: Store listing metadata across Google Play and Apple App Store.
   - `combined_score_0_100`, `creative_safety_score`, `coppa_privacy_score`: Composite and sub-scores (`0–100`; blank when `safety_tier == "unscored"`—never assumed safe or unsafe).
   - `graduated_verified_safe`: `True` only after clearing `>= 2,000` distinct clean ad creative reviews and zero COPPA/CPA privacy conduct flags.

3. **`kidadlens_ad_economy_summary.csv` / `.json`** (14 rows)
   - `dimension`, `group_label`, `child_safe_network`: Grouping dimension (`ad_network`, `ad_format`, or `benchmark_summary`).
   - `real_bids_analyzed`, `avg_cpm_usd`, `median_cpm_usd`, `max_cpm_usd`: Summary statistics strictly excluding static mediation waterfall floors.

4. **`kidadlens_coppa_network_paths.csv` / `.json`** (1989 rows)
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
