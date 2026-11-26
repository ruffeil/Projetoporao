import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Anchor, BookOpen, Check, ClipboardList, Landmark, MessageCircle, Pencil, Plus, Ship, Snowflake, X } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Btn, Card, NumField, Pill, Sheet, Stat, run, waLink } from "@/components/app/ui";
import { Servicos, ServicosDestaque } from "@/components/app/Servicos";
import { Cadastros } from "@/components/app/Cadastros";
import type { Lancamento, LotePorao, StatusBarco } from "@/services/mockData";
import { especie, useStore } from "@/services/store";
import { MEU_BARCO, anotar, atualizarLote, atualizarStatusBarco, brl, cancelarEncomenda, kg, kgLivre, lancarPeixe, mudarStatusEncomenda, receberFiado, resumoCaderninho } from "@/services/api";

export const Route = createFileRoute("/pescador")({
  head: () => ({
    meta: [
      { title: "Meu Barco — Caixa de Gelo do Pescador" },
      { name: "description", content: "Controle a caixa de gelo, as encomendas e o caderninho do barco direto no celular." },
      { property: "og:title", content: "Meu Barco — Caixa de Gelo do Pescador" },
      { property: "og:description", content: "Carga do barco, encomendas, caderninho e serviços públicos na palma da mão." },
    ],
  }),
  component: Pescador,
});

const TABS = [
  { id: "gelo", label: "Caixa de Gelo", icon: Snowflake },
  { id: "encomendas", label: "Encomendas", icon: Ship },
  { id: "caderninho", label: "Caderninho", icon: BookOpen },
  { id: "cadastros", label: "Cadastros", icon: ClipboardList },
  { id: "servicos", label: "Serviços", icon: Landmark },
];

function Pescador() {
  const [tab, setTab] = useState("gelo");
  const [lancar, setLancar] = useState(false);
  const barco = useStore((s) => s.barcos.find((b) => b.id === MEU_BARCO)!);
  const titles: Record<string, string> = { gelo: "O que tem na Caixa de Gelo", encomendas: "Encomendas", caderninho: "Meu Caderninho (Dinheiro)", cadastros: "Cadastros da Casa", servicos: "Serviços Públicos" };
  return (
    <AppShell perfil="pescador" title={titles[tab]!} subtitle={`Meu Barco: ${barco.nome}`} tabs={TABS} tab={tab} onTab={setTab}
      fab={tab === "gelo" ? <Btn v="cta" big className="rounded-full" onClick={() => setLancar(true)}><Plus className="h-6 w-6" />Botar Peixe no Gelo</Btn> : undefined}>
      {tab === "gelo" && <CaixaGelo onServicos={() => setTab("servicos")} />}
      {tab === "encomendas" && <Encomendas />}
      {tab === "caderninho" && <Caderninho />}
      {tab === "cadastros" && <Cadastros />}
      {tab === "servicos" && <Servicos />}
      <LancarSheet open={lancar} onClose={() => setLancar(false)} />
    </AppShell>
  );
}

const STATUS: { id: StatusBarco; label: string }[] = [
  { id: "mar", label: "Em Alto-Mar" }, { id: "chegando", label: "Chegando no Porto" }, { id: "atracado", label: "Atracado / Vendendo" },
];

function CaixaGelo({ onServicos }: { onServicos: () => void }) {
  const barco = useStore((s) => s.barcos.find((b) => b.id === MEU_BARCO)!);
  const lotes = useStore((s) => s.lotes.filter((l) => l.barcoId === MEU_BARCO));
  const [edit, setEdit] = useState<LotePorao | null>(null);
  const total = lotes.reduce((a, l) => a + l.kgTotal, 0);
  const livre = lotes.reduce((a, l) => a + kgLivre(l), 0);
  return (
    <>
      <ServicosDestaque onOpen={onServicos} />
      <Card className="p-3">
        <div className="mb-2 flex items-center gap-2 px-1 text-sm font-bold text-muted-foreground"><Anchor className="h-4 w-4" />Onde o barco tá?</div>
        <div className="grid grid-cols-3 gap-2">
          {STATUS.map((s) => (
            <button key={s.id} onClick={() => run(() => atualizarStatusBarco(MEU_BARCO, s.id), `Status: ${s.label}`)}
              className={`min-h-14 rounded-xl px-2 text-sm font-bold leading-tight ${barco.status === s.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{s.label}</button>
          ))}
        </div>
        <p className="mt-2 px-1 text-sm font-semibold text-primary">{barco.chegada} · {barco.porto}</p>
      </Card>
      <div className="grid grid-cols-2 gap-3"><Stat label="Carga do Barco" value={kg(total)} /><Stat label="Livre pra vender" value={kg(livre)} tone="success" /></div>
      {lotes.map((l) => {
        const e = especie(l.especieId); const pct = l.kgTotal ? (l.kgReservado / l.kgTotal) * 100 : 0;
        return (
          <Card key={l.id} className="overflow-hidden">
            <div className="flex">
              <img src={e.foto} alt={e.nome} loading="lazy" width={944} height={704} className="h-32 w-32 object-cover" />
              <div className="flex-1 p-3">
                <div className="flex items-start justify-between"><div className="text-lg font-extrabold leading-tight">{e.nome}</div>{kgLivre(l) < l.kgTotal * 0.25 && <Pill tone="warning">Pouco livre</Pill>}</div>
                <div className="num text-3xl font-extrabold">{kg(l.kgTotal)}</div>
                <div className="num text-lg font-bold text-primary">{brl(l.precoKg)}/kg</div>
              </div>
            </div>
            <div className="px-3 pb-3">
              <div className="h-3 overflow-hidden rounded-full bg-success-soft"><div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} /></div>
              <div className="num mt-1 flex justify-between text-xs font-bold"><span className="text-accent">Reservado {kg(l.kgReservado)}</span><span className="text-success">Livre {kg(kgLivre(l))}</span></div>
              <Btn v="outline" big className="mt-3 w-full" onClick={() => setEdit(l)}><Pencil className="h-5 w-5" />Atualizar Peso / Preço</Btn>
            </div>
          </Card>
        );
      })}
      <EditSheet lote={edit} onClose={() => setEdit(null)} />
    </>
  );
}

function EditSheet({ lote, onClose }: { lote: LotePorao | null; onClose: () => void }) {
  const [k, setK] = useState(""); const [p, setP] = useState("");
  const [cur, setCur] = useState<string | null>(null);
  if (lote && cur !== lote.id) { setCur(lote.id); setK(String(lote.kgTotal)); setP(String(lote.precoKg)); }
  if (!lote) return null;
  const fechar = () => { setCur(null); onClose(); };
  const abaixo = Number(k) < lote.kgReservado;
  return (
    <Sheet open title={`Atualizar ${especie(lote.especieId).nome}`} onClose={fechar}>
      <div className="space-y-3">
        <NumField label="Peso total na caixa de gelo" value={k} onChange={setK} suffix="kg" />
        <p className={`text-sm font-bold ${abaixo ? "text-accent" : "text-muted-foreground"}`}>Já reservado: {kg(lote.kgReservado)} — não dá pra baixar disso.</p>
        <NumField label="Preço por kg" value={p} onChange={setP} suffix="R$/kg" />
        <Btn v="cta" big className="w-full" disabled={abaixo} onClick={async () => { if (await run(() => atualizarLote(lote.id, Number(k), Number(p)), "Atualizado!")) fechar(); }}><Check />Salvar</Btn>
      </div>
    </Sheet>
  );
}

function LancarSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const especies = useStore((s) => s.especies);
  const [sel, setSel] = useState<string | null>(null); const [k, setK] = useState(""); const [p, setP] = useState("");
  const ok = sel && Number(k) > 0 && Number(p) > 0;
  return (
    <Sheet open={open} onClose={onClose} title="Botar Peixe no Gelo">
      <div className="grid grid-cols-3 gap-2">
        {especies.map((e) => (
          <button key={e.id} onClick={() => setSel(e.id)} className={`overflow-hidden rounded-xl border-4 text-xs font-bold ${sel === e.id ? "border-accent" : "border-transparent"}`}>
            <img src={e.foto} alt={e.nome} loading="lazy" className="h-20 w-full object-cover" /><div className="bg-muted py-1">{e.nome}</div>
          </button>
        ))}
      </div>
      <div className="mt-4 space-y-3">
        <NumField label="Quantos quilos?" value={k} onChange={setK} suffix="kg" />
        <NumField label="Preço do quilo" value={p} onChange={setP} suffix="R$/kg" />
        <Btn v="cta" big className="w-full" disabled={!ok} onClick={async () => {
          if (await run(() => lancarPeixe(MEU_BARCO, sel!, Number(k), Number(p)), `${especie(sel!).nome} no gelo!`)) { setSel(null); setK(""); setP(""); onClose(); }
        }}><Check />Salvar na Caixa de Gelo</Btn>
      </div>
    </Sheet>
  );
}

function Encomendas() {
  const encs = useStore((s) => s.encomendas.filter((e) => e.barcoId === MEU_BARCO));
  const [cancelar, setCancelar] = useState<string | null>(null);
  const label = { enviado: "Nova", aceito: "Aceita", separado: "Separada", entregue: "Entregue", cancelado: "Cancelada" } as const;
  const alvo = encs.find((e) => e.id === cancelar);
  return (
    <>
      {encs.map((e) => (
        <Card key={e.id} className={`p-4 ${e.status === "cancelado" ? "opacity-60" : ""}`}>
          <div className="flex items-start justify-between gap-2">
            <div><div className="text-lg font-extrabold">{e.comprador}</div>
              <div className="mt-1 flex gap-1"><Pill tone={e.tipo === "atravessador" ? "info" : "success"}>{e.tipo === "atravessador" ? "Atravessador" : "Cliente Final"}</Pill><Pill tone={e.status === "enviado" || e.status === "cancelado" ? "warning" : e.status === "entregue" ? "success" : "muted"}>{label[e.status]}</Pill></div>
            </div>
            <span className="text-xs font-bold text-muted-foreground">{e.criadoEm}</span>
          </div>
          <div className="mt-3 flex items-end justify-between">
            <div className="font-semibold">{especie(e.especieId).nome}{e.corte ? ` · ${e.corte}` : ""}<div className="num text-2xl font-extrabold">{kg(e.kg)}</div></div>
            <div className="num text-2xl font-extrabold text-success">{brl(e.kg * e.precoKg)}</div>
          </div>
          {e.por && <div className="mt-1 text-xs text-muted-foreground">Última mudança por {e.por}</div>}
          {e.status !== "cancelado" && <>
            <div className="mt-3 grid grid-cols-4 gap-2">
              <Btn v={e.status === "enviado" ? "cta" : "ghost"} disabled={e.status !== "enviado"} onClick={() => run(() => mudarStatusEncomenda(e.id, "aceito"))}>Aceitar</Btn>
              <Btn v={e.status === "aceito" ? "secondary" : "ghost"} disabled={e.status !== "aceito"} onClick={() => run(() => mudarStatusEncomenda(e.id, "separado"))}>Separado</Btn>
              <Btn v={e.status === "separado" ? "success" : "ghost"} disabled={e.status !== "separado"} onClick={() => run(() => mudarStatusEncomenda(e.id, "entregue"), "Anotado no caderninho como fiado")}>Entregue</Btn>
              <a href={waLink(e.whatsapp, `Olá ${e.comprador}, sobre sua encomenda de ${e.kg} kg de ${especie(e.especieId).nome}`)} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="inline-flex min-h-11 items-center justify-center rounded-2xl bg-success text-success-foreground"><MessageCircle /></a>
            </div>
            <button onClick={() => setCancelar(e.id)} className="mt-3 w-full text-sm font-bold text-accent underline">Cancelar encomenda</button>
          </>}
        </Card>
      ))}
      <Sheet open={!!alvo} onClose={() => setCancelar(null)} title="Cancelar encomenda?">
        {alvo && <>
          <p className="font-semibold">{kg(alvo.kg)} de {especie(alvo.especieId).nome} de {alvo.comprador} voltam pro saldo livre.{alvo.status === "entregue" && " O fiado no caderninho será estornado."}</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Btn v="ghost" big onClick={() => setCancelar(null)}>Voltar</Btn>
            <Btn v="cta" big onClick={async () => { if (await run(() => cancelarEncomenda(alvo.id), "Encomenda cancelada")) setCancelar(null); }}><X />Cancelar</Btn>
          </div>
        </>}
      </Sheet>
    </>
  );
}

function Caderninho() {
  const ls = useStore((s) => s.lancamentos);
  const r = resumoCaderninho(ls);
  const [modo, setModo] = useState<null | "saida" | "entrada">(null);
  const [desc, setDesc] = useState(""); const [val, setVal] = useState("");
  const [parte, setParte] = useState<Lancamento | null>(null); const [vp, setVp] = useState("");
  const cor = (t: Lancamento["tipo"]) => (t === "saida" ? "text-destructive" : t === "fiado" ? "text-accent" : t === "estorno" ? "text-muted-foreground line-through" : "text-success");
  return (
    <>
      <Card className="bg-sea p-4 text-primary-foreground"><div className="text-sm font-bold opacity-85">Total vendido na viagem</div><div className="num text-4xl font-extrabold">{brl(r.vendido)}</div></Card>
      <div className="grid grid-cols-2 gap-3"><Stat label="Já recebido" value={brl(r.recebido)} tone="success" /><Stat label="Falta receber (fiado)" value={brl(r.fiado)} tone="warning" /></div>
      <div className="grid grid-cols-2 gap-3">
        <Btn v="outline" big onClick={() => setModo("saida")}><Plus />Anotar Gasto</Btn>
        <Btn v="success" big onClick={() => setModo("entrada")}><Plus />Anotar Recebimento</Btn>
      </div>
      <Card className="divide-y">
        {ls.map((l) => (
          <div key={l.id} className="p-3">
            <div className="flex items-center justify-between gap-2">
              <div><div className="font-bold">{l.descricao}</div><div className="text-xs text-muted-foreground">{l.data}{l.tipo === "fiado" && " · falta receber"}{l.por && ` · por ${l.por}`}</div></div>
              <div className={`num shrink-0 font-extrabold ${cor(l.tipo)}`}>{l.tipo === "saida" ? "-" : l.tipo === "estorno" ? "" : "+"}{brl(l.valor)}</div>
            </div>
            {l.tipo === "fiado" && <div className="mt-2 grid grid-cols-2 gap-2">
              <Btn v="success" onClick={() => run(() => receberFiado(l.id), "Recebido!")}>Recebi Tudo</Btn>
              <Btn v="outline" onClick={() => { setParte(l); setVp(""); }}>Recebi uma Parte</Btn>
            </div>}
          </div>
        ))}
      </Card>
      <Sheet open={!!modo} onClose={() => setModo(null)} title={modo === "saida" ? "Anotar Gasto" : "Anotar Recebimento"}>
        {modo === "saida" && <div className="mb-3 flex flex-wrap gap-2">{["Gelo", "Rancho", "Combustível", "Isca"].map((g) => <Btn key={g} v={desc === g ? "secondary" : "ghost"} onClick={() => setDesc(g)}>{g}</Btn>)}</div>}
        <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder={modo === "saida" ? "Com o quê?" : "De quem?"} className="mb-3 h-14 w-full rounded-2xl border-2 border-input px-4 text-lg font-semibold outline-none focus:border-primary" />
        <NumField label="Valor" value={val} onChange={setVal} suffix="R$" />
        <Btn v="cta" big className="mt-4 w-full" disabled={!desc || !(Number(val) > 0)} onClick={async () => { if (await run(() => anotar({ descricao: desc, valor: Number(val), tipo: modo! }), "Anotado!")) { setModo(null); setDesc(""); setVal(""); } }}><Check />Anotar</Btn>
      </Sheet>
      <Sheet open={!!parte} onClose={() => setParte(null)} title="Recebi uma parte">
        {parte && <>
          <p className="mb-3 font-semibold">{parte.descricao}<br /><span className="text-accent">Falta receber {brl(parte.valor)}</span></p>
          <NumField label="Quanto recebeu agora?" value={vp} onChange={setVp} suffix="R$" />
          {Number(vp) > 0 && Number(vp) <= parte.valor && <p className="num mt-2 text-sm font-bold">Vai ficar faltando {brl(parte.valor - Number(vp))}</p>}
          <Btn v="cta" big className="mt-4 w-full" disabled={!(Number(vp) > 0) || Number(vp) > parte.valor} onClick={async () => { if (await run(() => receberFiado(parte.id, Number(vp)), "Baixa feita!")) setParte(null); }}><Check />Dar baixa</Btn>
        </>}
      </Sheet>
    </>
  );
}
