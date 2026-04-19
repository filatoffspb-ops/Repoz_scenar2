import RepositorySidebar from "@/components/repository/Sidebar";
import {
  acceptanceCriteria,
  mvpFieldGroups,
  mvpLogicRules,
  mvpTestCases,
  resultScreenSections,
} from "@/data/mvpSpec";

export default function MvpSpecPage() {
  return (
    <div className="flex min-h-screen bg-background">
      <RepositorySidebar />
      <main className="flex-1 lg:ml-64 min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          <section className="animate-reveal-up">
            <h1 className="text-2xl font-bold tracking-tight text-foreground mb-2">
              Техническое задание MVP
            </h1>
            <p className="text-sm text-muted-foreground max-w-3xl">
              Структура MVP «Репозиторий ГОС 2.0»: поля конструктора, правила сборки сценария,
              ценностный фильтр, экран результата и тест-кейсы.
            </p>
          </section>

          <section className="grid gap-4 lg:grid-cols-2 animate-reveal-up delay-100">
            {mvpFieldGroups.map((group) => (
              <div key={group.title} className="rounded-xl border bg-card p-5 shadow-sm">
                <h2 className="text-base font-semibold text-foreground mb-3">{group.title}</h2>
                <div className="space-y-2">
                  {group.items.map((item) => (
                    <div key={item} className="rounded-lg bg-secondary/50 px-3 py-2 text-sm text-secondary-foreground">
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>

          <section className="animate-reveal-up delay-200">
            <h2 className="text-lg font-semibold text-foreground mb-4">Логика генерации и фильтр</h2>
            <div className="grid gap-4">
              {mvpLogicRules.map((rule) => (
                <div key={rule.title} className="rounded-xl border bg-card p-5">
                  <h3 className="text-sm font-semibold text-foreground mb-2">{rule.title}</h3>
                  <p className="text-sm text-muted-foreground">{rule.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-4 lg:grid-cols-2 animate-reveal-up delay-300">
            <div className="rounded-xl border bg-card p-5">
              <h2 className="text-lg font-semibold text-foreground mb-4">Экран результата</h2>
              <div className="space-y-2">
                {resultScreenSections.map((item, index) => (
                  <div key={item} className="flex items-start gap-3 rounded-lg border px-4 py-3">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                      {index + 1}
                    </div>
                    <p className="text-sm text-foreground">{item}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border bg-card p-5">
              <h2 className="text-lg font-semibold text-foreground mb-4">Acceptance Criteria</h2>
              <div className="space-y-3">
                {acceptanceCriteria.map((item) => (
                  <div key={item.id} className="rounded-lg bg-secondary/50 px-4 py-3">
                    <div className="text-xs font-semibold uppercase tracking-wide text-primary mb-1">{item.id}</div>
                    <p className="text-sm text-foreground">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="animate-reveal-up delay-400">
            <h2 className="text-lg font-semibold text-foreground mb-4">Тест-кейсы MVP</h2>
            <div className="grid gap-4 xl:grid-cols-2">
              {mvpTestCases.map((testCase) => (
                <div key={testCase.id} className="rounded-xl border bg-card p-5 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="font-mono text-xs font-semibold text-primary">{testCase.id}</span>
                    <h3 className="text-sm font-semibold text-foreground">{testCase.title}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{testCase.setup}</p>
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
                    <div className="text-xs font-semibold uppercase tracking-wide text-emerald-700 mb-1">
                      Ожидаемый результат
                    </div>
                    <p className="text-sm text-emerald-950">{testCase.result}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
