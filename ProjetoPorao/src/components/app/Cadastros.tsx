import { useState } from "react";
import { Check, Fish, ImageIcon, Plus, Ship, Trash2, Users } from "lucide-react";
import { Btn, Card, Pill, Sheet, run } from "./ui";
import { useStore } from "@/services/store";
import { criarBarco, criarEspecie, criarPessoa, excluirBarco, excluirEspecie, excluirPessoa } from "@/services/api";
import type { TipoPessoa } from "@/services/mockData";

type Sec = "peixes" | "pessoas" | "barcos";
const SECS: { id: Sec; label: string; icon: typeof Fish }[] = [
  { id: "peixes", label: "Peixes", icon: Fish },
  { id: "pessoas", label: "Pessoas", icon: Users },
  { id: "barcos", label: "Barcos", icon: Ship },
];

const lerFoto = (f: File | undefined, set: (v: string) => void) => {
  if (!f) return;
  const r = new FileReader();
  r.onload = () => set(String(r.result));
  r.readAsDataURL(f);
};

/** Área de cadastros: peixes que entram no gelo, pessoas da casa e barcos. */
export function Cadastros() {
  const [sec, setSec] = useState<Sec>("peixes");
  return (
    <>
      <p className="text-sm font-semibold text-muted-foreground">O que você cadastrar aqui aparece na hora em todo o app: na hora de botar no gelo, no radar e na lista de encomendas.</p>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {SECS.map((s) => <Btn key={s.id} v={sec === s.id ? "primary" : "ghost"} className="shrink-0" onClick={() => setSec(s.id)}><s.icon className="h-4 w-4" />{s.label}</Btn>)}
      </div>
      {sec === "peixes" && <Peixes />}
      {sec === "pessoas" && <Pessoas />}
      {sec === "barcos" && <Barcos />}
    </>
  );
}

function Peixes() {
  const especies = useStore((s) => s.especies);
  const lotes = useStore((s) => s.lotes);
  const encs = useStore((s) => s.encomendas);
  const [open, setOpen] = useState(false);
  const [nome, setNome] = useState(""); const [foto, setFoto] = useState("");
  const emUso = (id: string) => lotes.some((l) => l.especieId === id) || encs.some((e) => e.especieId === id && e.status !== "cancelado");
  const fechar = () => { setOpen(false); setNome(""); setFoto(""); };
  return (
    <>
      <Btn v="cta" big className="w-full" onClick={() => setOpen(true)}><Plus />Cadastrar Peixe</Btn>
      {especies.map((e) => (
        <Card key={e.id} className="flex items-center gap-3 p-3">
          <img src={e.foto} alt={e.nome} loading="lazy" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-base font-extrabold">{e.nome}</div>
            <div className="text-xs text-muted-foreground">{emUso(e.id) ? "em uso na caixa de gelo" : "livre pra entrar no gelo"}{e.por ? ` · por ${e.por}` : ""}</div>
          </div>
          {emUso(e.id)
            ? <Pill tone="info">em uso</Pill>
            : <button aria-label={`Tirar ${e.nome} da lista`} onClick={() => run(() => excluirEspecie(e.id), "Tirado da lista")} className="rounded-full bg-muted p-2.5 text-accent"><Trash2 className="h-5 w-5" /></button>}
        </Card>
      ))}
      <Sheet open={open} onClose={fechar} title="Cadastrar Peixe">
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome do peixe (ex: Tambaqui)" className="h-14 w-full rounded-2xl border-2 border-input px-4 text-lg font-semibold outline-none focus:border-primary" />
        <label className="mt-3 flex min-h-28 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-input bg-muted p-3 text-sm font-bold text-muted-foreground">
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => lerFoto(e.target.files?.[0], setFoto)} />
          {foto ? <img src={foto} alt="Foto escolhida" className="h-24 w-24 rounded-xl object-cover" /> : <><ImageIcon className="h-6 w-6" />Mandar foto do peixe (opcional)</>}
        </label>
        <Btn v="cta" big className="mt-4 w-full" disabled={!nome.trim()} onClick={async () => { if (await run(() => criarEspecie(nome, foto), "Peixe cadastrado!")) fechar(); }}><Check />Cadastrar</Btn>
      </Sheet>
    </>
  );
}

const TIPOS: { id: TipoPessoa; label: string }[] = [
  { id: "atravessador", label: "Atravessador" },
  { id: "cliente", label: "Cliente Final" },
  { id: "fornecedor", label: "Fornecedor" },
  { id: "tripulante", label: "Tripulante" },
];
const TITULO = Object.fromEntries(TIPOS.map((t) => [t.id, t.label])) as Record<TipoPessoa, string>;

function Pessoas() {
  const pessoas = useStore((s) => s.pessoas);
  const [open, setOpen] = useState(false);
  const [nome, setNome] = useState(""); const [tipo, setTipo] = useState<TipoPessoa>("cliente"); const [tel, setTel] = useState("");
  const fechar = () => { setOpen(false); setNome(""); setTel(""); setTipo("cliente"); };
  return (
    <>
      <Btn v="cta" big className="w-full" onClick={() => setOpen(true)}><Plus />Cadastrar Pessoa</Btn>
      {pessoas.map((p) => (
        <Card key={p.id} className="flex items-center gap-3 p-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-info-soft text-lg font-extrabold text-primary">{p.nome.slice(0, 1)}</span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-base font-extrabold">{p.nome}</div>
            <div className="num text-xs text-muted-foreground">{p.whatsapp}{p.por ? ` · por ${p.por}` : ""}</div>
          </div>
          <Pill tone={p.tipo === "atravessador" ? "info" : p.tipo === "cliente" ? "success" : "muted"}>{TITULO[p.tipo]}</Pill>
          <button aria-label={`Tirar ${p.nome} da lista`} onClick={() => run(() => excluirPessoa(p.id), "Tirado da lista")} className="rounded-full bg-muted p-2.5 text-accent"><Trash2 className="h-5 w-5" /></button>
        </Card>
      ))}
      <Sheet open={open} onClose={fechar} title="Cadastrar Pessoa">
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome (ex: Peixaria do Zé)" className="h-14 w-full rounded-2xl border-2 border-input px-4 text-lg font-semibold outline-none focus:border-primary" />
        <div className="mt-3 grid grid-cols-2 gap-2">{TIPOS.map((t) => <Btn key={t.id} v={tipo === t.id ? "primary" : "ghost"} onClick={() => setTipo(t.id)}>{t.label}</Btn>)}</div>
        <input value={tel} onChange={(e) => setTel(e.target.value)} inputMode="tel" placeholder="WhatsApp com DDD (ex: 91 98888-7777)" className="num mt-3 h-14 w-full rounded-2xl border-2 border-input px-4 text-lg font-semibold outline-none focus:border-primary" />
        <Btn v="cta" big className="mt-4 w-full" disabled={!nome.trim() || tel.replace(/\D/g, "").length < 10} onClick={async () => { if (await run(() => criarPessoa(nome, tipo, tel), "Pessoa cadastrada!")) fechar(); }}><Check />Cadastrar</Btn>
      </Sheet>
    </>
  );
}

function Barcos() {
  const barcos = useStore((s) => s.barcos);
  const [open, setOpen] = useState(false);
  const [nome, setNome] = useState(""); const [mestre, setMestre] = useState(""); const [porto, setPorto] = useState(""); const [tel, setTel] = useState("");
  const fechar = () => { setOpen(false); setNome(""); setMestre(""); setPorto(""); setTel(""); };
  return (
    <>
      <Btn v="cta" big className="w-full" onClick={() => setOpen(true)}><Plus />Cadastrar Barco</Btn>
      {barcos.map((b) => (
        <Card key={b.id} className="flex items-center gap-3 p-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-info-soft text-primary"><Ship className="h-6 w-6" /></span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-base font-extrabold">{b.nome}</div>
            <div className="text-xs text-muted-foreground">{b.mestre} · {b.porto}{b.por ? ` · por ${b.por}` : ""}</div>
          </div>
          <button aria-label={`Tirar ${b.nome} da lista`} onClick={() => run(() => excluirBarco(b.id), "Tirado da lista")} className="rounded-full bg-muted p-2.5 text-accent"><Trash2 className="h-5 w-5" /></button>
        </Card>
      ))}
      <Sheet open={open} onClose={fechar} title="Cadastrar Barco">
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome do barco (ex: B/M Nova Esperança)" className="h-14 w-full rounded-2xl border-2 border-input px-4 text-lg font-semibold outline-none focus:border-primary" />
        <input value={mestre} onChange={(e) => setMestre(e.target.value)} placeholder="Mestre (ex: Mestre João)" className="mt-3 h-14 w-full rounded-2xl border-2 border-input px-4 text-lg font-semibold outline-none focus:border-primary" />
        <input value={porto} onChange={(e) => setPorto(e.target.value)} placeholder="Porto de onde sai (ex: Cametá)" className="mt-3 h-14 w-full rounded-2xl border-2 border-input px-4 text-lg font-semibold outline-none focus:border-primary" />
        <input value={tel} onChange={(e) => setTel(e.target.value)} inputMode="tel" placeholder="WhatsApp do barco (opcional)" className="num mt-3 h-14 w-full rounded-2xl border-2 border-input px-4 text-lg font-semibold outline-none focus:border-primary" />
        <Btn v="cta" big className="mt-4 w-full" disabled={!nome.trim() || !mestre.trim()} onClick={async () => { if (await run(() => criarBarco(nome, mestre, porto, tel), "Barco cadastrado!")) fechar(); }}><Check />Cadastrar</Btn>
      </Sheet>
    </>
  );
}
