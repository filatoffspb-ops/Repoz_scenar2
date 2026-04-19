import { Link, useLocation } from "react-router-dom";
import {
  Archive,
  ChevronLeft,
  History,
  LayoutGrid,
  Menu,
  Settings2,
  ShieldAlert,
  WandSparkles,
} from "lucide-react";
import { useState } from "react";

const navItems = [
  { icon: LayoutGrid, label: "Каталог сценариев", path: "/" },
  { icon: WandSparkles, label: "Конструктор сценариев", path: "/constructor" },
  { icon: ShieldAlert, label: "Конституция контента", path: "/standards" },
  { icon: Settings2, label: "Панель управления", path: "/admin" },
  { icon: History, label: "История обновлений", path: "/changelog" },
  { icon: Archive, label: "Архив", path: "/?status=archive" },
];

export default function RepositorySidebar() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="fixed left-4 top-4 z-50 rounded-lg border bg-card p-2 shadow-md lg:hidden"
      >
        <Menu className="h-5 w-5 text-foreground" />
      </button>

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col bg-sidebar text-sidebar-foreground transition-all duration-300 ${
          collapsed ? "-translate-x-full lg:translate-x-0 lg:w-16" : "w-64"
        }`}
      >
        <div className="flex items-center justify-between border-b border-sidebar-border p-4">
          {!collapsed && (
            <div className="animate-fade-in">
              <h1 className="text-sm font-bold tracking-tight text-sidebar-primary-foreground">ГОС 2.0</h1>
              <p className="text-[11px] text-sidebar-foreground/60">Репозиторий сценариев</p>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden rounded-md p-1 transition-colors hover:bg-sidebar-accent lg:flex"
          >
            <ChevronLeft className={`h-4 w-4 transition-transform ${collapsed ? "rotate-180" : ""}`} />
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-2">
          {navItems.map((item) => {
            const isActive =
              location.pathname + location.search === item.path ||
              (item.path === "/" && location.pathname === "/" && !location.search);

            return (
              <Link
                key={item.path}
                to={item.path}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all duration-200 active:scale-[0.97] ${
                  isActive
                    ? "bg-sidebar-accent font-medium text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                }`}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {!collapsed && (
          <div className="border-t border-sidebar-border p-4">
            <p className="text-[10px] text-sidebar-foreground/40">Версия каталога: апрель 2026</p>
          </div>
        )}
      </aside>
    </>
  );
}
