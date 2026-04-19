import RepositorySidebar from "@/components/repository/Sidebar";
import { FORMATS, DISTRICTS, AUDIENCES, DURATIONS } from "@/data/types";

const taxonomies = [
  { title: "Форматы", items: [...FORMATS] },
  { title: "Районы", items: [...DISTRICTS] },
  { title: "Аудитория", items: [...AUDIENCES] },
  { title: "Длительность", items: [...DURATIONS] },
];

export default function TaxonomiesPage() {
  return (
    <div className="flex min-h-screen bg-background">
      <RepositorySidebar />
      <main className="flex-1 lg:ml-64 min-h-screen">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-2xl font-bold tracking-tight text-foreground mb-2 animate-reveal-up">
            Таксономии и стандарты
          </h1>
          <p className="text-sm text-muted-foreground mb-8 animate-reveal-up delay-100">
            Справочник всех классификаторов репозитория сценариев ГОС 2.0
          </p>

          <div className="grid gap-6 sm:grid-cols-2">
            {taxonomies.map((tax, i) => (
              <div
                key={tax.title}
                className="rounded-xl border bg-card p-6 shadow-sm animate-reveal-up"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">{tax.title}</h2>
                <div className="space-y-1.5">
                  {tax.items.map((item, j) => (
                    <div key={item} className="flex items-center gap-2 text-sm text-foreground">
                      <span className="w-5 h-5 rounded bg-primary/10 text-primary text-[10px] font-bold flex items-center justify-center shrink-0">
                        {j + 1}
                      </span>
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
