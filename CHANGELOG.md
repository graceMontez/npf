# Changelog

All changes made to this project are logged here, most recent first.

## 2026-07-27 (5) — Edit Profile Page

### `src/components/Member/EditProfile.jsx` (new file)
- New form at `/profile/edit` for members to update Full Name, Denomination, Program of Study, Index Number, Level, NPF Number, Residence, Contact Number, and Photo — all the fields shown on the ID card, plus NPF Number (previously unused by any form despite existing in the database and being needed by the attendance scanner).
- Loads existing profile values on open; photo upload reuses the same `avatars` storage bucket/path convention as sign-up.

### `src/contexts/AuthContext.jsx`
- Added `refreshProfile()` so the app's profile data updates immediately after a save, without requiring a full page reload.

### `src/App.jsx`
- Added the protected `/profile/edit` route.

### `src/components/Member/MemberDashboard.jsx`
- Wired up the previously non-functional "Edit Profile →" button and the bottom nav "Profile" button — both now navigate to `/profile/edit`.

## 2026-07-27 (4) — Schema Fix + ID Card Wave Redesign

**Note:** entries (4)–(8) that existed in an earlier branch of this project (ID card color correction, app-wide color change, splash screen, wave slant/height, edit-profile page) were not present in the version uploaded for this round — this project had continued development independently (attendance system, admin management, role selection). This entry picks up from the uploaded state.

### `supabase-migration-membership-status.sql` (new file)
- Confirmed via a live schema query that `profiles` was missing the `membership_status` column, even though `MembersManagement.jsx` (Mark as Alumni/Member toggle) and `MemberDashboard.jsx` (ID card badge) both depend on it. Adds it (`'member'` or `'alumni'`, defaults to `'member'`). **Run manually in Supabase SQL Editor.**

### `src/components/Member/MemberDashboard.jsx`
- Replaced the rippled `Q`-curve wave graphics on the ID card with a single diagonal "slanted" wave (matching an earlier design), increased on both front and back, and added to the **bottom** of both faces as well (previously top-only). Card content (photo, name, badge, detail rows) repositioned to clear the taller waves.

## 2026-07-27 (3) — Member ID Card

### `src/components/SignUp.jsx`
- Added optional fields: Program of Study, Index Number, Level, Residence, Contact Number.
- Added a profile photo upload (file input with preview), uploaded to a Supabase Storage bucket called `avatars` at signup, storing the public URL in the new `photo_url` column.

### `src/components/Member/MemberDashboard.jsx`
- Added a flippable ID card (`IDCard` component) below the welcome section: front shows photo/initials, name, program, level, index number; back shows residence, contact, denomination, email. Click/tap the card to flip.
- Falls back to an initials avatar (e.g. "SM") when no photo has been uploaded.

### `supabase-migration-idcard.sql` (new file)
- SQL to run once in the Supabase SQL Editor: adds the 6 new `profiles` columns, creates the public `avatars` storage bucket, and adds RLS policies so each member can only upload/update their own photo (stored under `avatars/{user_id}/...`).
- **This step must be run manually in Supabase — it isn't something that can be applied from the app's code.**

## 2026-07-27 (2)

### `src/index.css`
- Root cause of the unstyled/broken layout in the browser: this file used Tailwind v3's `@tailwind base; @tailwind components; @tailwind utilities;` syntax, but the project has Tailwind v4 installed. v4 doesn't scan component files for classes with that syntax, so almost none of the app's utility classes (`rounded-3xl`, `shadow-lg`, `max-w-md`, `p-8`, `bg-white`, etc.) were ever being generated — only ~43 leftover/incidental classes compiled instead of the ~130 the app actually uses.
- Replaced the file's contents with the correct v4 import: `@import "tailwindcss";`
- Verified with a production build: compiled utility class count went from 43 to 130, and all previously-missing classes are now present.

## 2026-07-27

### `src/components/Home.jsx`
- Fixed broken logo: was pointing at `/logo1.jpg`, which doesn't exist in `public/`. Changed to `/logo.jpg` (the file that's actually there), matching what `SignUp.jsx` already used.

### `src/App.jsx`
- Removed the leftover "TAILWIND IS WORKING!" debug banner (red bar + comment) that was rendering above every page.
