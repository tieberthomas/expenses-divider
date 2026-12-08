# UI

Visual source of truth for the first app screens. Open [ui-mocks/snapshot-phone-screens.html](./ui-mocks/snapshot-phone-screens.html) in a browser. Domain and [mvp-scope.md](./mvp-scope.md) still win on rules and how much is in the first slice; this file wins on **layout and chrome**.

Chosen direction: **Snapshot** (one screen, one job). Desktop / fullscreen is paused; design for a phone.

Sample trip in the mock: Portugal 2026 — Alice (AL), Bob (BO), Linda (LI), Lucas (LU).

---

## Screens

### Home (`/`)

- Title **Expenses Divider** on the left
- Language flag and profile initials on the right, next to each other (flag then **AL**)
- Flag and profile circles are small (24px)
- Flag opens English / Deutsch (flag + label)
- Profile circle: Google users tap it later for profile (no profile page yet). Not shown on group screens
- Tiles in a two-column grid, same size:
  - Dotted plus → create group
  - Existing groups: name + two-letter member initials

Anonymous home (no groups yet) is not designed here.

### Create group

- Back arrow, title **Create group**
- Trip name, your name, others on the trip, **Add another name**, **Create group** (blue, bottom)

### Group (`/g/[groupId]`)

- Back arrow, group name
- Copy link (two overlapping rectangles) and settings cog (Lucide settings) for the creator. No “Copy link” label. No profile circle
- **See who should pay whom**
- Expenses: name, amount, **Paid** [circles], **For everyone** or **For** [circles]
- **Add expense** (blue, bottom)

### Add expense

- Back arrow, title **Add expense**
- What was it, total
- **Paid**: circle + amount, **Add another payer**
- **Split**: Even / Custom
- **For**: toggle circles, **Everyone** when all are on
- **Save expense** (blue, bottom)

---

## Circles

Two-letter initials, not one. Text large enough to read, tight tracking, stay inside the circle. Colors are per person in the mock (AL blue, BO green, LI rust, LU purple). Later a photo can replace initials.

---

## Not in this mock

- Profile page
- “Say who you are” picker
- Settlement list (only the entry button)
- Creator settings contents
- Desktop layout
