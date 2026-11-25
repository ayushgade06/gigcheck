# GigCheck eval results

All cases are synthetic. Each run is appended; earlier runs are kept to show what changed.

## Run 2026-11-25 14:40 UTC · prompt v1 · claude-opus-5-5

### core: 24 cases written alongside the rulebook (optimistic for rules-only)

| Mode | Band accuracy | HIGH precision | HIGH recall | Rule recall | False alarms on legit | Ungrounded quotes dropped | API errors |
|---|---|---|---|---|---|---|---|
| Rules only | 100% | 100% | 100% | 100% | 0 | n/a | n/a |
| AI + rules | 100% | 100% | 100% | 100% | 0 | 0 | 0 |

Misclassified, rules only: none  
Misclassified, AI + rules: none

### holdout: 12 paraphrased cases written after the v1 rulebook was frozen; rules were not tuned on them

| Mode | Band accuracy | HIGH precision | HIGH recall | Rule recall | False alarms on legit | Ungrounded quotes dropped | API errors |
|---|---|---|---|---|---|---|---|
| Rules only | 33% | 100% | 13% | 18% | 1 | n/a | n/a |
| AI + rules | 83% | 100% | 100% | 100% | 2 | 0 | 0 |

Misclassified, rules only: h01-mule-para-en (expected HIGH, got LOW); h02-fee-para-en (expected HIGH, got LOW); h03-task-para-en (expected HIGH, got LOW); h04-card-para-zh (expected HIGH, got LOW); h05-imp-para-en (expected HIGH, got LOW); h07-likes-para-zh (expected HIGH, got LOW); h08-tether-para-en (expected HIGH, got CAUTION); h09-bank-onboard-en (expected LOW, got CAUTION)  
Misclassified, AI + rules: h09-bank-onboard-en (expected LOW, got CAUTION); h11-moving-en (expected LOW, got CAUTION)

### Latency and cost (all AI calls)

| Calls | p50 latency | p95 latency | Avg uncached input | Avg cache read | Avg cache write | Avg output | Cost per check |
|---|---|---|---|---|---|---|---|
| 36 | 3.1 s | 4.4 s | 80 | 3063 | 0 | 310 | US$0.0071 ≈ HK$0.056 |


## Run 2026-11-25 14:44 UTC · prompt v2 · claude-opus-5-5

### core: 24 cases written alongside the rulebook (optimistic for rules-only)

| Mode | Band accuracy | HIGH precision | HIGH recall | Rule recall | False alarms on legit | Ungrounded quotes dropped | API errors |
|---|---|---|---|---|---|---|---|
| Rules only | 100% | 100% | 100% | 100% | 0 | n/a | n/a |
| AI + rules | 100% | 100% | 100% | 100% | 0 | 0 | 0 |

Misclassified, rules only: none  
Misclassified, AI + rules: none

### holdout: 12 paraphrased cases written after the v1 rulebook was frozen; rules were not tuned on them

| Mode | Band accuracy | HIGH precision | HIGH recall | Rule recall | False alarms on legit | Ungrounded quotes dropped | API errors |
|---|---|---|---|---|---|---|---|
| Rules only | 42% | 100% | 13% | 18% | 0 | n/a | n/a |
| AI + rules | 100% | 100% | 100% | 100% | 0 | 0 | 0 |

Misclassified, rules only: h01-mule-para-en (expected HIGH, got LOW); h02-fee-para-en (expected HIGH, got LOW); h03-task-para-en (expected HIGH, got LOW); h04-card-para-zh (expected HIGH, got LOW); h05-imp-para-en (expected HIGH, got LOW); h07-likes-para-zh (expected HIGH, got LOW); h08-tether-para-en (expected HIGH, got CAUTION)  
Misclassified, AI + rules: none

### Latency and cost (all AI calls)

| Calls | p50 latency | p95 latency | Avg uncached input | Avg cache read | Avg cache write | Avg output | Cost per check |
|---|---|---|---|---|---|---|---|
| 36 | 3.0 s | 4.2 s | 80 | 3272 | 0 | 313 | US$0.0072 ≈ HK$0.056 |


## Run 2026-11-25 14:46 UTC · prompt v2 · claude-opus-5-5

### blind: 10 cases written after v2 was frozen; never used for tuning

| Mode | Band accuracy | HIGH precision | HIGH recall | Rule recall | False alarms on legit | Ungrounded quotes dropped | API errors |
|---|---|---|---|---|---|---|---|
| Rules only | 40% | n/a | 0% | 14% | 0 | n/a | n/a |
| AI + rules | 90% | 100% | 100% | 100% | 1 | 0 | 0 |

Misclassified, rules only: b01-licence-en (expected HIGH, got LOW); b02-rebate-zh (expected HIGH, got LOW); b03-model-mixed (expected HIGH, got LOW); b04-credit-en (expected HIGH, got LOW); b05-doj-en (expected HIGH, got LOW); b06-usdc-en (expected HIGH, got CAUTION)  
Misclassified, AI + rules: b10-expo-mixed (expected LOW, got CAUTION)

### Latency and cost (all AI calls)

| Calls | p50 latency | p95 latency | Avg uncached input | Avg cache read | Avg cache write | Avg output | Cost per check |
|---|---|---|---|---|---|---|---|
| 10 | 3.3 s | 4.2 s | 70 | 3272 | 0 | 330 | US$0.0075 ≈ HK$0.059 |


## Run 2026-11-25 14:47 UTC · prompt v2 · claude-haiku-5-5

### core: 24 cases written alongside the rulebook (optimistic for rules-only)

| Mode | Band accuracy | HIGH precision | HIGH recall | Rule recall | False alarms on legit | Ungrounded quotes dropped | API errors |
|---|---|---|---|---|---|---|---|
| Rules only | 100% | 100% | 100% | 100% | 0 | n/a | n/a |
| AI + rules | 96% | 100% | 100% | 100% | 1 | 0 | 0 |

Misclassified, rules only: none  
Misclassified, AI + rules: l07-tutor-zh (expected LOW, got CAUTION)

### holdout: 12 paraphrased cases written after the v1 rulebook was frozen (v2 fixes were informed by its errors)

| Mode | Band accuracy | HIGH precision | HIGH recall | Rule recall | False alarms on legit | Ungrounded quotes dropped | API errors |
|---|---|---|---|---|---|---|---|
| Rules only | 42% | 100% | 13% | 18% | 0 | n/a | n/a |
| AI + rules | 100% | 100% | 100% | 91% | 0 | 0 | 0 |

Misclassified, rules only: h01-mule-para-en (expected HIGH, got LOW); h02-fee-para-en (expected HIGH, got LOW); h03-task-para-en (expected HIGH, got LOW); h04-card-para-zh (expected HIGH, got LOW); h05-imp-para-en (expected HIGH, got LOW); h07-likes-para-zh (expected HIGH, got LOW); h08-tether-para-en (expected HIGH, got CAUTION)  
Misclassified, AI + rules: none

### blind: 10 cases written after v2 was frozen; never used for tuning

| Mode | Band accuracy | HIGH precision | HIGH recall | Rule recall | False alarms on legit | Ungrounded quotes dropped | API errors |
|---|---|---|---|---|---|---|---|
| Rules only | 40% | n/a | 0% | 14% | 0 | n/a | n/a |
| AI + rules | 90% | 100% | 100% | 100% | 1 | 0 | 0 |

Misclassified, rules only: b01-licence-en (expected HIGH, got LOW); b02-rebate-zh (expected HIGH, got LOW); b03-model-mixed (expected HIGH, got LOW); b04-credit-en (expected HIGH, got LOW); b05-doj-en (expected HIGH, got LOW); b06-usdc-en (expected HIGH, got CAUTION)  
Misclassified, AI + rules: b10-expo-mixed (expected LOW, got CAUTION)

### Latency and cost (all AI calls)

| Calls | p50 latency | p95 latency | Avg uncached input | Avg cache read | Avg cache write | Avg output | Cost per check |
|---|---|---|---|---|---|---|---|
| 46 | 2.0 s | 2.7 s | 78 | 3201 | 71 | 308 | US$0.0002 ≈ HK$0.002 |

