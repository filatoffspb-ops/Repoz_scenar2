import RepositorySidebar from "@/components/repository/Sidebar";
import ChangelogDisplay from "@/components/repository/ChangelogDisplay";
import { useRepositoryScenarios } from "@/hooks/useRepositoryScenarios";

export default function ChangelogPage() {
  const scenarios = useRepositoryScenarios();

  // Collect all changelog entries across all scenarios
  const allEntries = scenarios
    .flatMap((s) =>
      s.changelog.map((entry) => ({
        ...entry,
        scenarioId: s.scenario_id,
        scenarioTitle: s.title,
      }))
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="flex min-h-screen bg-background">
      <RepositorySidebar />
      <main className="flex-1 lg:ml-64 min-h-screen">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-2xl font-bold tracking-tight text-foreground mb-2 animate-reveal-up">
            История обновлений
          </h1>
          <p className="text-sm text-muted-foreground mb-8 animate-reveal-up delay-100">
            Все изменения сценариев в хронологическом порядке
          </p>

          <div className="relative">
            <div className="absolute left-3 top-2 bottom-2 w-px bg-border" />
            <div className="space-y-4">
              {allEntries.map((entry, i) => (
                <div
                  key={`${entry.scenarioId}-${entry.version}`}
                  className="relative pl-8 animate-reveal-up"
                  style={{ animationDelay: `${Math.min(i * 50, 400)}ms` }}
                >
                  <div className="absolute left-1.5 top-1.5 h-3 w-3 rounded-full border-2 border-primary bg-card" />
                  <div className="rounded-lg border bg-card p-4">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-muted-foreground">{entry.scenarioId}</span>
                        <span className="text-sm font-medium text-foreground">{entry.scenarioTitle}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{entry.date}</span>
                    </div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs font-semibold text-primary">v{entry.version}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{entry.changes}</p>
                    <p className="text-xs text-muted-foreground mt-1">Автор: {entry.author}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
