export function App() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-6">
      <p className="text-muted-foreground text-sm tracking-widest uppercase">Phase 0</p>
      <h1 className="text-4xl font-semibold tracking-tight">Gym Tracker</h1>
      <div className="bg-card flex w-full max-w-sm flex-col gap-3 rounded-2xl border p-5">
        <div className="flex items-baseline justify-between">
          <span className="text-muted-foreground text-sm">Layers sealed</span>
          <span className="text-primary text-2xl font-semibold tabular-nums">5</span>
        </div>
        <div className="bg-muted h-2 overflow-hidden rounded-full">
          <div className="bg-primary h-full w-full rounded-full" />
        </div>
      </div>
    </main>
  )
}
