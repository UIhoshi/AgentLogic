---
name: product-requirements-grilling
description: Clarify genuinely unresolved product or high-impact UI decisions before specification, mockup generation, or implementation. Ask one decision question at a time (with a recommended default) and skip unnecessary questionnaires when intent is already clear.
---

Inspect the repository before asking about facts it can answer.

## Clear-Brief Fast Path

If the user's request is already unambiguous, low-risk, and concrete (or isolated small edits), do **not** run a ritual 7-dimension questionnaire. Proceed directly (for net-new UI still record a crisp `.specify/<task>/requirements-brief.md` from stated decisions before mockup generation so Gate 2 stays traceable).

## Unresolved Decision Protocol

When high-impact decisions remain unresolved (goal/users, core flow, scope/non-goals, brand/assets, integrations/permissions, responsive/a11y constraints, or acceptance criteria):
- Ask **exactly one** unresolved decision question at a time with a recommended answer and brief trade-off (no bulk questionnaires).
- Write `.specify/<task>/requirements-brief.md` using `assets/requirements-brief.md`, marking each decision as user-confirmed, recommended-and-accepted, or unresolved.
- Do not generate a mockup or write formal UI code until required sections are complete and approved.

After approval, proceed directly to `ui-ux-pro-max` followed by mandatory project-local text-to-image mockup generation (`.specify/mockups/`), unless the user explicitly opts out. For an existing layout the user dislikes, capture a current screenshot first and include it alongside the change brief.

Run `scripts/validate-requirements-brief.ps1` before mockup generation and UI implementation; if missing sections remain, resolve only those gaps.

If requirements change after mockup approval, treat prior approval as stale and block UI coding: reopen `requirements-grilling` via `scripts/skill-enforcement.ps1 -Mode reopen`, update `requirements-brief.md`, and ask the user whether to (A) generate a new mockup revision or (B) reuse the base mockup with a recorded delta-confirmation artifact covering changed placement, visual hierarchy, and key interactions.
