# KidAdLens Full Statistical Replication Guide

Download this directory (including `kidadlens_economy_bids_sample.csv`, `kidadlens_verified_findings.csv`, and `kidadlens_screening_validity.json`), save the script below as `replicate_kidadlens.py`, and run `python3 replicate_kidadlens.py` to re-estimate the exact `log(CPM)` OLS model, HC3 SEs, 1,000-draw bootstrap 95% CIs, verified gambling CPM stats, and sensitivity-adjusted Rule-of-Three bounds.

```python
#!/usr/bin/env python3
# KidAdLens Full End-to-End Replication Script (requires Python 3 + NumPy)
# Re-estimates the exact unpenalized mobile log(CPM) OLS model (HC3 SEs + 1,000-draw bootstrap 95% CIs)
# from kidadlens_economy_bids_sample.csv, verifies Leave-Subway-Surfers-Out sensitivity,
# reproduces the verified gambling ledger mean/median from kidadlens_verified_findings.csv,
# and computes sensitivity-adjusted Rule-of-Three bounds from kidadlens_screening_validity.json.
import csv, json, math, pathlib, statistics
from collections import Counter
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent

def load_csv(name):
    with open(HERE / name, encoding='utf-8') as fh:
        return list(csv.DictReader(fh))

if __name__ == '__main__':
    # 1. Re-estimate mobile_log_ols_v1 from de-identified 1,024-bid strictly kids-eligible sample
    bids = load_csv('kidadlens_economy_bids_sample.csv')
    cols = ['is_interstitial', 'is_rewarded', 'is_mega_reach_app', 'is_tier1_broker', 'is_child_safe_contextual', 'is_gambling_or_finance_advertiser']
    X = np.array([[1.0] + [float(r[c]) for c in cols] for r in bids], dtype=np.float64)
    y_raw = np.array([float(r['cpm_usd']) for r in bids], dtype=np.float64)
    y = np.log(y_raw)
    w, *_ = np.linalg.lstsq(X, y, rcond=None)
    res = y - X @ w
    XtX_inv = np.linalg.pinv(X.T @ X)
    H = np.sum((X @ XtX_inv) * X, axis=1)
    se_hc3 = np.sqrt(np.diag(XtX_inv @ (X.T * ((res / np.maximum(1e-6, 1.0 - H)) ** 2) @ X) @ XtX_inv))
    rng = np.random.default_rng(42)
    boot = np.array([np.linalg.lstsq(X[i], y[i], rcond=None)[0] for i in (rng.integers(0, len(bids), size=len(bids)) for _ in range(1000))])
    print('1. Re-estimated mobile_log_ols_v1, n=', len(bids))
    for j, name in enumerate(['intercept'] + cols):
        lo, hi = np.percentile(boot[:, j], [2.5, 97.5])
        p = math.erfc(abs(w[j] / se_hc3[j]) / math.sqrt(2.0))
        print(name.ljust(34), 'beta=', round(float(w[j]), 5), 'se_hc3=', round(float(se_hc3[j]), 5), 'p=', round(p, 6), 'mult=', round(math.exp(w[j]), 2), 'ci95=', [round(math.exp(lo), 2), round(math.exp(hi), 2)])

    # 2. Reproduce verified gambling ledger mean/median directly from kidadlens_verified_findings.csv
    vf = load_csv('kidadlens_verified_findings.csv')
    gamb_cpms = [float(r['measured_cpm_usd']) for r in vf if r['harm_domain'] == 'Gambling & Casinos' and r['measured_cpm_usd']]
    print('2. Verified findings: n=', len(vf), '| Priced Gambling & Casinos: n=', len(gamb_cpms), 'mean=$', round(statistics.mean(gamb_cpms), 2), 'median=$', round(statistics.median(gamb_cpms), 2))
    print('  By harm_domain:', dict(Counter(r['harm_domain'] for r in vf)))

    # 3. Rule-of-Three sensitivity bounds using kidadlens_screening_validity.json
    sv = json.loads((HERE / 'kidadlens_screening_validity.json').read_text(encoding='utf-8'))
    w_lo = sv['confirmed_positive_recall']['wilson_ci95'][0]
    cpr = sv['confirmed_positive_recall']; print('3. Screening recall (v1 gambling-framed):', cpr['recalled_tp'], '/', cpr['total_confirmed_positives'], 'Wilson 95% lower=', round(w_lo, 4), '-> n=2000 bound <=', round(3.0/(2000.0*w_lo)*100, 3), '% | Note: v2 recall is unmeasured (TP=0, recall=None) and non-gambling recall is unmeasured.')

    # 1b. Sensitivity (a): Subway-Surfers-only (app_cluster_id == app_01, Rewarded ref, full rank 4/4)
    ss_bids = [r for r in bids if r.get('is_mega_reach_app') == '1']
    ss_cols = ['is_interstitial', 'is_tier1_broker', 'is_child_safe_contextual']
    X_ss = np.array([[1.0] + [float(r[c]) for c in ss_cols] for r in ss_bids], dtype=np.float64)
    y_ss = np.log(np.array([float(r['cpm_usd']) for r in ss_bids], dtype=np.float64))
    w_ss, *_ = np.linalg.lstsq(X_ss, y_ss, rcond=None)
    print('1b. Subway-Surfers-only sensitivity (n=', len(ss_bids), ', ref=Rewarded): SuperAwesome mult=', round(math.exp(float(w_ss[3])), 2))

    # 1c. Sensitivity (b): Leave-Subway-Surfers-Out (other kids-eligible iOS/AppLovin apps, Banner ref, full rank 4/4)
    lso_bids = [r for r in bids if r.get('is_mega_reach_app') == '0']
    lso_cols = ['is_interstitial', 'is_rewarded', 'is_gambling_or_finance_advertiser']
    X_lso = np.array([[1.0] + [float(r[c]) for c in lso_cols] for r in lso_bids], dtype=np.float64)
    y_lso = np.log(np.array([float(r['cpm_usd']) for r in lso_bids], dtype=np.float64))
    w_lso, *_ = np.linalg.lstsq(X_lso, y_lso, rcond=None)
    print('1c. Leave-Subway-Surfers-Out (n=', len(lso_bids), ', 12 apps): Interstitial mult=', round(math.exp(float(w_lso[1])), 2), 'Gambling/Fin mult=', round(math.exp(float(w_lso[3])), 2))
```
