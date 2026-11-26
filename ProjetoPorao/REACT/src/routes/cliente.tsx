import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Check, Fish, Landmark, Minus, Package, Plus, Ship, ShoppingBag } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Btn, Card, Pill, Sheet, run } from "@/components/app/ui";
import { Servicos, ServicosDestaque } from "@/components/app/Servicos";
import { precoVitrine } from "@/services/config";
import type { StatusEncomenda } from "@/services/mockData";
import { especie, useStore } from "@/services/store";
import { brl, criarEncomenda, kg, kgLivre } from "@/services/api";

export const Route = createFileRoute("/cliente")({
  head: () => ({
    meta: [
      { title: "Peixe Fresco Direto do Barco" },
      { name: "description", content: "Encomende peixe fresco direto do pescador, com retirada no porto ou entrega." },
      { property: "og:title", content: "Peixe Fresco Direto do Barco" },
      { property: "og:description", content: "Filhote, pescada, camarão e mais, chegados hoje no porto." },
    ],
  }),
  component: Cliente,
});

const TABS = [
  { id: "vitrine", label: "Peixes Frescos", icon: Fish },
  { id: "encomendas", label: "Minhas Encomendas", icon: Package },
  { id: "barcos", label: "Barcos", icon: Ship },
  { id: "servicos", label: "Serviços", icon: Landmark },
];
const EU = { nome: "Dona Socorro", whatsapp: "5591994445555" };
const CORTES = ["Inteiro", "Posta", "Filé"];
type Item = { loteId: string; kg: number; corte: string };

function Cliente() {
  const [tab, setTab] = useState("vitrine");
  const [cart, setCart] = useState<Item[]>([]); const [open, setOpen] = useState(false);
  const t: Record<string, string> = { vitrine: "Chegou hoje no porto", encomendas: "Minhas Encomendas", barcos: "Barcos", servicos: "Serviços Públicos" };
  return (
    <AppShell perfil="cliente" title={t[tab]!} subtitle={`Olá, ${EU.nome}`} tabs={TABS} tab={tab} onTab={setTab}
      fab={tab === "vitrine" && cart.length ? <Btn v="cta" big className="rounded-full" onClick={() => setOpen(true)}><ShoppingBag />Encomendar ({cart.length})</Btn> : undefined}>
      {tab === "servicos" && <Servicos />}
      {tab === "vitrine" && <Vitrine onServicos={() => setTab("servicos")} onAdd={(i) => { setCart((c) => [...c, i]); toast.success("Na sacola!"); }} />}
      {tab === "encomendas" && <MinhasEncomendas />}
      {tab === "barcos" && <Barcos />}
      <Carrinho open={open} onClose={() => setOpen(false)} cart={cart} setCart={setCart} onDone={() => { setOpen(false); setTab("encomendas"); }} />
    </AppShell>
  );
}

function Vitrine({ onAdd, onServicos }: { onAdd: (i: Item) => void; onServicos: () => void }) {
  const lotes = useStore((s) => s.lotes.filter((l) => kgLivre(l) > 0)); const barcos = useStore((s) => s.barcos);
  const [cortes, setCortes] = useState<Record<string, string>>({}); const [qtd, setQtd] = useState<Record<string, number>>({});
  return (
    <div className="space-y-4">
      <ServicosDestaque onOpen={onServicos} />
      {lotes.filter((l) => barcos.find((b) => b.id === l.barcoId)?.status !== "mar").map((l) => {
        const e = especie(l.especieId); const b = barcos.find((x) => x.id === l.barcoId)!; const q = qtd[l.id] ?? 1; const c = cortes[l.id] ?? "Inteiro";
        const cliente = precoVitrine(l.precoKg);
        return (
          <Card key={l.id} className="overflow-hidden">
            <div className="relative"><img src={e.foto} alt={e.nome} loading="lazy" width={944} height={704} className="h-44 w-full object-cover" />
              {b.status === "atracado" && <span className="absolute left-3 top-3 rounded-full bg-success px-3 py-1 text-xs font-extrabold text-success-foreground">Chegou Hoje</span>}</div>
            <div className="p-4">
              <div className="flex items-start justify-between"><div><div className="text-xl font-extrabold">{e.nome}</div><div className="text-sm text-muted-foreground">{b.nome} · {b.mestre}</div></div>
                <div className="num text-right text-2xl font-extrabold text-secondary">{brl(cliente)}<div className="text-xs text-muted-foreground">por kg</div></div></div>
              <div className="mt-3 grid grid-cols-3 gap-2">{CORTES.map((x) => <Btn key={x} v={c === x ? "primary" : "ghost"} onClick={() => setCortes({ ...cortes, [l.id]: x })}>{x}</Btn>)}</div>
              <div className="mt-3 flex items-center gap-3">
                <div className="flex items-center rounded-2xl bg-muted">
                  <button aria-label="Menos" className="p-3" onClick={() => setQtd({ ...qtd, [l.id]: Math.max(1, q - 1) })}><Minus /></button>
                  <span className="num w-14 text-center text-xl font-extrabold">{q} kg</span>
                  <button aria-label="Mais" className="p-3" onClick={() => setQtd({ ...qtd, [l.id]: Math.min(kgLivre(l), q + 1) })}><Plus /></button>
                </div>
                <Btn v="cta" big className="flex-1" onClick={() => onAdd({ loteId: l.id, kg: q, corte: c })}>Pôr na sacola</Btn>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function Carrinho({ open, onClose, cart, setCart, onDone }: { open: boolean; onClose: () => void; cart: Item[]; setCart: (c: Item[]) => void; onDone: () => void }) {
  const lotes = useStore((s) => s.lotes); const [ent, setEnt] = useState<"retirada" | "entrega">("retirada");
  const total = cart.reduce((a, i) => a + i.kg * precoVitrine(lotes.find((l) => l.id === i.loteId)?.precoKg ?? 0), 0);
  return (
    <Sheet open={open} onClose={onClose} title="Sua sacola">
      <div className="divide-y">{cart.map((i, n) => { const l = lotes.find((x) => x.id === i.loteId)!; return (
        <div key={n} className="flex items-center justify-between py-2"><span className="font-bold">{especie(l.especieId).nome} · {i.corte}</span>
          <span className="flex items-center gap-2"><span className="num font-extrabold">{kg(i.kg)}</span><button className="text-xs font-bold text-destructive" onClick={() => setCart(cart.filter((_, k) => k !== n))}>tirar</button></span></div>); })}</div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Btn v={ent === "retirada" ? "primary" : "ghost"} big onClick={() => setEnt("retirada")}>Retiro no porto</Btn>
        <Btn v={ent === "entrega" ? "primary" : "ghost"} big onClick={() => setEnt("entrega")}>Quero entrega</Btn>
      </div>
      <div className="num mt-4 text-right text-3xl font-extrabold">{brl(total)}</div>
      <Btn v="cta" big className="mt-3 w-full" disabled={!cart.length} onClick={async () => {
        const ok = await run(async () => { for (const i of cart) await criarEncomenda({ loteId: i.loteId, comprador: EU.nome, tipo: "cliente", whatsapp: EU.whatsapp, kg: i.kg, corte: i.corte, entrega: ent }); }, "Encomenda enviada pro pescador!");
        if (ok) { setCart([]); onDone(); }
      }}><Check />Encomendar</Btn>
    </Sheet>
  );
}

const PASSOS: { s: StatusEncomenda; t: string }[] = [
  { s: "enviado", t: "Pedido Enviado" }, { s: "aceito", t: "Pescador Confirmou" }, { s: "separado", t: "Separado no Porto" }, { s: "entregue", t: "Pronto p/ Retirada/Entrega" },
];

function MinhasEncomendas() {
  const encs = useStore((s) => s.encomendas.filter((e) => e.comprador === EU.nome)); const barcos = useStore((s) => s.barcos);
  if (!encs.length) return <p className="py-10 text-center font-semibold text-muted-foreground">Nenhuma encomenda ainda.</p>;
  return (<>{encs.map((e) => { const at = PASSOS.findIndex((p) => p.s === e.status); if (e.status === "cancelado") return <Card key={e.id} className="p-4 opacity-70"><div className="font-extrabold">{especie(e.especieId).nome} · {kg(e.kg)}</div><Pill tone="warning">Cancelada pelo pescador</Pill></Card>; return (
    <Card key={e.id} className="p-4">
      <div className="flex justify-between"><div className="font-extrabold">{especie(e.especieId).nome} · {e.corte} · {kg(e.kg)}</div><Pill tone="info">{e.entrega === "entrega" ? "Entrega" : "Retirada"}</Pill></div>
      <div className="text-sm text-muted-foreground">{barcos.find((b) => b.id === e.barcoId)?.nome}</div>
      <ol className="mt-4 space-y-3">{PASSOS.map((p, i) => (
        <li key={p.s} className="flex items-center gap-3">
          <span className={`flex h-8 w-8 items-center justify-center rounded-full ${i <= at ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground"}`}>{i <= at ? <Check className="h-4 w-4" /> : i + 1}</span>
          <span className={`font-bold ${i <= at ? "text-foreground" : "text-muted-foreground"}`}>{p.t}</span>
        </li>))}</ol>
    </Card>); })}</>);
}

function Barcos() {
  const barcos = useStore((s) => s.barcos); const lotes = useStore((s) => s.lotes);
  return (<>{barcos.map((b) => (
    <Card key={b.id} className="p-4">
      <div className="flex justify-between"><div className="text-lg font-extrabold">{b.nome}</div><Pill tone={b.status === "atracado" ? "success" : b.status === "chegando" ? "warning" : "info"}>{b.status === "atracado" ? "No porto" : b.status === "chegando" ? "Chegando" : "No mar"}</Pill></div>
      <div className="text-sm text-muted-foreground">{b.mestre} · {b.porto}</div>
      <div className="mt-2 text-sm font-bold text-secondary">{b.chegada}</div>
      <div className="mt-2 flex flex-wrap gap-1">{lotes.filter((l) => l.barcoId === b.id).map((l) => <Pill key={l.id}>{especie(l.especieId).nome}</Pill>)}</div>
    </Card>))}</>);
}
