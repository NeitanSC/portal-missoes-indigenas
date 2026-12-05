export default function DashboardLoading() {
  return (
    <div className="animate-pulse space-y-4" aria-busy="true" aria-label="Carregando">
      <div className="h-8 w-48 rounded-lg bg-stone-200" />
      <div className="h-4 w-72 rounded bg-stone-200" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="h-32 rounded-xl bg-stone-200" />
        <div className="h-32 rounded-xl bg-stone-200" />
      </div>
    </div>
  );
}
