import { createBrowserRouter } from 'react-router'
import { RequireAuth } from '@/core/auth/components/RequireAuth'
import { SignInPage } from '@/core/auth/components/SignInPage'
import { paths } from '@/core/navigation/routes'
import { CustomExercisePage } from '@/modules/exercises/components/CustomExercisePage'
import { ExerciseDetailPage } from '@/modules/exercises/components/ExerciseDetailPage'
import { ExercisesPage } from '@/modules/exercises/components/ExercisesPage'
import { ProgressPage } from '@/modules/progress/components/ProgressPage'
import { RoutinesPage } from '@/modules/routines/components/RoutinesPage'
import { WorkoutHistoryPage } from '@/modules/workouts/components/WorkoutHistoryPage'
import { AppShellRoute } from './AppShellRoute'
import { HomeRoute } from './HomeRoute'
import { LiveWorkoutRoute } from './LiveWorkoutRoute'
import { Placeholder } from './Placeholder'
import { RoutineBuilderRoute } from './RoutineBuilderRoute'
import { RoutineDetailRoute } from './RoutineDetailRoute'
import { WorkoutSummaryRoute } from './WorkoutSummaryRoute'

// The route-to-slice mapping lives here and nowhere else. These placeholders become slice
// components as each slice is built; the paths stay put.
export const router = createBrowserRouter([
  { path: paths.signIn, element: <SignInPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppShellRoute />,
        children: [
          { path: paths.home, element: <HomeRoute /> },
          { path: paths.routines, element: <RoutinesPage /> },
          // Before the :routineId route, or "new" would be read as an id.
          { path: paths.newRoutine, element: <RoutineBuilderRoute /> },
          { path: `${paths.routines}/:routineId/edit`, element: <RoutineBuilderRoute /> },
          { path: `${paths.routines}/:routineId`, element: <RoutineDetailRoute /> },
          { path: paths.exercises, element: <ExercisesPage /> },
          // Before the :exerciseId route, or "new" would be read as an id.
          { path: paths.newExercise, element: <CustomExercisePage /> },
          { path: `${paths.exercises}/:exerciseId/edit`, element: <CustomExercisePage /> },
          { path: `${paths.exercises}/:exerciseId`, element: <ExerciseDetailPage /> },
          { path: paths.workout, element: <LiveWorkoutRoute /> },
          { path: paths.workouts, element: <WorkoutHistoryPage /> },
          { path: `${paths.workouts}/:workoutId`, element: <WorkoutSummaryRoute /> },
          { path: paths.progress, element: <ProgressPage /> },
          { path: paths.profile, element: <Placeholder titleKey="profile" /> },
        ],
      },
    ],
  },
])
