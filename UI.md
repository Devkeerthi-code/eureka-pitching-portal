# UI.md

# Eureka! Pitching — UI/UX Specification

## 1. Overall Design Direction

The interface should be:

- Minimal
- Professional
- Clean
- Academic/event-oriented
- Functional
- Mobile-first
- Easy to scan during an event

This is an engineering/event portal, not a marketing website.

### Explicitly avoid

- Vibrant gradient backgrounds
- Large decorative gradients
- Neon colours
- Excessive animations
- Glassmorphism
- Excessive rounded cards
- Huge hero sections
- Generic "AI startup" visual styling
- Excessive shadows
- Decorative illustrations that do not serve a function
- Unnecessary motion
- Cluttered dashboards

The visual language should feel closer to a well-designed university/institutional event portal than a startup landing page.

## 2. Logos

The official **Eureka** and **NEC** logos will be supplied separately by the user and placed in the repository.

The agent must use the supplied logo files as-is.

Do not:

- redraw the logos
- recolour the logos
- distort their aspect ratio
- replace them with text approximations
- use generated substitute logos
- apply gradients or effects to the logos

Use the correct logo variant according to the supplied assets.

Recommended locations:

### Public/event pages

Display the Eureka and NEC logos together in the header.

### Authenticated pages

Use a compact header containing the relevant event branding.

The logos should remain visually subordinate to the actual application content.

## 3. Colour System

Use a restrained neutral palette.

Preferred foundation:

- White / off-white page background
- Dark charcoal/near-black primary text
- Muted grey secondary text
- Subtle grey borders
- One restrained accent colour derived from the official event branding where appropriate

Do not introduce multiple bright accent colours.

Do not use gradients.

The interface should remain visually coherent even if the supplied logos contain their own colours.

Semantic colours may be used sparingly:

- Green for successful check-in/status
- Red for errors/destructive actions
- Amber for warnings/pending states

These should be used as small indicators, not large coloured panels.

## 4. Typography

Use a clean modern sans-serif font.

Prioritise:

- readability
- clear hierarchy
- compact information density
- good mobile rendering

Avoid decorative display fonts.

Suggested hierarchy:

```text
Page title
  ↓
Section title
  ↓
Label
  ↓
Value / body text
```

Do not make every heading oversized.

## 5. Layout

Use a restrained content width.

Desktop:

```text
┌───────────────────────────────────────────────┐
│ Logo / Event              User / Actions      │
├───────────────────────────────────────────────┤
│                                               │
│                 Main content                  │
│                                               │
└───────────────────────────────────────────────┘
```

Mobile:

```text
┌─────────────────────┐
│ Logo       Menu     │
├─────────────────────┤
│                     │
│ Main content        │
│                     │
└─────────────────────┘
```

Avoid unnecessary full-width sections.

Use whitespace to create hierarchy rather than decorative backgrounds.

## 6. Header

The header should be compact.

It should contain:

- Eureka logo
- NEC logo
- page/event identity where appropriate
- authenticated user's name or role
- logout action where appropriate

Do not create a giant hero/header.

## 7. Public Homepage

The homepage should immediately communicate:

- Eureka! Pitching
- Event date
- Venue
- Basic event information
- Participant login
- Results link
- Google Form link if still required

Example conceptual layout:

```text
[EUREKA LOGO]    [NEC LOGO]

Eureka! Pitching

24 August 2026
RVCE — CS CRB 303

3 min pitch · 5 min jury Q&A

[ Participant Login ]

[ Registration / Google Form ]

[ Results ]
```

Keep it compact.

No large marketing copy is required.

## 8. Login Page

The login page should be extremely simple.

```text
[EUREKA] [NEC]

Participant Login

Enter your registered team leader email.

[ Email ]

[ Send Login Link ]

A login link will be sent to your email.
```

No password field.

No signup form.

No social login.

## 9. Participant Dashboard

The participant dashboard is the primary participant interface.

It should use a simple information hierarchy rather than a complex application shell.

Concept:

```text
Eureka! Pitching
Team Dashboard

Team
────────────────────
Team Name
EUREKA26-T004
Leader Name
Team Size: 6

Event
────────────────────
24 August 2026
RVCE — CS CRB 303

Status
────────────────────
✓ Checked In

Pitch Order
────────────────────
4

Results
────────────────────
Not announced yet

Certificates
────────────────────
Not available yet
```

Once results/certificates exist, the corresponding sections should update.

## 10. Participant QR

The participant dashboard should display the team's QR code clearly enough for an organiser to scan.

Concept:

```text
Your Team QR

       ┌─────────┐
       │         │
       │   QR    │
       │         │
       └─────────┘

Team ID
EUREKA26-T004
```

The QR should not be surrounded by unnecessary decoration.

Provide an optional "Show QR" / expandable treatment if screen space is limited.

## 11. Organiser Dashboard

The organiser dashboard should prioritise speed during the event.

The organiser should be able to understand the current state immediately.

Top-level summary:

```text
Teams          9
Checked In     7
Pending        2
Results        Draft
```

Use compact statistics, not oversized dashboard cards.

## 12. Organiser Team List

Use a compact table on desktop and a card/list representation on mobile.

Desktop:

```text
Team       Leader       Pitch     Check-in
------------------------------------------------
Alpha      Person A     4         ✓
Beta       Person B     1         ✓
Gamma      Person C     —         Pending
```

Actions should be obvious.

The team row should link to the team detail view.

## 13. Team Detail

The organiser should see:

```text
Team Alpha
EUREKA26-T004

Leader
Person A

Team Size
6

Pitch Order
[ 4 ] [ Save ]

Check-in
✓ Checked in
24 Aug 2026, 09:17

QR
[ QR image ]

Team Information
...
```

Actions should be clearly separated from information.

## 14. Check-In UI

The check-in workflow must be optimized for mobile.

After scanning a QR:

```text
Team Found

Team Alpha
Leader: Person A
Team ID: EUREKA26-T004

[ Confirm Check-In ]

[ Cancel ]
```

After confirmation:

```text
✓ Team Checked In
```

Use a restrained success indicator.

Do not use full-screen celebratory animations.

## 15. Results UI

### Organiser

Use a simple form:

```text
Results

1st Place
[ Team selector ]

2nd Place
[ Team selector ]

3rd Place
[ Team selector ]

[ Save Draft ]

[ Publish Results ]
```

If already published:

```text
Results Published

[ Edit Results ]
[ Unpublish ]
```

### Public

The public results page should be extremely clean:

```text
Eureka! Pitching 2026

Results

1
Team Alpha

2
Team Beta

3
Team Gamma
```

Avoid excessive trophy graphics or animations.

## 16. Certificate UI

### Organiser

```text
Certificates

Team Alpha

Participation Certificate
[ Upload ]

Winner Certificate
[ Upload ]

Status:
Not Published

[ Publish Certificates ]
```

The upload state should clearly distinguish:

- not uploaded
- uploaded but unpublished
- published

### Participant

```text
Certificates

Participation Certificate
[ Download ]

Winner Certificate
[ Download ]
```

Do not show a disabled download button if the certificate does not exist. Use a clear text status instead.

## 17. Status Indicators

Use compact status badges/text.

Examples:

```text
✓ Checked In
Pending
Published
Not Published
Available
Not Available
```

Avoid huge coloured banners.

## 18. Forms

Forms should be straightforward.

Requirements:

- Clear labels above fields
- Logical grouping
- Visible validation errors
- Clear save/cancel actions
- No unnecessary multi-step forms
- Good keyboard and mobile behaviour

For organiser forms, destructive actions such as unpublish should require confirmation.

## 19. Buttons

Use a restrained button hierarchy:

### Primary

Used for actions such as:

- Login
- Confirm Check-In
- Save
- Publish

### Secondary

Used for:

- Cancel
- View
- Edit
- Back

### Destructive

Used for:

- Unpublish
- Delete, if any deletion operation is actually required

Avoid excessive use of primary buttons.

## 20. Cards

Cards may be used where they improve grouping, especially on mobile.

However:

- Use subtle borders.
- Keep corner radius modest.
- Avoid floating/glass cards.
- Avoid heavy shadows.
- Do not put every individual field in a separate card.

## 21. Tables

Desktop organiser views may use tables.

On mobile, tables should not create horizontal scrolling for basic operations.

Use responsive cards/list rows when necessary.

## 22. QR Scanner UI

If a browser-based scanner is implemented, the scanner screen should be functional rather than decorative.

Concept:

```text
Scan Team QR

┌─────────────────────┐
│                     │
│     camera view     │
│                     │
└─────────────────────┘

Point the camera at the team QR.

[ Enter Team ID Manually ]
```

Provide manual fallback.

If browser/device compatibility makes continuous camera scanning unreliable, retain the manual Team ID/search fallback rather than introducing a complicated native/mobile system.

## 23. Responsive Design

The event will primarily be accessed from phones.

Priorities:

1. Mobile
2. Tablet
3. Desktop

Test at minimum:

- narrow mobile width
- standard mobile width
- tablet
- desktop

Organiser workflows must remain usable with one hand where practical.

## 24. Accessibility

Implement sensible baseline accessibility:

- semantic HTML
- keyboard-accessible controls
- visible focus states
- sufficient text contrast
- labels for form controls
- meaningful button text
- alt text for logos
- QR has an accessible Team ID text fallback

Do not sacrifice accessibility for visual styling.

## 25. Motion

Keep motion minimal.

Allowed:

- subtle page transitions
- loading indicators
- button state transitions
- small success/error feedback

Avoid:

- parallax
- animated gradients
- excessive hover animations
- confetti
- large entrance animations

## 26. Empty / Loading / Error States

Every data-dependent section should have a sensible state.

Examples:

```text
Loading teams...
```

```text
No teams found.
```

```text
Results have not been published yet.
```

```text
Certificates are not available yet.
```

Errors should be concise and actionable.

## 27. Branding Rules

The supplied official Eureka and NEC logos are authoritative.

Use the exact supplied assets.

Do not infer a brand colour palette from memory.

If the logos contain specific colours, they may naturally remain visible while the application UI remains neutral.

Do not use the logos as giant background graphics.

## 28. Visual Quality Target

The finished interface should feel like:

- a polished university event portal
- restrained
- professional
- information-dense but not cluttered
- fast
- reliable
- intentionally designed

It should NOT feel like:

- a generic SaaS dashboard template
- an AI startup landing page
- a crypto/Web3 interface
- a gaming interface
- a gradient-heavy modern landing page

## 29. UI Acceptance Criteria

- [ ] Official supplied Eureka logo is used.
- [ ] Official supplied NEC logo is used.
- [ ] No gradient backgrounds.
- [ ] No unnecessary vibrant colour palette.
- [ ] No excessive decorative animations.
- [ ] Public homepage is compact and functional.
- [ ] Login page supports email OTP/magic link without passwords.
- [ ] Participant dashboard is readable on mobile.
- [ ] Organiser dashboard is usable on mobile.
- [ ] QR is clearly visible to participants.
- [ ] Organiser check-in flow is easy to use.
- [ ] Results are easy to read publicly.
- [ ] Certificate status is unambiguous.
- [ ] Buttons and forms have clear hierarchy.
- [ ] Text contrast and focus states are adequate.
- [ ] No unnecessary UI features have been introduced.

## 30. Implementation Instruction

`UI.md` specifies the visual and interaction direction.

The agent may choose the exact component library, CSS implementation, spacing values, icon set, and component structure unless those choices conflict with this document.

When a visual implementation decision is unspecified, prefer:

**simple + neutral + functional + accessible**

over decorative styling.
