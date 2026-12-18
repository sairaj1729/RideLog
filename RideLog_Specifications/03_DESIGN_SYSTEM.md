# 3. Visual Design System

## 3.1 Visual direction
Modern, polished travel SaaS. Use a light warm-neutral canvas, deep navy text, restrained green for positive/settled states and amber/orange for attention. The UI should feel calm, trustworthy and travel-oriented—not like a generic admin template.

## 3.2 Color tokens
Use CSS variables/Tailwind theme tokens; do not scatter hex values through components.
- `--color-bg`: #F7F8FA (page background)
- `--color-surface`: #FFFFFF (cards and panels)
- `--color-surface-muted`: #F1F4F6
- `--color-text`: #17212B
- `--color-text-muted`: #667085
- `--color-border`: #E5E9EF
- `--color-primary`: #183B56 (navy)
- `--color-primary-hover`: #102D43
- `--color-accent`: #2E9D72 (green)
- `--color-accent-soft`: #E8F5EF
- `--color-warning`: #D97706
- `--color-warning-soft`: #FFF4E5
- `--color-danger`: #D14343
- `--color-danger-soft`: #FDECEC
- `--color-info`: #2876B8
Use semantic status colors consistently and never rely on color alone to convey meaning.

## 3.3 Typography
- Font: Inter or system sans-serif fallback.
- Page title: 28–32px desktop, 24px mobile, semibold.
- Section title: 18–20px semibold.
- Body: 14–16px.
- Labels/helper text: 12–13px.
- Numeric totals: 24–32px semibold; use tabular numerals.
Maintain readable line-height and avoid excessive font-size variety.

## 3.4 Layout and spacing
- Max content width: 1200–1320px.
- Desktop sidebar: 240px fixed or sticky.
- Main content padding: 32px desktop, 20px tablet, 16px mobile.
- Card radius: 12–16px.
- Inputs/buttons radius: 8–10px.
- Use an 8px spacing rhythm.
- Shadows subtle; borders should do most of the separation.
- Avoid excessive gradients, glassmorphism, and oversized decorative elements.

## 3.5 Components
Create reusable components:
- AppShell, Sidebar, MobileNav, Topbar
- Button (primary/secondary/ghost/danger)
- Input, Select, Textarea, Checkbox, DateInput
- Card, StatCard, StatusBadge
- Modal/ConfirmDialog
- Toast/Alert
- Skeleton
- EmptyState, ErrorState
- TripCard, ParticipantAvatar/ParticipantRow
- ExpenseRow/ExpenseCard
- CategoryBadge
- BalanceIndicator
- SettlementTransferRow
- StopTimelineItem
- ProtectedRoute

## 3.6 Interaction states
Every interactive control must have:
- Default.
- Hover (pointer devices).
- Focus-visible (keyboard).
- Disabled.
- Loading where relevant.
Form controls additionally need invalid and helper-text states.

## 3.7 Iconography and imagery
- Use one consistent icon library such as Lucide React.
- Use icons to clarify actions, not as decoration.
- Do not depend on remote images for core functionality.
- If trip cover images are included, use optional image URLs and graceful fallbacks; image upload is not MVP.
- Avoid copyrighted brand marks.

## 3.8 Accessibility
- Contrast target WCAG AA for normal text.
- Semantic headings in order.
- Every input has a visible label.
- Dialog traps focus and closes on Escape where appropriate.
- All actions keyboard accessible.
- Charts include text summaries or accessible labels.
- Status and balance meaning is communicated with text, not color alone.
