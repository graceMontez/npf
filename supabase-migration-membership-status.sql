-- Adds the membership_status column that MembersManagement.jsx and MemberDashboard.jsx
-- already expect but which is missing from the database (confirmed via schema check).
-- Run this once in the Supabase SQL Editor.

alter table profiles
  add column if not exists membership_status text not null default 'member'
  check (membership_status in ('member', 'alumni'));
