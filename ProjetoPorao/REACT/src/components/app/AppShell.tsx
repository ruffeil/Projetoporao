import { Link, useNavigate } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { Anchor, Eye, EyeOff, LogOut, ShoppingBasket, Snowflake, Store, WifiOff } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { DEMO_USERS, carregarSessao, setSessao, useSessao, type Perfil } from "@/services/session";
import { useOnline } from "@/services/net";

export type Tab = { id: string; label: string; icon: LucideIcon };
const PERFIS: { to: "/pescador" | "/atravessador" | "/cliente"; id: Perfil; label: string; icon: LucideIcon }[] = [
  { to: "/pescador", id: "pescador", label: "Pescador", icon: Anchor },
  { to: "/atravessador", id: "atravessador", label: "Atravessador", icon: Store },
  { to: "/cliente", id: "cliente", label: "Cliente", icon: ShoppingBasket },
];

export function DemoBanner() {
  const [show, setShow] = useState(true);
  useEffect(() => { setShow(localStorage.getItem("cg_demo_oculto") !== "1"); }, []);
  const toggle = () => { localStorage.setItem("cg_demo_oculto", show ? "1" : "0"); setShow(!show); };
  if (!show) return <button onClick={toggle} aria-label="Mostrar modo demonstração" className="absolute right-2 top-2 z-40 rounded-full bg-card/70 p-1.5 text-muted-foreground"><Eye className="h-4 w-4" /></button>;
  return (
    <div className="flex items-center gap-2 bg-info-soft px-3 py-1.5 text-xs font-bold text-primary">
      <span className="shrink-0">Demo:</span>
      <div className="flex flex-1 gap-1">
        {PERFIS.map((p) => (
          <Link key={p.to} to={p.to} onClick={() => setSessao(DEMO_USERS[p.id])} className="flex items-center gap-1 rounded-full px-2 py-0.5" activeProps={{ className: "bg-primary text-primary-foreground" }}>
            <p.icon className="h-3 w-3" />{p.label}
          </Link>
        ))}
      </div>
      <button onClick={toggle} aria-label="Ocultar modo demonstração"><EyeOff className="h-4 w-4" /></button>
    </div>
  );
}

export function OfflineBanner() {
  const on = useOnline();
  if (on) return null;
  return <div className="flex items-center gap-2 bg-accent px-4 py-2 text-sm font-bold text-accent-foreground"><WifiOff className="h-4 w-4" />Sem internet. Mostrando o que foi salvo. Vender e anotar fica bloqueado até voltar.</div>;
}

export function AppShell({ perfil, title, subtitle, tabs, tab, onTab, children, fab }: {
  perfil: Perfil; title: string; subtitle?: string; tabs: Tab[]; tab: string; onTab: (t: string) => void; children: ReactNode; fab?: ReactNode;
}) {
  const sessao = useSessao(); const nav = useNavigate();
  useEffect(() => { carregarSessao(); }, []);
  // Demo: quem chega direto pelo link entra com o usuário de exemplo do perfil.
  useEffect(() => { const t = setTimeout(() => { if (!localStorage.getItem("cg_sessao")) setSessao(DEMO_USERS[perfil]); }, 0); return () => clearTimeout(t); }, [perfil]);
  return (
    <div className="min-h-screen bg-muted">
      <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col bg-background lg:max-w-6xl lg:flex-row">
        {/* Desktop: navegação lateral */}
        <aside className="hidden w-60 shrink-0 flex-col bg-primary p-4 text-primary-foreground lg:flex">
          <div className="flex items-center gap-2 px-2 py-3 text-xl font-extrabold"><Snowflake className="h-6 w-6" />Caixa de Gelo</div>
          <nav className="mt-4 space-y-1">
            {tabs.map((t) => (
              <button key={t.id} onClick={() => onTab(t.id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left font-bold ${t.id === tab ? "bg-accent" : "opacity-75 hover:bg-primary-foreground/10"}`}>
                <t.icon className="h-5 w-5" />{t.label}
              </button>
            ))}
          </nav>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <DemoBanner />
          <OfflineBanner />
          <header className="bg-sea px-4 pb-5 pt-4 text-primary-foreground lg:px-8">
            <div className="flex items-center justify-between text-xs font-bold opacity-90">
              <span className="flex items-center gap-1 lg:invisible"><Snowflake className="h-4 w-4" />Caixa de Gelo</span>
              {sessao && <button onClick={() => { setSessao(null); nav({ to: "/" }); }} className="flex items-center gap-1 rounded-full bg-primary-foreground/15 px-2.5 py-1"><LogOut className="h-3.5 w-3.5" />{sessao.nome}</button>}
            </div>
            <h1 className="mt-3 text-2xl font-extrabold leading-tight lg:text-3xl">{title}</h1>
            {subtitle && <p className="text-sm opacity-85">{subtitle}</p>}
          </header>
          <main className="flex-1 space-y-4 px-4 pb-32 pt-4 lg:grid lg:grid-cols-2 lg:items-start lg:content-start lg:gap-4 lg:space-y-0 lg:px-8 lg:pb-12 [&>*]:min-w-0">{children}</main>
          {fab && <div className="pointer-events-none sticky bottom-24 z-20 flex justify-end px-4 lg:bottom-6 lg:px-8 [&>*]:pointer-events-auto">{fab}</div>}
          <nav className="sticky bottom-0 z-30 grid border-t bg-primary pb-[env(safe-area-inset-bottom)] lg:hidden" style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}>
            {tabs.map((t) => {
              const on = t.id === tab;
              return (
                <button key={t.id} onClick={() => onTab(t.id)} className={`flex flex-col items-center gap-1 py-3 text-[11px] font-bold ${on ? "text-primary-foreground" : "text-primary-foreground/60"}`}>
                  <span className={`rounded-full px-4 py-1 ${on ? "bg-accent" : ""}`}><t.icon className="h-6 w-6" /></span>
                  {t.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
