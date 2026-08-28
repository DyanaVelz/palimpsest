# Fonts

| Role | Typeface | Notes |
|---|---|---|
| Wordmark / major dividers only | UnifrakturMaguntia | Never below ~24px. Never for menus, effect names, parameter labels, or anything read at a glance mid-task. |
| Subtitles / short display strings | Geist Pixel | Lock sizes to multiples of its native grid unit; set `image-rendering: pixelated` on any container that might scale it. |
| Body / entire working UI | Geist Mono | Effect names, parameter values, timecodes, tooltips, descriptions, UI copy. If long-form prose is ever needed (docs, onboarding), add Geist Sans for that case only — same family as Geist Mono, costs nothing to add later. |

All three: SIL Open Font License 1.1 (OFL) — free for commercial use,
modification, and redistribution.