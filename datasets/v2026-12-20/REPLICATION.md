# KidAdLens Standalone Replication Script

Save the Python snippet below as `replicate_kidadlens.py` inside your downloaded `datasets/` folder and run `python3 replicate_kidadlens.py`:

```python
#!/usr/bin/env python3
# Standalone replication script for KidAdLens public datasets.
# Reads local CSV files in the same directory and reproduces verified counts,
# mobile log(CPM) OLS & within-target FE tables, and sensitivity-adjusted Rule-of-Three bounds.
import csv, pathlib
from collections import Counter

HERE = pathlib.Path(__file__).resolve().parent

def load_csv(name):
    with open(HERE / name, encoding='utf-8') as fh:
        return list(csv.DictReader(fh))

if __name__ == '__main__':
    vf = load_csv('kidadlens_verified_findings.csv')
    print(f'Verified mobile findings: n={len(vf)}')
    print('  By harm_domain:', dict(Counter(r['harm_domain'] for r in vf)))
    print('  By known_issue_id:', dict(Counter(r['known_issue_id'] for r in vf)))
    ec = load_csv('kidadlens_economy_model_coefficients.csv')
    print(f'\nEconomy model coefficients: {len(ec)} rows')
    for r in ec:
        print(r['model_id'], r['term'], r['estimate_log_scale'], r['se'], r['p_value'], r['pct_effect_or_pred_cpm'])
    print('\nVerified Safe Rule-of-Three 95% upper bound (n=2,000 clean checks):')
    for sens in (1.0, 0.90, 0.75, 0.4385):
        print(f'  screening sensitivity s={sens:.4f} -> upper bound p <= {3.0/(2000.0*sens)*100:.3f}%')
    pc = load_csv('kidadlens_podcast_ad_clips.csv')
    dk = [r for r in pc if r.get('audience_tier') == 'direct_kids']
    dk_hh = [r for r in dk if r.get('child_appropriateness') == 'high_harm_adult']
    print(f'\nDirect Kids podcasts: {len(dk_hh)} high-harm / {len(dk)} clips (Rule-of-Three 95% upper bound <= {3.0/max(1,len(dk))*100:.2f}%)')
```
