import { createBrowserRouter } from 'react-router'
import { RequireAuth } from '@/core/auth/components/RequireAuth'
import { SignInPage } from '@/core/auth/components/SignInPage'
import { AppShell } from '@/core/navigation/components/AppShell'
import { paths } from '@/core/navigation/routes'
import { CustomExercisePage } from '@/modules/exercises/components/CustomExercisePage'
import { ExerciseDetailPage } from '@/modules/exercises/components/ExerciseDetailPage'
import { ExercisesPage } from '@/modules/exercises/components/ExercisesPage'
import { RoutineDetailPage } from '@/modules/routines/components/RoutineDetailPage'
import { RoutinesPage } from '@/modules/routines/components/RoutinesPage'
import { Placeholder } from './Placeholder'
import { RoutineBuilderRoute } from './RoutineBuilderRoute'

// The route-to-slice mapping lives here and nowhere else. These placeholders become slice
// components as each slice is built; the paths stay put.
export const router = createBrowserRouter([
  { path: paths.signIn, element: <SignInPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: paths.home, element: <Placeholder titleKey="home" /> },
          { path: paths.routines, element: <RoutinesPage /> },
          // Before the :routineId route, or "new" would be read as an id.
          { path: paths.newRoutine, element: <RoutineBuilderRoute /> },
          { path: `${paths.routines}/:routineId/edit`, element: <RoutineBuilderRoute /> },
          { path: `${paths.routines}/:routineId`, element: <RoutineDetailPage /> },
          { path: paths.exercises, element: <ExercisesPage /> },
          // Before the :exerciseId route, or "new" would be read as an id.
          { path: paths.newExercise, element: <CustomExercisePage /> },
          { path: `${paths.exercises}/:exerciseId/edit`, element: <CustomExercisePage /> },
          { path: `${paths.exercises}/:exerciseId`, element: <ExerciseDetailPage /> },
          { path: paths.progress, element: <Placeholder titleKey="progress" /> },
          { path: paths.profile, element: <Placeholder titleKey="profile" /> },
        ],
      },
    ],
  },
])
