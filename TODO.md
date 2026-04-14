# Medora Database & Transcription Fixes

## Current Status
✅ Analyzed errors (Neon tenant issue + frontend false negative)

## Steps Completed
- [x] Created detailed fix plan
- [x] Identified root causes

## Steps Remaining
### Database Connection
1. [x] Install @neondatabase/serverless (already installed)
2. Update config/db.ts for Neon per-request connections
3. [ ] Run migration: `npx drizzle-kit generate:pg` then `npx drizzle-kit db-push`

### Data Model
4. Add clerkId to users schema if missing
5. Update /api/user to store clerkId

### API Fixes
6. Update sessions/stats APIs to join/filter by clerkId

### Frontend
7. Fix VoiceRecorder transcript validation

### Testing
8. Test /api/user, /api/sessions, voice recording E2E

**Next step:** Confirm schema changes and install Neon driver

