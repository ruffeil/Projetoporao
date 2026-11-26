import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowDownUp, Check, Landmark, Radar, ShoppingCart, Tag } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Btn, Card, NumField, Pill, Sheet, Stat, run } from "@/components/app/ui";
import { Servicos, ServicosDestaque } from "@/components/app/Servicos";
import type { LotePorao } from "@/services/mockData";
import { especie, useStore } from "@/services/store";
import { anunciarRevenda, brl, criarEncomenda, kg, kgLivre, precoRevenda } from "@/services/api";

export const Route = createFileRoute("/atravessador")({
  head: () => ({
    meta: [
      { title: "Radar de Barcos — Visão do Atravessador" },
      { name: "description", content: "Veja a carga dos barcos chegando, reserve lotes e revenda com sua margem." },
      { property: "og:title", content: "Radar de Barcos — Visão do Atravessador" },
      { property: "og:description", content: "Compra em volume direto da caixa de gelo dos barcos e revenda com cálculo automático." },
    ],
  }),
  component: Atravessador,
});

const TABS = [
  { id: "radar", label: "Barcos & Ofertas", icon: Radar },
  { id: "compras", label: "Minhas Compras", icon: ShoppingCart },
  { id: "revenda", label: "Revenda", icon: Tag },
  { id: "servicos", label: "Serviços", icon: Landmark },
];
const EU = { nome: "Peixaria Bom Jesus", whatsapp: "5591991112222" };
const STATUS_TXT = { mar: "Em alto-mar", chegando: "Chegando", atracado: "Atracado" } as const;

function Atravessador() {
  const [tab, setTab] = useState("radar");
  const t: Record<string, string> = { radar: "Radar de Barcos", compras: "Minhas Compras", revenda: "Painel de Revenda", servicos: "Serviços Públicos" };
  return (
    <AppShell perfil="atravessador" title={t[tab]!} subtitle={EU.nome} tabs={TABS} tab={tab} onTab={setTab}>
      {tab === "radar" && <RadarView onServicos={() => setTab("servicos")} />}
      {tab === "compras" && <Compras />}
      {tab === "revenda" && <RevendaView />}
      {tab === "servicos" && <Servicos />}
    </AppShell>
  );
}

function RadarView({ onServicos }: { onServicos: () => void }) {
  const barcos = useStore((s) => s.barcos); const lotes = useStore((s) => s.lotes); const especies = useStore((s) => s.especies);
  const [esp, setEsp] = useState<string | null>(null); const [barato, setBarato] = useState(false);
  const [res, setRes] = useState<LotePorao | null>(null); const [q, setQ] = useState("");
  const lista = useMemo(() => {
    let ls = lotes.filter((l) => (!esp || l.especieId === esp) && kgLivre(l) > 0);
    if (barato) ls = [...ls].sort((a, b) => a.precoKg - b.precoKg);
    return ls;
  }, [lotes, esp, barato]);
  return (
    <>
      <ServicosDestaque onOpen={onServicos} />
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        <Btn v={!esp ? "primary" : "ghost"} onClick={() => setEsp(null)}>Todos</Btn>
        {especies.map((e) => <Btn key={e.id} v={esp === e.id ? "primary" : "ghost"} className="shrink-0" onClick={() => setEsp(e.id)}>{e.nome}</Btn>)}
      </div>
      <Btn v={barato ? "secondary" : "outline"} className="w-full" onClick={() => setBarato(!barato)}><ArrowDownUp className="h-4 w-4" />{barato ? "Ordenado: menor preço/kg" : "Ordenar por menor preço/kg"}</Btn>
      {!barato ? barcos.map((b) => {
        const ls = lista.filter((l) => l.barcoId === b.id); if (!ls.length) return null;
        return (
          <Card key={b.id} className="p-4">
            <div className="flex items-start justify-between"><div><div className="text-lg font-extrabold">{b.nome}</div><div className="text-sm text-muted-foreground">{b.mestre} · {b.porto}</div></div>
              <Pill tone={b.status === "atracado" ? "success" : b.status === "chegando" ? "warning" : "info"}>{STATUS_TXT[b.status]}</Pill></div>
            <div className="mt-1 text-sm font-bold text-secondary">{b.chegada} · {kg(ls.reduce((a, l) => a + kgLivre(l), 0))} livres</div>
            <div className="mt-3 space-y-2">{ls.map((l) => <LoteRow key={l.id} l={l} onRes={() => { setRes(l); setQ(""); }} />)}</div>
          </Card>
        );
      }) : <Card className="space-y-2 p-3">{lista.map((l) => <LoteRow key={l.id} l={l} barco={barcos.find((b) => b.id === l.barcoId)!.nome} onRes={() => { setRes(l); setQ(""); }} />)}</Card>}
      <Sheet open={!!res} onClose={() => setRes(null)} title="Reservar Lote">
        {res && <>
          <p className="mb-3 font-semibold">{especie(res.especieId).nome} · {brl(res.precoKg)}/kg · <span className="text-success">{kg(kgLivre(res))} livres</span></p>
          <NumField label="Quantos kg?" value={q} onChange={setQ} suffix="kg" />
          <div className="num mt-3 text-right text-2xl font-extrabold">{brl((Number(q) || 0) * res.precoKg)}</div>
          <Btn v="cta" big className="mt-3 w-full" disabled={!(Number(q) > 0)} onClick={async () => {
            if (await run(() => criarEncomenda({ loteId: res.id, comprador: EU.nome, tipo: "atravessador", whatsapp: EU.whatsapp, kg: Number(q) }), "Lote reservado! O mestre vai confirmar.")) setRes(null);
            else setRes(lotes.find((l) => l.id === res.id) ?? null);
          }}><Check />Reservar</Btn>
        </>}
      </Sheet>
    </>
  );
}

function LoteRow({ l, barco, onRes }: { l: LotePorao; barco?: string; onRes: () => void }) {
  const e = especie(l.especieId);
  return (
    <div className="flex items-center gap-3 rounded-xl bg-muted p-2">
      <img src={e.foto} alt={e.nome} loading="lazy" className="h-14 w-14 rounded-lg object-cover" />
      <div className="flex-1"><div className="font-bold leading-tight">{e.nome}</div>{barco && <div className="text-xs text-muted-foreground">{barco}</div>}<div className="num text-sm font-bold"><span className="text-secondary">{brl(l.precoKg)}/kg</span> · {kg(kgLivre(l))}</div></div>
      <Btn v="cta" onClick={onRes}>Reservar</Btn>
    </div>
  );
}

const ST = { enviado: ["Aguardando mestre", "warning"], aceito: ["Confirmado", "info"], separado: ["Pronto p/ retirar", "success"], entregue: ["Retirado", "muted"], cancelado: ["Cancelado", "warning"] } as const;

function Compras() {
  const encs = useStore((s) => s.encomendas.filter((e) => e.comprador === EU.nome)); const barcos = useStore((s) => s.barcos);
  const total = encs.reduce((a, e) => a + e.kg * e.precoKg, 0);
  return (
    <>
      <div className="grid grid-cols-2 gap-3"><Stat label="Cargas" value={kg(encs.reduce((a, e) => a + e.kg, 0))} /><Stat label="Valor total" value={brl(total)} tone="warning" /></div>
      {encs.map((e) => { const [t, tone] = ST[e.status]; const b = barcos.find((x) => x.id === e.barcoId)!; return (
        <Card key={e.id} className="flex items-center gap-3 p-3">
          <img src={especie(e.especieId).foto} alt="" loading="lazy" className="h-16 w-16 rounded-xl object-cover" />
          <div className="flex-1"><div className="font-extrabold">{especie(e.especieId).nome} · {kg(e.kg)}</div><div className="text-sm text-muted-foreground">{b.nome} · {b.porto}</div><div className="mt-1"><Pill tone={tone}>{t}</Pill></div></div>
          <div className="num font-extrabold">{brl(e.kg * e.precoKg)}</div>
        </Card>); })}
    </>
  );
}

function RevendaView() {
  const encs = useStore((s) => s.encomendas.filter((e) => e.comprador === EU.nome)); const revs = useStore((s) => s.revendas);
  const pessoas = useStore((s) => s.pessoas.filter((p) => p.tipo === "cliente" || p.tipo === "atravessador"));
  const [sel, setSel] = useState<string | null>(null); const [m, setM] = useState("30"); const [cli, setCli] = useState("");
  const enc = encs.find((e) => e.id === sel);
  return (
    <>
      <p className="text-sm font-semibold text-muted-foreground">Escolha um lote comprado e defina sua margem:</p>
      {encs.map((e) => { const r = revs.find((x) => x.encomendaId === e.id); return (
        <Card key={e.id} className="flex items-center justify-between p-3">
          <div><div className="font-extrabold">{especie(e.especieId).nome} · {kg(e.kg)}</div><div className="num text-sm text-muted-foreground">Custo {brl(e.precoKg)}/kg</div>
            {r && <div className="mt-1"><Pill tone="success">Anunciado p/ {r.cliente} a {brl(precoRevenda(e.precoKg, r.margem))}/kg</Pill></div>}</div>
          {!r && <Btn v="secondary" onClick={() => { setSel(e.id); setCli(""); }}>Revender</Btn>}
        </Card>); })}
      <Sheet open={!!enc} onClose={() => setSel(null)} title="Repassar lote">
        {enc && (() => { const pv = precoRevenda(enc.precoKg, Number(m) || 0); const lucro = (pv - enc.precoKg) * enc.kg; return <>
          <div className="mb-2 flex flex-wrap gap-2">{pessoas.slice(0, 5).map((p) => <Btn key={p.id} v={cli === p.nome ? "primary" : "ghost"} className="h-auto py-2 text-xs" onClick={() => setCli(p.nome)}>{p.nome}</Btn>)}</div>
          <input value={cli} onChange={(e) => setCli(e.target.value)} placeholder="Pra quem? (peixaria, restaurante...)" className="mb-3 h-14 w-full rounded-2xl border-2 border-input px-4 text-lg font-semibold outline-none focus:border-secondary" />
          <NumField label="Sua margem" value={m} onChange={setM} suffix="%" />
          <div className="mt-2 flex gap-2">{[15, 25, 35, 50].map((x) => <Btn key={x} v={m === String(x) ? "primary" : "ghost"} className="flex-1" onClick={() => setM(String(x))}>{x}%</Btn>)}</div>
          <div className="mt-4 grid grid-cols-2 gap-3"><Stat label="Preço de venda" value={`${brl(pv)}/kg`} /><Stat label="Seu lucro" value={brl(lucro)} tone="success" /></div>
          <Btn v="cta" big className="mt-4 w-full" disabled={!cli} onClick={async () => { if (await run(() => anunciarRevenda(enc.id, cli, Number(m) || 0), "Revenda anotada!")) setSel(null); }}><Check />Fechar Venda</Btn>
        </>; })()}
      </Sheet>
    </>
  );
}
