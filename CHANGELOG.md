# Changelog

All changes made to this project are logged here, most recent first.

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
