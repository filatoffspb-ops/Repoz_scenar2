import { ChangelogEntry } from "@/data/types";
import { GitBranch, AlertTriangle } from "lucide-react";

export default function ChangelogDisplay({ entries }: { entries: ChangelogEntry[] }) {
  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute left-3 top-2 bottom-2 w-px bg-border" />

      <div className="space-y-4">
        {[...entries].reverse().map((entry, i) => (
          <div key={entry.version} className="relative pl-8 animate-reveal-up" style={{ animationDelay: `${i * 60}ms` }}>
            {/* Dot */}
            <div className="absolute left-1.5 top-1.5 h-3 w-3 rounded-full border-2 border-primary bg-card" />

            <div className="rounded-lg border bg-card p-4">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <GitBranch className="h-3.5 w-3.5 text-primary" />
                  <span className="font-mono text-sm font-semibold text-foreground">v{entry.version}</span>
                </div>
                <span className="text-xs text-muted-foreground">{entry.date}</span>
              </div>
              <p className="text-sm text-foreground mb-1">{entry.changes}</p>
              <p className="text-xs text-muted-foreground mb-2">Причина: {entry.reason}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Автор: {entry.author}</span>
                {entry.needs_review && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700">
                    <AlertTriangle className="h-2.5 w-2.5" />
                    Нужен просмотр
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
