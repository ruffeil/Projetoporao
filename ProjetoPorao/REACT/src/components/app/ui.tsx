import { X } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type V = "cta" | "primary" | "secondary" | "success" | "outline" | "ghost";
const VS: Record<V, string> = {
  cta: "bg-accent text-accent-foreground shadow-cta",
  primary: "bg-primary text-primary-foreground",
  secondary: "bg-secondary text-secondary-foreground",
  success: "bg-success text-success-foreground",
  outline: "border-2 border-input bg-card text-foreground",
  ghost: "bg-muted text-foreground",
};
export function Btn({ v = "primary", big, className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { v?: V; big?: boolean }) {
  return <button {...p} className={`inline-flex items-center justify-center gap-2 rounded-2xl font-bold transition active:scale-[0.97] disabled:opacity-40 ${big ? "min-h-14 px-5 text-lg" : "min-h-11 px-4 text-sm"} ${VS[v]} ${className}`} />;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border bg-card shadow-card ${className}`}>{children}</div>;
}

type Tone = "success" | "warning" | "info" | "muted";
const TS: Record<Tone, string> = { success: "bg-success-soft text-success", warning: "bg-warning-soft text-accent", info: "bg-info-soft text-secondary", muted: "bg-muted text-muted-foreground" };
export function Pill({ tone = "muted", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${TS[tone]}`}>{children}</span>;
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-primary/50" onClick={onClose}>
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-card p-5 pb-8" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-extrabold">{title}</h2>
          <button onClick={onClose} aria-label="Fechar" className="rounded-full bg-muted p-2"><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function NumField({ label, value, onChange, suffix }: { label: string; value: string; onChange: (v: string) => void; suffix: string }) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-muted-foreground">{label}</span>
      <div className="mt-1 flex items-center rounded-2xl border-2 border-input bg-card px-4 focus-within:border-secondary">
        <input inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value.replace(",", "."))} className="num h-14 w-full bg-transparent text-2xl font-extrabold outline-none" placeholder="0" />
        <span className="font-bold text-muted-foreground">{suffix}</span>
      </div>
    </label>
  );
}

export function Stat({ label, value, tone }: { label: string; value: string; tone?: "success" | "warning" }) {
  const c = tone === "success" ? "text-success" : tone === "warning" ? "text-accent" : "text-foreground";
  return (
    <div className="rounded-2xl border bg-card p-3 shadow-card">
      <div className="text-xs font-bold text-muted-foreground">{label}</div>
      <div className={`num mt-1 text-lg font-extrabold ${c}`}>{value}</div>
    </div>
  );
}

export const waLink = (num: string, msg: string) => `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;

/** Roda uma ação da API mostrando aviso de sucesso ou o erro em linguagem simples. Retorna true se deu certo. */
export async function run(fn: () => Promise<unknown>, ok?: string): Promise<boolean> {
  const { toast } = await import("sonner");
  try { await fn(); if (ok) toast.success(ok); return true; }
  catch (e) {
    const err = e as Error & { status?: number };
    if (err.status === 409) toast.warning(err.message, { duration: 6000 });
    else toast.error(err.message);
    return false;
  }
}
