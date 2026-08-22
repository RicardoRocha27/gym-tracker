# Gym Tracker - Engineering Brief

## Technical direction

Build this as a responsive, mobile-first web application that feels immediate during a workout. It should work beautifully on phones first, while making purposeful use of the extra space available on tablets and desktop.

The main technical principle is local-first:

> Every workout action feels instant. Saving and cloud sync happen in the background.

## Recommended stack

| Area | Choice | Purpose |
|---|---|---|
| Frontend | React + TypeScript + Vite | Main web application |
| Styling and components | Tailwind CSS + shadcn/ui | Fast, consistent, accessible interface work |
| Navigation | React Router | App screens and routes |
| Server data | TanStack Query | Fetching, caching, optimistic updates, background refresh |
| Local data | IndexedDB | Durable offline storage for workouts and queued changes |
| Backend | Supabase | Authentication, PostgreSQL database, storage, APIs, and server-side functions when needed |
| Authentication | Supabase Auth with Google | Google-only sign-in |
| Charts | Recharts | Progress, volume, personal-record, and consistency charts |
| Offline / installability | PWA | Installable web app with offline access |
| Deployment | Vercel | Frontend deployment |

## Architecture at a glance

```text
React interface
      |
      v
TanStack Query cache  <---->  Supabase (Google Auth + PostgreSQL)
      |
      v
IndexedDB
  - active workout
  - completed sets
  - offline routines/history cache
  - queued changes waiting to sync
```

## What TanStack Query does

Use TanStack Query. It keeps the React interface fast and consistent while data is fetched or updated.

- Loads routines, exercises, history, analytics, calendar data, and goals.
- Caches server data so returning to a screen feels quick.
- Updates the interface optimistically, before the cloud request completes.
- Refreshes data quietly in the background.
- Retries safe requests when a connection returns.

TanStack Query is not the durable offline database. It works alongside IndexedDB rather than replacing it.

## Immediate interactions: the required behaviour

The following actions must update instantly, with no blocking spinner or waiting state:

- Create, edit, duplicate, archive, or delete a routine.
- Add, edit, reorder, or remove exercises and sets.
- Complete a set.
- Start, pause, resume, and finish a workout.
- Create or change a goal.
- Update a calendar-related action.

For a set completion, the intended flow is:

1. The set appears completed in the interface immediately.
2. The completed set is saved to IndexedDB immediately.
3. TanStack Query updates its local cache immediately.
4. A sync request is sent to Supabase in the background.
5. If the user is offline, the change remains queued and syncs later.

The user should not lose work because the browser closes, the phone locks, or the internet drops.

## Loading and sync states

Avoid spinners in the normal workout flow. A spinner is acceptable only when content truly cannot be shown yet, such as the first application load, an explicit export, or a rare unrecoverable failure.

Prefer quiet states:

- `Saved` - local data and cloud are current.
- `Syncing` - saved locally; background cloud sync is underway.
- `Offline` - saved locally; changes will sync later.
- `Needs attention` - a conflict or repeated sync failure needs the user’s help.

These should be small and unobtrusive, for example a cloud/check icon in the app header or workout header.

## Offline and sync model

### IndexedDB should store

- The in-progress workout, including every completed set.
- Routines and exercise data needed to begin a workout.
- Recent workout history for last-performance references.
- A queue of offline changes that have not reached Supabase.
- A small sync record for each pending change: type, local timestamp, and retry status.

### Sync rules

- Write locally first, then sync.
- Make sync requests safe to retry without duplicating a workout or set.
- Show a conflict only when automatic resolution risks losing meaningful user work.
- Never silently discard a completed set or workout.
- Prefer the most recently edited version for low-risk items such as routine names and notes; preserve both versions for meaningful conflicts if necessary.

## Backend design

Start with Supabase rather than a separate custom Node/Express backend.

Supabase provides Google authentication, PostgreSQL, row-level security, database APIs, file storage for future progress photos, and Edge Functions for sensitive or scheduled work. Add a separate backend only if a later requirement truly needs it, such as complex coaching logic, paid subscriptions, or intensive reporting jobs.

## Suggested data model

Core entities:

- `profiles`
- `exercises` and `custom_exercises`
- `routines`, `routine_exercises`, and `routine_sets`
- `workouts`, `workout_exercises`, and `workout_sets`
- `goals`
- `body_measurements`

Important rule: a completed workout stores its own exercise and set records. It should not depend on the current routine template remaining unchanged. This preserves accurate history and makes the “Last time” reference reliable.

## Mobile-first responsive design

Design the smallest phone experience first, then enhance layouts at larger screen sizes.

### Mobile priorities

- Large touch targets and clear contrast.
- Minimal typing during a workout.
- One focused task per screen.
- Current exercise, set inputs, last performance, and rest timer always easy to reach.
- Bottom navigation for the primary product areas.

### Desktop adaptations

| Area | Mobile | Desktop |
|---|---|---|
| Navigation | Bottom navigation | Persistent sidebar |
| Routines | Single-column cards | List and detail panels |
| Live workout | One active exercise at a time | Exercise list beside the active exercise |
| History | Scrollable list | List, filters, and detail panel side-by-side |
| Analytics | One chart per section | Multi-chart grid with visible filters |
| Calendar | Compact month | Full month with a detail panel |

Do not simply stretch mobile layouts on desktop. Use the space to reveal useful context while protecting the focused live-workout experience.

## Build order

1. React shell, responsive layout, and Google sign-in.
2. Supabase schema and row-level security.
3. Exercise library and routine builder.
4. IndexedDB persistence and sync queue.
5. Live Workout with immediate set logging and last-performance references.
6. Workout History and calendar.
7. Basic analytics and weekly goals.
8. PWA installation, offline hardening, and sync conflict handling.
9. Advanced goals, analytics, and future additions.

## Non-negotiable quality bar

- Completing a set must feel instant.
- An active workout must survive refreshes, browser restarts, and connection loss.
- No normal workout action should block on a network request.
- Mobile usability drives the design; desktop adds context rather than complexity.
- The user always has a clear, calm indication of whether their data is saved or waiting to sync.
