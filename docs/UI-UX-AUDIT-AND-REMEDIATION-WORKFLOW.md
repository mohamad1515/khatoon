# UI/UX Audit and Remediation Workflow

## 1. Purpose

Use this workflow when the project already contains partially implemented pages and components. The goal is to improve the current product without unnecessarily rewriting working code.

## 2. Audit before editing

Inspect:
- App routes and page structure
- Shared layouts
- Header/navigation
- Product card variants
- Product listing and detail pages
- Cart and checkout
- Customer account
- Admin pages
- Design tokens and global styles
- Responsive behavior
- Existing interactions and API integrations

Do not infer completion from filenames. Inspect actual behavior and rendered UI.

## 3. Gap report format

For each finding, record:

| Field | Description |
|---|---|
| ID | Unique finding identifier |
| Page/component | Affected area |
| Current behavior | What exists now |
| Expected behavior | What the specification requires |
| Gap | Missing, incorrect, or incomplete behavior |
| Severity | Critical / High / Medium / Low |
| User impact | Why it matters |
| Proposed change | Recommended correction |
| Dependencies | API, design, data, or other work |
| Approval required | Yes/No |

## 4. Severity definitions

- Critical: blocks purchase, account access, core navigation, or data correctness.
- High: major usability, accessibility, responsive, or trust issue.
- Medium: meaningful inconsistency or missing secondary capability.
- Low: cosmetic refinement with limited user impact.

## 5. Remediation order

1. Broken or misleading core journeys.
2. Missing required page sections and navigation.
3. Product card and product detail correctness.
4. Cart and checkout usability.
5. Responsive and RTL defects.
6. Accessibility defects.
7. Design consistency and visual polish.
8. Nonessential enhancements.

## 6. Change control

- Do not delete working features without approval.
- Do not replace existing components until their dependencies are understood.
- Prefer targeted refactoring over full rewrites.
- Record behavior changes.
- Update related documentation and tests.
- Keep a deferred-work list with rationale and target phase.

## 7. Audit deliverables

Produce:
- Current-state inventory
- Page-by-page gap report
- Component gap report
- Responsive/RTL report
- Accessibility findings
- Prioritized remediation backlog
- Questions requiring product-owner decisions

## 8. Completion report

For each remediated item, report:
- Finding ID
- Files/components changed
- Behavior corrected
- Tests performed
- Remaining limitations
- Documentation updated
