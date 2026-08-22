# Gym Tracker - Product Feature Brief

## Product intent

Create a personal gym companion that makes it quick to plan workouts, log them during a session, remember prior performance, and see meaningful progress over time. The experience should be supportive and low-friction, especially between sets.

## Product principles

- Logging a set should take only a few seconds.
- Past performance should be available at the exact moment it is useful.
- The product should encourage consistency without making missed workouts feel punitive.
- Personal workout data is private, reliable, and available even with a weak connection.

## 1. Authentication and profile

### Sign-in

- One sign-in option: **Continue with Google**.
- A Google account creates the user profile automatically on first use.
- The account syncs routines, workout history, goals, and preferences across devices.
- Settings include sign out and account deletion.
- A brief privacy explanation makes clear that workout data is private and belongs to the user.

### Profile and preferences

Google name and photo can be used as defaults. Keep setup light and let users change these preferences later:

- Units: kg/lb and cm/ft-in.
- Time zone and language.
- Main training goal: strength, muscle gain, weight loss, general fitness, or endurance.
- Experience level: beginner, intermediate, or advanced.
- Preferred training frequency and available equipment.
- Default rest-timer duration.
- Optional body measurements: body weight and height.

The minimum onboarding path should be: choose units, select a goal, then begin planning or logging a workout.

## 2. Exercise library

The library is a reliable catalogue used to build routines and understand exercises.

### Exercise details

- Name and optional alternate name.
- Primary and secondary muscle groups.
- Required equipment and exercise category (strength, cardio, bodyweight, mobility).
- Short instructions or key form cues.
- Optional demonstration image or video.
- Explicit tracking format: weight + reps, reps only, time, distance + time, or assisted weight.
- Useful defaults such as rest time and unilateral status.

### Discovery and personalisation

- Search by name.
- Browse and filter by muscle group, equipment, and category.
- Recently used exercises and favourites for fast access.
- Private custom exercises for uncommon machines or personal variations, with name, equipment, muscle group, tracking format, and notes.

Start with a clean, curated selection of common exercises. Custom exercises cover the long tail better than an enormous, inconsistent catalogue.

## 3. Routines

A routine is a reusable workout template.

- Name, optional description, and optional target day.
- Ordered exercises, each with planned sets, reps, target weight, rest time, and notes.
- Add, reorder, edit, duplicate, archive, and delete routines.
- Optional warm-up sets.
- Start a live workout directly from a routine.
- Allow changes during a workout without changing the template unless the user explicitly saves them.
- Support a convenient **Copy last completed workout** action.

Future enhancement: ready-made templates such as full body, push/pull/legs, and beginner strength.

## 4. Live Workout

This is the core experience: fast, focused, and resilient.

- Start from a routine or an empty workout.
- Track workout duration automatically.
- Log each set with weight, reps, and optional effort (RPE) or notes.
- Mark sets complete, add or remove sets, and add, remove, reorder, or substitute exercises mid-session.
- Start a rest timer automatically after a completed set.
- Finish with a clear summary: duration, total volume, completed exercises, and personal records.
- Protect an in-progress workout from accidental loss when the app is locked or closed.

### Last-performance reference

For every exercise, show the most recent completed performance directly next to today’s set inputs. Preserve the actual set-by-set record rather than an average.

Example: **Bench press - Last time:** 60 kg x 10, 60 kg x 9, 55 kg x 10.

- Prefill today’s planned fields from the previous performance when helpful, while keeping every field editable.
- Use the latest completed instance of the same routine; if none exists, fall back to the latest completed performance for that exercise.
- Never use an abandoned workout as the reference.
- Clearly label the reference as “Last time” so it is never mistaken for today’s activity.

## 5. Workout History

Workout History is the source of truth for past training and the data behind analytics and last-performance references.

- Chronological list of completed workouts.
- Each item shows date, routine name, duration, total volume, and a short summary.
- Open any workout for its complete exercise, set, note, and personal-record details.
- Search and filter by routine, exercise, and date.
- Edit a past workout if something was missed, and delete one with confirmation.

## 6. Progress Analytics

Analytics should answer two questions: “Am I getting stronger?” and “Am I being consistent?”

### Core views

- Exercise progression in weight and reps.
- Estimated one-rep-max trend.
- Training volume over time.
- Workout frequency and consistency.
- Personal-record list and milestones.
- Optional body-weight trend when the user logs body weight.

### Filters

- Exercise.
- Date range.
- Muscle group.
- Routine.

Keep the default dashboard small and useful: recent consistency, volume trend, and a few selected exercise-progress charts. Avoid a dense metrics dashboard in the first version.

## 7. Calendar

The calendar makes consistency visible at a glance.

- Month view with completed workout days clearly marked.
- Tap a day to view completed workouts or planned routines.
- Display rest days naturally, without treating them as failures.
- Surface goal progress and planned workout days when available.
- Quick actions to schedule a routine or start/log a workout for a selected day.

For the first release, focus on completed workouts. Scheduling is a later layer once logging is established.

## 8. Offline access

Offline support should be automatic, not a separate mode.

- Make the exercise library, routines, and recent history available without a connection.
- Allow users to start and finish workouts offline.
- Save changes locally and sync automatically when the connection returns.
- Show a subtle saved/syncing status.
- Resolve conflicts safely and never silently discard workout data.

This is especially valuable in gyms with poor reception, but it should only launch when offline workout logging is dependable.

## 9. Goals

Goals should motivate progress while remaining adaptable to real life.

### Goal types

- Workout count.
- Workout time.
- Total volume lifted.
- Training a chosen muscle group.
- Body-weight target.
- Exercise-specific target, such as bench press 80 kg x 5.
- Habit target, such as training three times per week.

### Time horizons

- Daily: movement, minutes, or completing a workout.
- Weekly: workouts, minutes, volume, or muscle-group coverage.
- Monthly: cumulative consistency and progress.
- Yearly: long-term milestones and training totals.

### Goal experience

- Let users choose one primary goal and only a few supporting goals.
- Show progress in relevant places, especially after a workout finishes.
- Let missed periods reset naturally; avoid punitive streak mechanics.
- Let users pause or revise goals for injuries, travel, or plan changes.

## Suggested release sequence

1. Google sign-in and essential preferences.
2. Curated exercise library and custom exercises.
3. Routines.
4. Live Workout, including last-performance references and rest timer.
5. Workout History.
6. Basic weekly workout goal.
7. Calendar based on completed workouts.
8. Core analytics.
9. Reliable offline access.
10. Advanced goals, analytics, and prebuilt routine templates.

## Success criteria

- A new user can reach their first logged set quickly.
- A returning user can see exactly what they lifted last time without leaving the workout screen.
- Users can trust that completed and in-progress workouts are not lost.
- Progress is understandable without requiring fitness expertise.
