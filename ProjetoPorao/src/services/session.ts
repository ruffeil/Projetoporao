import { useSyncExternalStore } from "react";

export type Perfil = "pescador" | "atravessador" | "cliente";
export type Sessao = { nome: string; telefone: string; perfil: Perfil };
export const DEMO_USERS: Record<Perfil, Sessao> = {
  pescador: { nome: "Mestre Raimundo", telefone: "(91) 98888-7777", perfil: "pescador" },
  atravessador: { nome: "Peixaria Bom Jesus", telefone: "(91) 99111-2222", perfil: "atravessador" },
  cliente: { nome: "Dona Socorro", telefone: "(91) 99444-5555", perfil: "cliente" },
};
const KEY = "cg_sessao";
let sessao: Sessao | null = null;
const ls = new Set<() => void>();
export function getSessao(): Sessao | null { return sessao; }
export function setSessao(s: Sessao | null) {
  sessao = s;
  if (typeof window !== "undefined") { if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY); }
  ls.forEach((l) => l());
}
export function carregarSessao() {
  try { const raw = localStorage.getItem(KEY); if (raw) { sessao = JSON.parse(raw) as Sessao; ls.forEach((l) => l()); } } catch { /* ignore */ }
}
export const useSessao = () => useSyncExternalStore((l) => { ls.add(l); return () => ls.delete(l); }, () => sessao, () => null);
/** Nome de quem está fazendo a ação (fica registrado no lançamento). */
export const responsavel = (fallback: string) => sessao?.nome ?? fallback;
