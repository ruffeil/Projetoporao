import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Anchor, Delete, Eye, EyeOff, ShoppingBasket, Snowflake, Store } from "lucide-react";
import { Btn, run } from "@/components/app/ui";
import { OfflineBanner } from "@/components/app/AppShell";
import { login } from "@/services/api";
import { DEMO_USERS, setSessao, type Perfil } from "@/services/session";
import hero from "@/assets/filhote.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Caixa de Gelo — Pescado direto do barco" },
      { name: "description", content: "O caderninho digital do pescador: caixa de gelo, encomendas, dinheiro, maré e serviços públicos." },
      { property: "og:title", content: "Caixa de Gelo — Pescado direto do barco" },
      { property: "og:description", content: "Conecta pescadores, atravessadores e clientes finais em tempo real." },
    ],
  }),
  component: Entrar,
});

const PERFIS: { id: Perfil; to: "/pescador" | "/atravessador" | "/cliente"; label: string; icon: typeof Anchor }[] = [
  { id: "pescador", to: "/pescador", label: "Pescador", icon: Anchor },
  { id: "atravessador", to: "/atravessador", label: "Atravessador", icon: Store },
  { id: "cliente", to: "/cliente", label: "Cliente", icon: ShoppingBasket },
];
const soDigitos = (s: string) => s.replace(/\D/g, "");
const formatTel = (d: string) => d.length <= 2 ? d : d.length <= 7 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7, 11)}`;

function Entrar() {
  const nav = useNavigate();
  const [perfil, setPerfil] = useState<Perfil>("pescador");
  const [demo, setDemo] = useState(true);
  const [tel, setTel] = useState(""); const [pin, setPin] = useState("");
  const [campo, setCampo] = useState<"tel" | "pin">("tel");
  useEffect(() => { setDemo(localStorage.getItem("cg_demo_oculto") !== "1"); }, []);
  const toggleDemo = () => { localStorage.setItem("cg_demo_oculto", demo ? "1" : "0"); setDemo(!demo); };
  const escolherDemo = (p: Perfil) => { setPerfil(p); setTel(soDigitos(DEMO_USERS[p].telefone)); setPin("1234"); };

  const tecla = (d: string) => {
    if (campo === "tel") { if (tel.length < 11) setTel(tel + d); if (tel.length + 1 === 11) setCampo("pin"); }
    else if (pin.length < 4) setPin(pin + d);
  };
  const apagar = () => (campo === "tel" ? setTel(tel.slice(0, -1)) : setPin(pin.slice(0, -1)));
  const entrar = async () => {
    const conhecido = Object.values(DEMO_USERS).find((u) => soDigitos(u.telefone) === tel);
    const p = conhecido?.perfil ?? perfil;
    const ok = await run(() => login(tel, pin));
    if (!ok) return;
    setSessao({ ...DEMO_USERS[p], telefone: formatTel(tel), ...(conhecido ? {} : { nome: formatTel(tel) }) });
    nav({ to: PERFIS.find((x) => x.id === p)!.to });
  };

  return (
    <div className="min-h-screen bg-muted">
      <div className="relative mx-auto min-h-screen max-w-md bg-background">
        {demo ? (
          <div className="flex items-center gap-2 bg-info-soft px-3 py-1.5 text-xs font-bold text-primary">
            <span className="shrink-0">Demo:</span>
            <div className="flex flex-1 gap-1">{PERFIS.map((p) => <button key={p.id} onClick={() => escolherDemo(p.id)} className={`flex items-center gap-1 rounded-full px-2 py-0.5 ${perfil === p.id && tel ? "bg-primary text-primary-foreground" : ""}`}><p.icon className="h-3 w-3" />{p.label}</button>)}</div>
            <button onClick={toggleDemo} aria-label="Ocultar modo demonstração"><EyeOff className="h-4 w-4" /></button>
          </div>
        ) : <button onClick={toggleDemo} aria-label="Mostrar modo demonstração" className="absolute right-2 top-2 z-10 rounded-full bg-card/70 p-1.5 text-muted-foreground"><Eye className="h-4 w-4" /></button>}
        <OfflineBanner />
        <div className="relative h-40 overflow-hidden">
          <img src={hero} alt="Peixe fresco no gelo" width={944} height={704} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-sea opacity-85" />
          <div className="absolute inset-x-5 bottom-4 text-primary-foreground">
            <div className="flex items-center gap-2"><Snowflake className="h-7 w-7" /><span className="text-3xl font-extrabold">Caixa de Gelo</span></div>
            <p className="text-sm font-semibold opacity-90">Adeus caderninho de papel.</p>
          </div>
        </div>
        <div className="space-y-3 p-5">
          <button onClick={() => setCampo("tel")} className={`block w-full rounded-2xl border-2 bg-card px-4 py-2 text-left ${campo === "tel" ? "border-primary" : "border-input"}`}>
            <span className="text-xs font-bold text-muted-foreground">Telefone / WhatsApp</span>
            <span className="num block h-8 text-2xl font-extrabold">{formatTel(tel) || <span className="text-muted-foreground">(91) 9____-____</span>}</span>
          </button>
          <button onClick={() => setCampo("pin")} className={`flex w-full items-center justify-between rounded-2xl border-2 bg-card px-4 py-3 ${campo === "pin" ? "border-primary" : "border-input"}`}>
            <span className="text-xs font-bold text-muted-foreground">PIN (4 números)</span>
            <span className="flex gap-3">{[0, 1, 2, 3].map((i) => <span key={i} className={`h-4 w-4 rounded-full ${i < pin.length ? "bg-primary" : "border-2 border-input"}`} />)}</span>
          </button>
          <div className="grid grid-cols-3 gap-2">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => <button key={d} onClick={() => tecla(d)} className="num h-16 rounded-2xl bg-card text-3xl font-extrabold shadow-card active:bg-info-soft">{d}</button>)}
            <span />
            <button onClick={() => tecla("0")} className="num h-16 rounded-2xl bg-card text-3xl font-extrabold shadow-card active:bg-info-soft">0</button>
            <button onClick={apagar} aria-label="Apagar" className="flex h-16 items-center justify-center rounded-2xl bg-muted"><Delete className="h-7 w-7" /></button>
          </div>
          <Btn v="cta" big className="w-full" disabled={tel.length < 10 || pin.length !== 4} onClick={entrar}>Entrar</Btn>
          {demo && <p className="text-center text-xs text-muted-foreground">Toque num perfil lá em cima para preencher sozinho.</p>}
        </div>
      </div>
    </div>
  );
}
