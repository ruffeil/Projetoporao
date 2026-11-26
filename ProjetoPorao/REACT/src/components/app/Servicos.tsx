import { useState } from "react";
import { AlertTriangle, Calendar, CheckCircle2, Cloud, CloudRain, FileText, HeartPulse, Landmark, Megaphone, Moon, Sun, Waves, Wind, Wrench, Users, ChevronRight, Send } from "lucide-react";
import { AVISOS, CLIMA, DEFESO, DIREITOS, PORTOS, tabuaMare, type StatusDefeso } from "@/services/mockData";
import { CONFIG } from "@/services/config";
import { useStore } from "@/services/store";
import { reportarOcorrencia } from "@/services/api";
import { Btn, Card, Pill, Sheet, run } from "./ui";

type Sec = "mare" | "defeso" | "tempo" | "direitos" | "avisos";
const SECS: { id: Sec; label: string; icon: typeof Waves }[] = [
  { id: "mare", label: "Maré & Lua", icon: Waves },
  { id: "defeso", label: "Defeso", icon: Calendar },
  { id: "tempo", label: "Tempo", icon: Wind },
  { id: "direitos", label: "Direitos", icon: Landmark },
  { id: "avisos", label: "Avisos", icon: Megaphone },
];

/** Card de destaque mostrado no topo da tela inicial de cada perfil. */
export function ServicosDestaque({ onOpen }: { onOpen: () => void }) {
  const t = tabuaMare("belem", 0); const prox = t.eventos[0]!; const rajada = Math.max(...CLIMA.horas.map((h) => h.rajada));
  return (
    <button onClick={onOpen} className="block w-full rounded-2xl bg-info-soft p-4 text-left text-primary shadow-card">
      <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wide">Serviços Públicos<ChevronRight className="h-4 w-4" /></div>
      <div className="mt-2 grid grid-cols-3 gap-2 text-sm font-bold">
        <span className="flex items-center gap-1"><Waves className="h-4 w-4" />{prox.tipo === "cheia" ? "Enche" : "Seca"} {prox.hora}</span>
        <span className="flex items-center gap-1"><Moon className="h-4 w-4" />{t.lua.replace("Lua ", "")}</span>
        <span className={`flex items-center gap-1 ${rajada >= CONFIG.rajadaAlertaKmh ? "text-accent" : ""}`}><Wind className="h-4 w-4" />{rajada} km/h</span>
      </div>
      {AVISOS[4] && <div className="mt-2 flex items-center gap-1 text-xs font-bold text-accent"><AlertTriangle className="h-3.5 w-3.5" />{AVISOS[4].titulo}</div>}
    </button>
  );
}

export function Servicos() {
  const [sec, setSec] = useState<Sec>("mare");
  return (
    <>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {SECS.map((s) => <Btn key={s.id} v={sec === s.id ? "primary" : "ghost"} className="shrink-0" onClick={() => setSec(s.id)}><s.icon className="h-4 w-4" />{s.label}</Btn>)}
      </div>
      {sec === "mare" && <Mare />}
      {sec === "defeso" && <Defeso />}
      {sec === "tempo" && <Tempo />}
      {sec === "direitos" && <Direitos />}
      {sec === "avisos" && <Avisos />}
    </>
  );
}

function Mare() {
  const [porto, setPorto] = useState("belem"); const [dia, setDia] = useState(0);
  const t = tabuaMare(porto, dia);
  const wave = "M" + Array.from({ length: 41 }, (_, i) => { const x = i * 8; return `${x} ${(55 - 35 * Math.cos((2 * Math.PI * (x - 20)) / 180)).toFixed(1)}`; }).join(" L");
  const dias = Array.from({ length: 5 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return i === 0 ? "Hoje" : i === 1 ? "Amanhã" : d.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit" }); });
  const corr = { fraca: { n: 1, t: "Correnteza fraca – boa pra navegar", c: "bg-success" }, moderada: { n: 2, t: "Correnteza moderada – atenção", c: "bg-secondary" }, forte: { n: 3, t: "Correnteza forte – cuidado com barco pequeno", c: "bg-accent" } }[t.correnteza];
  return (
    <Card className="p-4">
      <select value={porto} onChange={(e) => setPorto(e.target.value)} className="h-12 w-full rounded-xl border-2 border-input bg-card px-3 text-base font-bold">
        {PORTOS.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
      </select>
      <div className="-mx-1 mt-2 flex gap-1 overflow-x-auto px-1">{dias.map((d, i) => <Btn key={i} v={dia === i ? "secondary" : "ghost"} className="shrink-0 capitalize" onClick={() => setDia(i)}>{d}</Btn>)}</div>
      <div className="mt-3 flex items-center justify-between"><span className="font-extrabold">{t.porto}</span><Pill tone="info"><Moon className="h-3 w-3" />{t.lua}</Pill></div>
      <svg viewBox="0 0 320 100" className="mt-2 w-full text-primary"><path d={`${wave} L320 100 L0 100Z`} fill="currentColor" opacity="0.12" /><path d={wave} fill="none" stroke="currentColor" strokeWidth="3" /></svg>
      <div className="grid grid-cols-4 gap-2 text-center">
        {t.eventos.map((e) => (
          <div key={e.hora} className={`rounded-xl p-2 ${e.tipo === "cheia" ? "bg-info-soft" : "bg-muted"}`}>
            <div className="text-[10px] font-extrabold uppercase text-muted-foreground">{e.tipo === "cheia" ? "Preamar" : "Baixa-mar"}</div>
            <div className="num text-base font-extrabold">{e.hora}</div>
            <div className="num text-xs font-bold text-primary">{e.altura.toFixed(1)} m</div>
          </div>
        ))}
      </div>
      <div className="mt-4">
        <div className="flex gap-1">{[1, 2, 3].map((n) => <div key={n} className={`h-3 flex-1 rounded-full ${n <= corr.n ? corr.c : "bg-muted"}`} />)}</div>
        <div className="mt-1 text-sm font-bold">{corr.t}</div>
      </div>
    </Card>
  );
}

const DS: Record<StatusDefeso, { t: string; tone: "success" | "warning" | "info"; dot: string }> = {
  liberado: { t: "Liberado", tone: "success", dot: "bg-success" },
  atencao: { t: "Atenção / Tamanho mínimo", tone: "info", dot: "bg-secondary" },
  defeso: { t: "Em Defeso", tone: "warning", dot: "bg-accent" },
};
function Defeso() {
  const [q, setQ] = useState("");
  const lista = DEFESO.filter((d) => d.especie.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Qual peixe? (ex: mapará)" className="h-14 w-full rounded-2xl border-2 border-input bg-card px-4 text-lg font-semibold outline-none focus:border-primary" />
      {lista.map((d) => (
        <Card key={d.especie} className={`p-4 ${d.status === "defeso" ? "border-2 border-accent" : ""}`}>
          <div className="flex items-center justify-between gap-2"><span className="flex items-center gap-2 text-lg font-extrabold"><span className={`h-3.5 w-3.5 rounded-full ${DS[d.status].dot}`} />{d.especie}</span><Pill tone={DS[d.status].tone}>{DS[d.status].t}</Pill></div>
          <div className="mt-1 text-sm font-bold text-primary">{d.periodo}</div>
          <p className="mt-1 text-sm">{d.regra}</p>
        </Card>
      ))}
    </>
  );
}

function Tempo() {
  const alerta = CLIMA.horas.find((h) => h.rajada >= CONFIG.rajadaAlertaKmh);
  const Ic = { sol: Sun, nuvem: Cloud, chuva: CloudRain };
  return (
    <>
      {alerta && <div className="flex items-start gap-3 rounded-2xl bg-accent p-4 text-accent-foreground"><AlertTriangle className="h-6 w-6 shrink-0" /><div><div className="font-extrabold">Cautela pra barco pequeno</div><div className="text-sm">Rajadas de até {Math.max(...CLIMA.horas.map((h) => h.rajada))} km/h a partir das {alerta.hora}.</div></div></div>}
      <Card className="p-4">
        <div className="flex items-center justify-between"><div><div className="num text-4xl font-extrabold">{CLIMA.temp}°C</div><div className="font-semibold text-muted-foreground">{CLIMA.resumo}</div></div><Sun className="h-12 w-12 text-accent" /></div>
        <div className="mt-4 grid grid-cols-5 gap-1 text-center">
          {CLIMA.horas.map((h) => { const I = Ic[h.icone]; const ruim = h.rajada >= CONFIG.rajadaAlertaKmh; return (
            <div key={h.hora} className={`rounded-xl p-2 ${ruim ? "bg-warning-soft" : "bg-info-soft"}`}>
              <div className="text-xs font-bold">{h.hora}</div><I className="mx-auto my-1 h-5 w-5 text-primary" />
              <div className="num text-xs font-bold">{h.chuva}%</div>
              <div className="num text-[10px] text-muted-foreground">{h.vento}/{h.rajada}</div>
            </div>); })}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">% = chance de chuva · vento/rajada em km/h</p>
      </Card>
    </>
  );
}

function Direitos() {
  const [ok, setOk] = useState<Record<string, boolean>>({});
  const Ic: Record<string, typeof FileText> = { rgp: FileText, seguro: Landmark, inss: HeartPulse, capitania: Waves };
  return (
    <>
      <p className="text-sm font-semibold text-muted-foreground">Marque o que já está em dia:</p>
      {DIREITOS.map((d) => { const I = Ic[d.id] ?? FileText; return (
        <Card key={d.id} className="p-4">
          <button className="flex w-full items-start gap-3 text-left" onClick={() => setOk({ ...ok, [d.id]: !ok[d.id] })}>
            <span className={`rounded-xl p-2 ${ok[d.id] ? "bg-success text-success-foreground" : "bg-info-soft text-primary"}`}>{ok[d.id] ? <CheckCircle2 className="h-6 w-6" /> : <I className="h-6 w-6" />}</span>
            <span className="flex-1"><span className="block font-extrabold">{d.titulo}</span><span className="block text-sm">{d.texto}</span>
              <span className="mt-1 block text-xs font-bold text-accent">{d.prazo}</span><span className="block text-xs text-muted-foreground">Onde: {d.onde}</span></span>
          </button>
        </Card>); })}
    </>
  );
}

const TIPOS_OC = ["Falta de gelo no trapiche", "Assoreamento / obstáculo", "Água / luz no porto", "Fiscalização / aviso"];
function Avisos() {
  const ocs = useStore((s) => s.ocorrencias);
  const [open, setOpen] = useState(false); const [tipo, setTipo] = useState(TIPOS_OC[0]!); const [txt, setTxt] = useState("");
  const Ic = { colonia: Users, obra: Wrench, saude: HeartPulse, mutirao: FileText, alerta: AlertTriangle };
  return (
    <>
      <Btn v="cta" big className="w-full" onClick={() => setOpen(true)}><Megaphone />Reportar Ocorrência no Porto / Rio</Btn>
      {AVISOS.map((a) => { const I = Ic[a.tipo]; return (
        <Card key={a.id} className={`flex gap-3 p-4 ${a.tipo === "alerta" ? "border-2 border-accent" : ""}`}>
          <span className={`h-fit rounded-xl p-2 ${a.tipo === "alerta" ? "bg-accent text-accent-foreground" : "bg-info-soft text-primary"}`}><I className="h-5 w-5" /></span>
          <div className="flex-1"><div className="flex justify-between gap-2"><span className="font-extrabold">{a.titulo}</span><span className="text-xs text-muted-foreground">{a.data}</span></div><p className="text-sm">{a.texto}</p></div>
        </Card>); })}
      {ocs.length > 0 && <h3 className="pt-2 font-extrabold">Ocorrências da comunidade</h3>}
      {ocs.map((o) => <Card key={o.id} className="p-3"><div className="font-bold">{o.tipo}</div><p className="text-sm">{o.texto}</p><div className="text-xs text-muted-foreground">{o.por} · {o.data}</div></Card>)}
      <Sheet open={open} onClose={() => setOpen(false)} title="Reportar ocorrência">
        <div className="grid grid-cols-2 gap-2">{TIPOS_OC.map((t) => <Btn key={t} v={tipo === t ? "primary" : "ghost"} className="h-auto py-3" onClick={() => setTipo(t)}>{t}</Btn>)}</div>
        <textarea value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Conte rapidinho o que aconteceu" rows={3} className="mt-3 w-full rounded-2xl border-2 border-input p-4 text-base outline-none focus:border-primary" />
        <Btn v="cta" big className="mt-3 w-full" onClick={async () => { if (await run(() => reportarOcorrencia(tipo, txt || tipo), "Obrigado! Ocorrência enviada.")) { setOpen(false); setTxt(""); } }}><Send />Enviar</Btn>
      </Sheet>
    </>
  );
}
