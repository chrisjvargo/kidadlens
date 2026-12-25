# KidAdLens Public Datasets Changelog

## v2026-12-25 (2026-12-25)
- Quarantined 8 visually audited false-positive cards under Verify-It-or-Out (total quarantined: 83; verified mobile cards: 597).
- Consolidated all Novig captures under Sports Betting (21+), relabeled Zenfy job-bait lure, and removed all UI ellipsis truncations.
- Refitted mobile ad-economy model as unpenalized OLS on `log(CPM)` with HC3 robust SEs and 1,000-draw bootstrap 95% CIs (`mobile_log_ols_v1`), alongside 12 fitted within-target FE `log(CPM)` rows.
- Added `co_reach_weight` proxy column to `kidadlens_app_store_scores`, human-readable `event_label` for all 36 deceptive-UX rows, `tobacco_nicotine` podcast category, and isolated `SOC-001`/`SOC-002` social code-finding IDs.
- Published immutable dated snapshot directory at `https://chrisjvargo.com/kidadlens/datasets/v2026-12-25/` with `SHA256SUMS.txt` and `REPLICATION.md`.
