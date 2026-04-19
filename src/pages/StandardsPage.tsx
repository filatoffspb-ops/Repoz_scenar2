import RepositorySidebar from "@/components/repository/Sidebar";
import { constitutionChecklist, constitutionRedFlags, constitutionWarningMessage } from "@/data/constitution";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function StandardsPage() {
  return (
    <div className="flex min-h-screen bg-background">
      <RepositorySidebar />
      <main className="flex-1 lg:ml-64 min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          <section className="animate-reveal-up">
            <h1 className="text-2xl font-bold tracking-tight text-foreground mb-2">Конституция контента</h1>
            <p className="text-sm text-muted-foreground max-w-3xl">
              Документ проверки сценариев: чек-лист, красные флаги и системные предупреждения перед публикацией.
            </p>
          </section>

          <section className="animate-reveal-up delay-100">
            <h2 className="text-lg font-semibold text-foreground mb-4">Чек-лист сценария</h2>
            <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">№</TableHead>
                    <TableHead>Пункт</TableHead>
                    <TableHead>ОК</TableHead>
                    <TableHead>СТОП</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {constitutionChecklist.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.id}</TableCell>
                      <TableCell className="font-medium text-foreground">{item.question}</TableCell>
                      <TableCell>{item.okExample}</TableCell>
                      <TableCell>{item.stopExample}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>

          <section className="animate-reveal-up delay-200">
            <h2 className="text-lg font-semibold text-foreground mb-4">Красные флаги</h2>
            <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Флаг</TableHead>
                    <TableHead>Описание</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {constitutionRedFlags.map((item) => (
                    <TableRow key={item.flag}>
                      <TableCell className="font-medium text-foreground">{item.flag}</TableCell>
                      <TableCell>{item.description}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>

          <section className="animate-reveal-up delay-300">
            <h2 className="text-lg font-semibold text-foreground mb-4">Системные предупреждения</h2>
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-5">
              <pre className="whitespace-pre-wrap text-sm leading-6 text-amber-950 font-sans">
                {constitutionWarningMessage}
              </pre>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
