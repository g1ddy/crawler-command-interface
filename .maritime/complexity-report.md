## 🚨 Automated Complexity Report

**Last Updated:** 2026-12-22

### 🏥 Repository Health Score: **50.0 / 100**

*   **Formula**: 100 - Penalties for Files exceeding thresholds (LOC > 300, Complexity > 10, Fan-Out > 15).
*   **Total Graph Files**: 142
*   **Measured Files**: 142
*   **Unmeasured Files**: 0

### 🔥 Top 10 High-Complexity Files (Compound Score)
_Score = (LOC/10) + (Complexity*2) + (FanOut*2) + (Instability*20)_

| File | Score | LOC | Complexity | Fan-Out | Instability |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `app/domain/research-compiler.ts` | **355.4** | 1254 | 98 | 7 | 1 |
| `app/domain/countdowns.ts` | **229.2** | 399 | 92 | 1 | 0.17 |
| `app/domain/validation.ts` | **227.2** | 483 | 74 | 9 | 0.64 |
| `app/domain/projection/helpers.ts` | **156.5** | 245 | 60 | 2 | 0.4 |
| `src/application/crawler-actions.ts` | **138.9** | 129 | 51 | 4 | 0.8 |
| `src/shell/adapters/CrawlerWorkspace.tsx` | **129.7** | 407 | 16 | 19 | 0.95 |
| `app/domain/compiler.ts` | **122.2** | 349 | 35 | 2 | 0.67 |
| `src/features/crawler/crawler-presentation.ts` | **121.1** | 260 | 37 | 5 | 0.56 |
| `src/application/crawler-session-controller.ts` | **118.7** | 362 | 20 | 12 | 0.92 |
| `app/domain/research-validator.ts` | **110.9** | 273 | 27 | 7 | 0.78 |

### 🧠 Top 10 Logic-Heavy Files (Cyclomatic Complexity)
| File | Max Complexity | LOC |
| :--- | :--- | :--- |
| `app/domain/research-compiler.ts` | **98** | 1254 |
| `app/domain/countdowns.ts` | **92** | 399 |
| `app/domain/validation.ts` | **74** | 483 |
| `app/domain/projection/helpers.ts` | **60** | 245 |
| `src/application/crawler-actions.ts` | **51** | 129 |
| `src/features/crawler/crawler-presentation.ts` | **37** | 260 |
| `app/domain/compiler.ts` | **35** | 349 |
| `src/features/inventory/equipment/equipment-presentation.ts` | **33** | 183 |
| `app/domain/observations.ts` | **29** | 325 |
| `app/domain/research-validator.ts` | **27** | 273 |
