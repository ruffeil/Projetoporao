/*
 * Caixa de Gelo — versão HTML/CSS/JS puro (sem framework).
 * Reproduz o layout e o comportamento do app original (TanStack Start + React).
 * Rotas por hash: #/ (login), #/pescador, #/atravessador, #/cliente.
 */
(function () {
  const { getState, subscribe, especie, getSessao, setSessao, carregarSessao, subscribeSessao, MEU_BARCO, brl, kg, kgLivre, precoRevenda } = window.CG;
  const CG = window.CG;
  const UI = window.UI;
  const icon = window.icon;
  const esc = UI.esc;

  // ---------------- Estado efêmero da interface ----------------
  const ui = {
    tabs: { pescador: "gelo", atravessador: "radar", cliente: "vitrine" },
    servSec: "mare",
    cadSec: "peixes",
    defesoQ: "",
    mare: { porto: "belem", dia: 0 },
    direitosOk: {},
    radar: { esp: null, barato: false },
    vitrine: { cortes: {}, qtd: {} },
    cart: [],
    login: { perfil: "pescador", demo: true, tel: "", pin: "", campo: "tel" },
  };

  const PERFIS = [
    { id: "pescador", to: "#/pescador", label: "Pescador", icon: "Anchor" },
    { id: "atravessador", to: "#/atravessador", label: "Atravessador", icon: "Store" },
    { id: "cliente", to: "#/cliente", label: "Cliente", icon: "ShoppingBasket" },
  ];
  const EU_CLIENTE = { nome: "Dona Socorro", whatsapp: "5591994445555" };
  const EU_ATRAV = { nome: "Peixaria Bom Jesus", whatsapp: "5591991112222" };
  const CORTES = ["Inteiro", "Posta", "Filé"];

  const soDigitos = (s) => s.replace(/\D/g, "");
  const formatTel = (d) => (d.length <= 2 ? d : d.length <= 7 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7, 11)}`);
  const num = (v) => { const n = Number(String(v).replace(",", ".")); return isNaN(n) ? 0 : n; };

  function currentRoute() { return location.hash || "#/"; }
  function currentPerfil() {
    const r = currentRoute();
    if (r.indexOf("pescador") >= 0) return "pescador";
    if (r.indexOf("atravessador") >= 0) return "atravessador";
    if (r.indexOf("cliente") >= 0) return "cliente";
    return null;
  }

  // ================= LOGIN =================
  function viewLogin() {
    const l = ui.login;
    const demoBar = l.demo
      ? `<div class="flex items-center gap-2 bg-info-soft px-3 py-1.5 text-xs font-bold text-primary">
          <span class="shrink-0">Demo:</span>
          <div class="flex flex-1 gap-1">${PERFIS.map((p) =>
            `<button onclick="App.loginEscolherDemo('${p.id}')" class="flex items-center gap-1 rounded-full px-2 py-0.5 ${l.perfil === p.id && l.tel ? "bg-primary text-primary-foreground" : ""}">${icon(p.icon, "h-3 w-3")}${p.label}</button>`
          ).join("")}</div>
          <button onclick="App.loginToggleDemo()" aria-label="Ocultar modo demonstração">${icon("EyeOff", "h-4 w-4")}</button>
        </div>`
      : `<button onclick="App.loginToggleDemo()" aria-label="Mostrar modo demonstração" class="absolute right-2 top-2 z-10 rounded-full bg-card/70 p-1.5 text-muted-foreground">${icon("Eye", "h-4 w-4")}</button>`;

    const keypad = ["1", "2", "3", "4", "5", "6", "7", "8", "9"]
      .map((d) => `<button onclick="App.loginTecla('${d}')" class="num h-16 rounded-2xl bg-card text-3xl font-extrabold shadow-card active:bg-info-soft">${d}</button>`)
      .join("") +
      `<span></span><button onclick="App.loginTecla('0')" class="num h-16 rounded-2xl bg-card text-3xl font-extrabold shadow-card active:bg-info-soft">0</button>
       <button onclick="App.loginApagar()" aria-label="Apagar" class="flex h-16 items-center justify-center rounded-2xl bg-muted">${icon("Delete", "h-7 w-7")}</button>`;

    const pinDots = [0, 1, 2, 3].map((i) => `<span class="h-4 w-4 rounded-full ${i < l.pin.length ? "bg-primary" : "border-2 border-input"}"></span>`).join("");
    const telMostrado = formatTel(l.tel) || `<span class="text-muted-foreground">(91) 9____-____</span>`;
    const entrarDisabled = l.tel.length < 10 || l.pin.length !== 4 ? "disabled" : "";

    return `<div class="min-h-screen bg-muted">
      <div class="relative mx-auto min-h-screen max-w-md bg-background">
        ${demoBar}
        ${offlineBanner()}
        <div class="relative h-40 overflow-hidden">
          <img src="assets/filhote.jpg" alt="Peixe fresco no gelo" class="h-full w-full object-cover" />
          <div class="absolute inset-0 bg-sea opacity-85"></div>
          <div class="absolute inset-x-5 bottom-4 text-primary-foreground">
            <div class="flex items-center gap-2">${icon("Snowflake", "h-7 w-7")}<span class="text-3xl font-extrabold">Caixa de Gelo</span></div>
            <p class="text-sm font-semibold opacity-90">Adeus caderninho de papel.</p>
          </div>
        </div>
        <div class="space-y-3 p-5">
          <button onclick="App.loginSetCampo('tel')" class="block w-full rounded-2xl border-2 bg-card px-4 py-2 text-left ${l.campo === "tel" ? "border-primary" : "border-input"}">
            <span class="text-xs font-bold text-muted-foreground">Telefone / WhatsApp</span>
            <span class="num block h-8 text-2xl font-extrabold">${telMostrado}</span>
          </button>
          <button onclick="App.loginSetCampo('pin')" class="flex w-full items-center justify-between rounded-2xl border-2 bg-card px-4 py-3 ${l.campo === "pin" ? "border-primary" : "border-input"}">
            <span class="text-xs font-bold text-muted-foreground">PIN (4 números)</span>
            <span class="flex gap-3">${pinDots}</span>
          </button>
          <div class="grid grid-cols-3 gap-2">${keypad}</div>
          <button onclick="App.loginEntrar()" ${entrarDisabled} class="${UI.btnCls("cta", true, "w-full")}">Entrar</button>
          ${l.demo ? `<p class="text-center text-xs text-muted-foreground">Toque num perfil lá em cima para preencher sozinho.</p>` : ""}
        </div>
      </div>
    </div>`;
  }

  // ================= APP SHELL =================
  function offlineBanner() {
    if (CG.isOnline()) return "";
    return `<div class="flex items-center gap-2 bg-accent px-4 py-2 text-sm font-bold text-accent-foreground">${icon("WifiOff", "h-4 w-4")}Sem internet. Mostrando o que foi salvo. Vender e anotar fica bloqueado até voltar.</div>`;
  }

  function demoBanner() {
    const perfil = currentPerfil();
    return `<div class="flex items-center gap-2 bg-info-soft px-3 py-1.5 text-xs font-bold text-primary">
      <span class="shrink-0">Demo:</span>
      <div class="flex flex-1 gap-1">${PERFIS.map((p) =>
        `<a href="${p.to}" onclick="App.gotoPerfil('${p.id}')" class="flex items-center gap-1 rounded-full px-2 py-0.5 ${p.id === perfil ? "bg-primary text-primary-foreground" : ""}">${icon(p.icon, "h-3 w-3")}${p.label}</a>`
      ).join("")}</div>
    </div>`;
  }

  function appShell(opts) {
    const { perfil, title, subtitle, tabs, tab, contentHtml, fabHtml } = opts;
    const sessao = getSessao();
    const aside = `<aside class="hidden w-60 shrink-0 flex-col bg-primary p-4 text-primary-foreground lg:flex">
      <div class="flex items-center gap-2 px-2 py-3 text-xl font-extrabold">${icon("Snowflake", "h-6 w-6")}Caixa de Gelo</div>
      <nav class="mt-4 space-y-1">${tabs.map((t) =>
        `<button onclick="App.setTab('${perfil}','${t.id}')" class="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left font-bold ${t.id === tab ? "bg-accent" : "opacity-75 hover:bg-primary-foreground/10"}">${icon(t.icon, "h-5 w-5")}${t.label}</button>`
      ).join("")}</nav>
    </aside>`;

    const logout = sessao
      ? `<button onclick="App.logout()" class="flex items-center gap-1 rounded-full bg-primary-foreground/15 px-2.5 py-1">${icon("LogOut", "h-3.5 w-3.5")}${esc(sessao.nome)}</button>`
      : "";

    const bottomNav = `<nav class="sticky bottom-0 z-30 grid border-t bg-primary pb-[env(safe-area-inset-bottom)] lg:hidden" style="grid-template-columns: repeat(${tabs.length}, 1fr)">
      ${tabs.map((t) => {
        const on = t.id === tab;
        return `<button onclick="App.setTab('${perfil}','${t.id}')" class="flex flex-col items-center gap-1 py-3 text-[11px] font-bold ${on ? "text-primary-foreground" : "text-primary-foreground/60"}">
          <span class="rounded-full px-4 py-1 ${on ? "bg-accent" : ""}">${icon(t.icon, "h-6 w-6")}</span>${t.label}</button>`;
      }).join("")}
    </nav>`;

    const fab = fabHtml
      ? `<div class="pointer-events-none sticky bottom-24 z-20 flex justify-end px-4 lg:bottom-6 lg:px-8 [&>*]:pointer-events-auto">${fabHtml}</div>`
      : "";

    return `<div class="min-h-screen bg-muted">
      <div class="relative mx-auto flex min-h-screen w-full max-w-md flex-col bg-background lg:max-w-6xl lg:flex-row">
        ${aside}
        <div class="flex min-w-0 flex-1 flex-col">
          ${demoBanner()}
          ${offlineBanner()}
          <header class="bg-sea px-4 pb-5 pt-4 text-primary-foreground lg:px-8">
            <div class="flex items-center justify-between text-xs font-bold opacity-90">
              <span class="flex items-center gap-1 lg:invisible">${icon("Snowflake", "h-4 w-4")}Caixa de Gelo</span>
              ${logout}
            </div>
            <h1 class="mt-3 text-2xl font-extrabold leading-tight lg:text-3xl">${esc(title)}</h1>
            ${subtitle ? `<p class="text-sm opacity-85">${esc(subtitle)}</p>` : ""}
          </header>
          <main class="flex-1 space-y-4 px-4 pb-32 pt-4 lg:grid lg:grid-cols-2 lg:items-start lg:content-start lg:gap-4 lg:space-y-0 lg:px-8 lg:pb-12 [&>*]:min-w-0">${contentHtml}</main>
          ${fab}
          ${bottomNav}
        </div>
      </div>
    </div>`;
  }

  // ================= SERVIÇOS (destaque + seções) =================
  function servicosDestaque() {
    const t = window.tabuaMare("belem", 0);
    const prox = t.eventos[0];
    const rajada = Math.max.apply(null, window.DATA.CLIMA.horas.map((h) => h.rajada));
    const a = window.DATA.AVISOS[4];
    return `<button onclick="App.gotoServicos()" class="block w-full rounded-2xl bg-info-soft p-4 text-left text-primary shadow-card">
      <div class="flex items-center justify-between text-xs font-extrabold uppercase tracking-wide">Serviços Públicos${icon("ChevronRight", "h-4 w-4")}</div>
      <div class="mt-2 grid grid-cols-3 gap-2 text-sm font-bold">
        <span class="flex items-center gap-1">${icon("Waves", "h-4 w-4")}${prox.tipo === "cheia" ? "Enche" : "Seca"} ${prox.hora}</span>
        <span class="flex items-center gap-1">${icon("Moon", "h-4 w-4")}${t.lua.replace("Lua ", "")}</span>
        <span class="flex items-center gap-1 ${rajada >= window.CONFIG.rajadaAlertaKmh ? "text-accent" : ""}">${icon("Wind", "h-4 w-4")}${rajada} km/h</span>
      </div>
      ${a ? `<div class="mt-2 flex items-center gap-1 text-xs font-bold text-accent">${icon("AlertTriangle", "h-3.5 w-3.5")}${esc(a.titulo)}</div>` : ""}
    </button>`;
  }

  const SECS = [
    { id: "mare", label: "Maré & Lua", icon: "Waves" },
    { id: "defeso", label: "Defeso", icon: "Calendar" },
    { id: "tempo", label: "Tempo", icon: "Wind" },
    { id: "direitos", label: "Direitos", icon: "Landmark" },
    { id: "avisos", label: "Avisos", icon: "Megaphone" },
  ];
  function servicos() {
    const nav = `<div class="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">${SECS.map((s) =>
      `<button onclick="App.setServSec('${s.id}')" class="${UI.btnCls(ui.servSec === s.id ? "primary" : "ghost", false, "shrink-0")}">${icon(s.icon, "h-4 w-4")}${s.label}</button>`
    ).join("")}</div>`;
    let body = "";
    if (ui.servSec === "mare") body = servMare();
    else if (ui.servSec === "defeso") body = servDefeso();
    else if (ui.servSec === "tempo") body = servTempo();
    else if (ui.servSec === "direitos") body = servDireitos();
    else if (ui.servSec === "avisos") body = servAvisos();
    return nav + body;
  }

  function servMare() {
    const t = window.tabuaMare(ui.mare.porto, ui.mare.dia);
    const wave = "M" + Array.from({ length: 41 }, (_, i) => { const x = i * 8; return `${x} ${(55 - 35 * Math.cos((2 * Math.PI * (x - 20)) / 180)).toFixed(1)}`; }).join(" L");
    const dias = Array.from({ length: 5 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return i === 0 ? "Hoje" : i === 1 ? "Amanhã" : d.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit" }); });
    const corr = { fraca: { n: 1, t: "Correnteza fraca – boa pra navegar", c: "bg-success" }, moderada: { n: 2, t: "Correnteza moderada – atenção", c: "bg-secondary" }, forte: { n: 3, t: "Correnteza forte – cuidado com barco pequeno", c: "bg-accent" } }[t.correnteza];
    const opcoes = window.DATA.PORTOS.map((p) => `<option value="${p.id}" ${p.id === ui.mare.porto ? "selected" : ""}>${esc(p.nome)}</option>`).join("");
    const diasBtns = dias.map((d, i) => `<button onclick="App.setMareDia(${i})" class="${UI.btnCls(ui.mare.dia === i ? "secondary" : "ghost", false, "shrink-0 capitalize")}">${d}</button>`).join("");
    const eventos = t.eventos.map((e) => `<div class="rounded-xl p-2 ${e.tipo === "cheia" ? "bg-info-soft" : "bg-muted"}">
        <div class="text-[10px] font-extrabold uppercase text-muted-foreground">${e.tipo === "cheia" ? "Preamar" : "Baixa-mar"}</div>
        <div class="num text-base font-extrabold">${e.hora}</div>
        <div class="num text-xs font-bold text-primary">${e.altura.toFixed(1)} m</div></div>`).join("");
    const barras = [1, 2, 3].map((n) => `<div class="h-3 flex-1 rounded-full ${n <= corr.n ? corr.c : "bg-muted"}"></div>`).join("");
    return UI.card(`<select onchange="App.setMarePorto(this.value)" class="h-12 w-full rounded-xl border-2 border-input bg-card px-3 text-base font-bold">${opcoes}</select>
      <div class="-mx-1 mt-2 flex gap-1 overflow-x-auto px-1">${diasBtns}</div>
      <div class="mt-3 flex items-center justify-between"><span class="font-extrabold">${esc(t.porto)}</span>${UI.pill("info", icon("Moon", "h-3 w-3") + t.lua)}</div>
      <svg viewBox="0 0 320 100" class="mt-2 w-full text-primary"><path d="${wave} L320 100 L0 100Z" fill="currentColor" opacity="0.12" /><path d="${wave}" fill="none" stroke="currentColor" stroke-width="3" /></svg>
      <div class="grid grid-cols-4 gap-2 text-center">${eventos}</div>
      <div class="mt-4"><div class="flex gap-1">${barras}</div><div class="mt-1 text-sm font-bold">${corr.t}</div></div>`, "p-4");
  }

  const DS = {
    liberado: { t: "Liberado", tone: "success", dot: "bg-success" },
    atencao: { t: "Atenção / Tamanho mínimo", tone: "info", dot: "bg-secondary" },
    defeso: { t: "Em Defeso", tone: "warning", dot: "bg-accent" },
  };
  function defesoListHtml() {
    const q = ui.defesoQ.toLowerCase();
    return window.DATA.DEFESO.filter((d) => d.especie.toLowerCase().indexOf(q) >= 0).map((d) =>
      UI.card(`<div class="flex items-center justify-between gap-2"><span class="flex items-center gap-2 text-lg font-extrabold"><span class="h-3.5 w-3.5 rounded-full ${DS[d.status].dot}"></span>${esc(d.especie)}</span>${UI.pill(DS[d.status].tone, DS[d.status].t)}</div>
        <div class="mt-1 text-sm font-bold text-primary">${esc(d.periodo)}</div>
        <p class="mt-1 text-sm">${esc(d.regra)}</p>`, `p-4 ${d.status === "defeso" ? "border-2 border-accent" : ""}`)
    ).join("");
  }
  function servDefeso() {
    return `<input value="${esc(ui.defesoQ)}" oninput="App.filterDefeso(this.value)" placeholder="Qual peixe? (ex: mapará)" class="h-14 w-full rounded-2xl border-2 border-input bg-card px-4 text-lg font-semibold outline-none focus:border-primary" />
      <div id="defeso-list" class="space-y-4">${defesoListHtml()}</div>`;
  }

  function servTempo() {
    const C = window.DATA.CLIMA, lim = window.CONFIG.rajadaAlertaKmh;
    const maxRaj = Math.max.apply(null, C.horas.map((h) => h.rajada));
    const alerta = C.horas.find((h) => h.rajada >= lim);
    const Ic = { sol: "Sun", nuvem: "Cloud", chuva: "CloudRain" };
    const alertaHtml = alerta ? `<div class="flex items-start gap-3 rounded-2xl bg-accent p-4 text-accent-foreground">${icon("AlertTriangle", "h-6 w-6 shrink-0")}<div><div class="font-extrabold">Cautela pra barco pequeno</div><div class="text-sm">Rajadas de até ${maxRaj} km/h a partir das ${alerta.hora}.</div></div></div>` : "";
    const horas = C.horas.map((h) => { const ruim = h.rajada >= lim; return `<div class="rounded-xl p-2 ${ruim ? "bg-warning-soft" : "bg-info-soft"}">
        <div class="text-xs font-bold">${h.hora}</div>${icon(Ic[h.icone], "mx-auto my-1 h-5 w-5 text-primary")}
        <div class="num text-xs font-bold">${h.chuva}%</div><div class="num text-[10px] text-muted-foreground">${h.vento}/${h.rajada}</div></div>`; }).join("");
    return alertaHtml + UI.card(`<div class="flex items-center justify-between"><div><div class="num text-4xl font-extrabold">${C.temp}°C</div><div class="font-semibold text-muted-foreground">${esc(C.resumo)}</div></div>${icon("Sun", "h-12 w-12 text-accent")}</div>
      <div class="mt-4 grid grid-cols-5 gap-1 text-center">${horas}</div>
      <p class="mt-2 text-xs text-muted-foreground">% = chance de chuva · vento/rajada em km/h</p>`, "p-4");
  }

  function servDireitos() {
    const Ic = { rgp: "FileText", seguro: "Landmark", inss: "HeartPulse", capitania: "Waves" };
    const cards = window.DATA.DIREITOS.map((d) => {
      const ok = !!ui.direitosOk[d.id];
      const I = Ic[d.id] || "FileText";
      return UI.card(`<button onclick="App.toggleDireito('${d.id}')" class="flex w-full items-start gap-3 text-left">
        <span class="rounded-xl p-2 ${ok ? "bg-success text-success-foreground" : "bg-info-soft text-primary"}">${ok ? icon("CheckCircle2", "h-6 w-6") : icon(I, "h-6 w-6")}</span>
        <span class="flex-1"><span class="block font-extrabold">${esc(d.titulo)}</span><span class="block text-sm">${esc(d.texto)}</span>
          <span class="mt-1 block text-xs font-bold text-accent">${esc(d.prazo)}</span><span class="block text-xs text-muted-foreground">Onde: ${esc(d.onde)}</span></span>
      </button>`, "p-4");
    }).join("");
    return `<p class="text-sm font-semibold text-muted-foreground">Marque o que já está em dia:</p>${cards}`;
  }

  function servAvisos() {
    const Ic = { colonia: "Users", obra: "Wrench", saude: "HeartPulse", mutirao: "FileText", alerta: "AlertTriangle" };
    const avisos = window.DATA.AVISOS.map((a) => UI.card(`
      <span class="h-fit rounded-xl p-2 ${a.tipo === "alerta" ? "bg-accent text-accent-foreground" : "bg-info-soft text-primary"}">${icon(Ic[a.tipo], "h-5 w-5")}</span>
      <div class="flex-1"><div class="flex justify-between gap-2"><span class="font-extrabold">${esc(a.titulo)}</span><span class="text-xs text-muted-foreground">${esc(a.data)}</span></div><p class="text-sm">${esc(a.texto)}</p></div>`,
      `flex gap-3 p-4 ${a.tipo === "alerta" ? "border-2 border-accent" : ""}`)).join("");
    const ocs = getState().ocorrencias;
    const ocsHtml = (ocs.length ? `<h3 class="pt-2 font-extrabold">Ocorrências da comunidade</h3>` : "") +
      ocs.map((o) => UI.card(`<div class="font-bold">${esc(o.tipo)}</div><p class="text-sm">${esc(o.texto)}</p><div class="text-xs text-muted-foreground">${esc(o.por)} · ${esc(o.data)}</div>`, "p-3")).join("");
    return `<button onclick="App.openReportar()" class="${UI.btnCls("cta", true, "w-full")}">${icon("Megaphone", "h-5 w-5")}Reportar Ocorrência no Porto / Rio</button>${avisos}${ocsHtml}`;
  }

  // ================= CADASTROS =================
  const CAD_SECS = [
    { id: "peixes", label: "Peixes", icon: "Fish" },
    { id: "pessoas", label: "Pessoas", icon: "Users" },
    { id: "barcos", label: "Barcos", icon: "Ship" },
  ];
  const TIPOS_PESSOA = [
    { id: "atravessador", label: "Atravessador" },
    { id: "cliente", label: "Cliente Final" },
    { id: "fornecedor", label: "Fornecedor" },
    { id: "tripulante", label: "Tripulante" },
  ];
  const TITULO_PESSOA = { atravessador: "Atravessador", cliente: "Cliente Final", fornecedor: "Fornecedor", tripulante: "Tripulante" };

  function cadastros() {
    const nav = `<p class="text-sm font-semibold text-muted-foreground">O que você cadastrar aqui aparece na hora em todo o app: na hora de botar no gelo, no radar e na lista de encomendas.</p>
      <div class="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">${CAD_SECS.map((s) =>
        `<button onclick="App.setCadSec('${s.id}')" class="${UI.btnCls(ui.cadSec === s.id ? "primary" : "ghost", false, "shrink-0")}">${icon(s.icon, "h-4 w-4")}${s.label}</button>`
      ).join("")}</div>`;
    let body = "";
    if (ui.cadSec === "peixes") body = cadPeixes();
    else if (ui.cadSec === "pessoas") body = cadPessoas();
    else if (ui.cadSec === "barcos") body = cadBarcos();
    return nav + body;
  }

  function cadPeixes() {
    const s = getState();
    const emUso = (id) => s.lotes.some((l) => l.especieId === id) || s.encomendas.some((e) => e.especieId === id && e.status !== "cancelado");
    const lista = s.especies.map((e) => {
      const uso = emUso(e.id);
      const acao = uso ? UI.pill("info", "em uso")
        : `<button aria-label="Tirar ${esc(e.nome)} da lista" onclick="App.excluirEspecie('${e.id}')" class="rounded-full bg-muted p-2.5 text-accent">${icon("Trash2", "h-5 w-5")}</button>`;
      return UI.card(`<img src="${e.foto}" alt="${esc(e.nome)}" loading="lazy" class="h-16 w-16 shrink-0 rounded-xl object-cover" />
        <div class="min-w-0 flex-1"><div class="truncate text-base font-extrabold">${esc(e.nome)}</div>
          <div class="text-xs text-muted-foreground">${uso ? "em uso na caixa de gelo" : "livre pra entrar no gelo"}${e.por ? " · por " + esc(e.por) : ""}</div></div>${acao}`,
        "flex items-center gap-3 p-3");
    }).join("");
    return `<button onclick="App.openCadPeixe()" class="${UI.btnCls("cta", true, "w-full")}">${icon("Plus", "h-5 w-5")}Cadastrar Peixe</button>${lista}`;
  }

  function cadPessoas() {
    const lista = getState().pessoas.map((p) => UI.card(`
      <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-info-soft text-lg font-extrabold text-primary">${esc(p.nome.slice(0, 1))}</span>
      <div class="min-w-0 flex-1"><div class="truncate text-base font-extrabold">${esc(p.nome)}</div>
        <div class="num text-xs text-muted-foreground">${esc(p.whatsapp)}${p.por ? " · por " + esc(p.por) : ""}</div></div>
      ${UI.pill(p.tipo === "atravessador" ? "info" : p.tipo === "cliente" ? "success" : "muted", TITULO_PESSOA[p.tipo])}
      <button aria-label="Tirar ${esc(p.nome)} da lista" onclick="App.excluirPessoa('${p.id}')" class="rounded-full bg-muted p-2.5 text-accent">${icon("Trash2", "h-5 w-5")}</button>`,
      "flex items-center gap-3 p-3")).join("");
    return `<button onclick="App.openCadPessoa()" class="${UI.btnCls("cta", true, "w-full")}">${icon("Plus", "h-5 w-5")}Cadastrar Pessoa</button>${lista}`;
  }

  function cadBarcos() {
    const lista = getState().barcos.map((b) => UI.card(`
      <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-info-soft text-primary">${icon("Ship", "h-6 w-6")}</span>
      <div class="min-w-0 flex-1"><div class="truncate text-base font-extrabold">${esc(b.nome)}</div>
        <div class="text-xs text-muted-foreground">${esc(b.mestre)} · ${esc(b.porto)}${b.por ? " · por " + esc(b.por) : ""}</div></div>
      <button aria-label="Tirar ${esc(b.nome)} da lista" onclick="App.excluirBarco('${b.id}')" class="rounded-full bg-muted p-2.5 text-accent">${icon("Trash2", "h-5 w-5")}</button>`,
      "flex items-center gap-3 p-3")).join("");
    return `<button onclick="App.openCadBarco()" class="${UI.btnCls("cta", true, "w-full")}">${icon("Plus", "h-5 w-5")}Cadastrar Barco</button>${lista}`;
  }

  // ================= PESCADOR =================
  const TABS_PESC = [
    { id: "gelo", label: "Caixa de Gelo", icon: "Snowflake" },
    { id: "encomendas", label: "Encomendas", icon: "Ship" },
    { id: "caderninho", label: "Caderninho", icon: "BookOpen" },
    { id: "cadastros", label: "Cadastros", icon: "ClipboardList" },
    { id: "servicos", label: "Serviços", icon: "Landmark" },
  ];
  const STATUS_PESC = [{ id: "mar", label: "Em Alto-Mar" }, { id: "chegando", label: "Chegando no Porto" }, { id: "atracado", label: "Atracado / Vendendo" }];

  function viewPescador() {
    const tab = ui.tabs.pescador;
    const barco = getState().barcos.find((b) => b.id === MEU_BARCO);
    const titles = { gelo: "O que tem na Caixa de Gelo", encomendas: "Encomendas", caderninho: "Meu Caderninho (Dinheiro)", cadastros: "Cadastros da Casa", servicos: "Serviços Públicos" };
    let content = "";
    if (tab === "gelo") content = pescGelo();
    else if (tab === "encomendas") content = pescEncomendas();
    else if (tab === "caderninho") content = pescCaderninho();
    else if (tab === "cadastros") content = cadastros();
    else if (tab === "servicos") content = servicos();
    const fab = tab === "gelo" ? `<button onclick="App.openLancar()" class="${UI.btnCls("cta", true, "rounded-full")}">${icon("Plus", "h-6 w-6")}Botar Peixe no Gelo</button>` : "";
    return appShell({ perfil: "pescador", title: titles[tab], subtitle: `Meu Barco: ${barco.nome}`, tabs: TABS_PESC, tab, contentHtml: content, fabHtml: fab });
  }

  function pescGelo() {
    const s = getState();
    const barco = s.barcos.find((b) => b.id === MEU_BARCO);
    const lotes = s.lotes.filter((l) => l.barcoId === MEU_BARCO);
    const total = lotes.reduce((a, l) => a + l.kgTotal, 0);
    const livre = lotes.reduce((a, l) => a + kgLivre(l), 0);
    const statusBtns = STATUS_PESC.map((st) =>
      `<button onclick="App.setStatusBarco('${st.id}')" class="min-h-14 rounded-xl px-2 text-sm font-bold leading-tight ${barco.status === st.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}">${st.label}</button>`
    ).join("");
    const cardStatus = UI.card(`<div class="mb-2 flex items-center gap-2 px-1 text-sm font-bold text-muted-foreground">${icon("Anchor", "h-4 w-4")}Onde o barco tá?</div>
      <div class="grid grid-cols-3 gap-2">${statusBtns}</div>
      <p class="mt-2 px-1 text-sm font-semibold text-primary">${esc(barco.chegada)} · ${esc(barco.porto)}</p>`, "p-3");
    const stats = `<div class="grid grid-cols-2 gap-3">${UI.stat("Carga do Barco", kg(total))}${UI.stat("Livre pra vender", kg(livre), "success")}</div>`;
    const cards = lotes.map((l) => {
      const e = especie(l.especieId);
      const pct = l.kgTotal ? (l.kgReservado / l.kgTotal) * 100 : 0;
      const alerta = kgLivre(l) < l.kgTotal * 0.25 ? UI.pill("warning", "Pouco livre") : "";
      return UI.card(`<div class="flex">
          <img src="${e.foto}" alt="${esc(e.nome)}" loading="lazy" class="h-32 w-32 object-cover" />
          <div class="flex-1 p-3">
            <div class="flex items-start justify-between"><div class="text-lg font-extrabold leading-tight">${esc(e.nome)}</div>${alerta}</div>
            <div class="num text-3xl font-extrabold">${kg(l.kgTotal)}</div>
            <div class="num text-lg font-bold text-primary">${brl(l.precoKg)}/kg</div>
          </div></div>
        <div class="px-3 pb-3">
          <div class="h-3 overflow-hidden rounded-full bg-success-soft"><div class="h-full rounded-full bg-accent" style="width:${pct}%"></div></div>
          <div class="num mt-1 flex justify-between text-xs font-bold"><span class="text-accent">Reservado ${kg(l.kgReservado)}</span><span class="text-success">Livre ${kg(kgLivre(l))}</span></div>
          <button onclick="App.openEditLote('${l.id}')" class="${UI.btnCls("outline", true, "mt-3 w-full")}">${icon("Pencil", "h-5 w-5")}Atualizar Peso / Preço</button>
        </div>`, "overflow-hidden");
    }).join("");
    return servicosDestaque() + cardStatus + stats + cards;
  }

  const LABEL_ENC = { enviado: "Nova", aceito: "Aceita", separado: "Separada", entregue: "Entregue", cancelado: "Cancelada" };
  function pescEncomendas() {
    const encs = getState().encomendas.filter((e) => e.barcoId === MEU_BARCO);
    return encs.map((e) => {
      const nome = especie(e.especieId).nome;
      const topo = `<div class="flex items-start justify-between gap-2">
          <div><div class="text-lg font-extrabold">${esc(e.comprador)}</div>
            <div class="mt-1 flex gap-1">${UI.pill(e.tipo === "atravessador" ? "info" : "success", e.tipo === "atravessador" ? "Atravessador" : "Cliente Final")}${UI.pill(e.status === "enviado" || e.status === "cancelado" ? "warning" : e.status === "entregue" ? "success" : "muted", LABEL_ENC[e.status])}</div></div>
          <span class="text-xs font-bold text-muted-foreground">${esc(e.criadoEm)}</span></div>
        <div class="mt-3 flex items-end justify-between">
          <div class="font-semibold">${esc(nome)}${e.corte ? " · " + esc(e.corte) : ""}<div class="num text-2xl font-extrabold">${kg(e.kg)}</div></div>
          <div class="num text-2xl font-extrabold text-success">${brl(e.kg * e.precoKg)}</div></div>
        ${e.por ? `<div class="mt-1 text-xs text-muted-foreground">Última mudança por ${esc(e.por)}</div>` : ""}`;
      let acoes = "";
      if (e.status !== "cancelado") {
        const wa = UI.waLink(e.whatsapp, `Olá ${e.comprador}, sobre sua encomenda de ${e.kg} kg de ${nome}`);
        acoes = `<div class="mt-3 grid grid-cols-4 gap-2">
            <button onclick="App.statusEnc('${e.id}','aceito')" ${e.status !== "enviado" ? "disabled" : ""} class="${UI.btnCls(e.status === "enviado" ? "cta" : "ghost")}">Aceitar</button>
            <button onclick="App.statusEnc('${e.id}','separado')" ${e.status !== "aceito" ? "disabled" : ""} class="${UI.btnCls(e.status === "aceito" ? "secondary" : "ghost")}">Separado</button>
            <button onclick="App.statusEnc('${e.id}','entregue')" ${e.status !== "separado" ? "disabled" : ""} class="${UI.btnCls(e.status === "separado" ? "success" : "ghost")}">Entregue</button>
            <a href="${wa}" target="_blank" rel="noreferrer" aria-label="WhatsApp" class="inline-flex min-h-11 items-center justify-center rounded-2xl bg-success text-success-foreground">${icon("MessageCircle", "h-5 w-5")}</a>
          </div>
          <button onclick="App.openCancelarEnc('${e.id}')" class="mt-3 w-full text-sm font-bold text-accent underline">Cancelar encomenda</button>`;
      }
      return UI.card(topo + acoes, `p-4 ${e.status === "cancelado" ? "opacity-60" : ""}`);
    }).join("");
  }

  function pescCaderninho() {
    const ls = getState().lancamentos;
    const r = CG.resumoCaderninho(ls);
    const cor = (t) => (t === "saida" ? "text-destructive" : t === "fiado" ? "text-accent" : t === "estorno" ? "text-muted-foreground line-through" : "text-success");
    const header = UI.card(`<div class="text-sm font-bold opacity-85">Total vendido na viagem</div><div class="num text-4xl font-extrabold">${brl(r.vendido)}</div>`, "bg-sea p-4 text-primary-foreground");
    const stats = `<div class="grid grid-cols-2 gap-3">${UI.stat("Já recebido", brl(r.recebido), "success")}${UI.stat("Falta receber (fiado)", brl(r.fiado), "warning")}</div>`;
    const botoes = `<div class="grid grid-cols-2 gap-3">
      <button onclick="App.openAnotar('saida')" class="${UI.btnCls("outline", true)}">${icon("Plus", "h-5 w-5")}Anotar Gasto</button>
      <button onclick="App.openAnotar('entrada')" class="${UI.btnCls("success", true)}">${icon("Plus", "h-5 w-5")}Anotar Recebimento</button></div>`;
    const linhas = ls.map((l) => {
      const extra = l.tipo === "fiado"
        ? `<div class="mt-2 grid grid-cols-2 gap-2">
            <button onclick="App.receberTudo('${l.id}')" class="${UI.btnCls("success")}">Recebi Tudo</button>
            <button onclick="App.openReceberParte('${l.id}')" class="${UI.btnCls("outline")}">Recebi uma Parte</button></div>`
        : "";
      const sinal = l.tipo === "saida" ? "-" : l.tipo === "estorno" ? "" : "+";
      return `<div class="p-3"><div class="flex items-center justify-between gap-2">
          <div><div class="font-bold">${esc(l.descricao)}</div><div class="text-xs text-muted-foreground">${esc(l.data)}${l.tipo === "fiado" ? " · falta receber" : ""}${l.por ? " · por " + esc(l.por) : ""}</div></div>
          <div class="num shrink-0 font-extrabold ${cor(l.tipo)}">${sinal}${brl(l.valor)}</div></div>${extra}</div>`;
    }).join("");
    return header + stats + botoes + UI.card(linhas, "divide-y");
  }

  // ================= ATRAVESSADOR =================
  const TABS_ATRAV = [
    { id: "radar", label: "Barcos & Ofertas", icon: "Radar" },
    { id: "compras", label: "Minhas Compras", icon: "ShoppingCart" },
    { id: "revenda", label: "Revenda", icon: "Tag" },
    { id: "servicos", label: "Serviços", icon: "Landmark" },
  ];
  const STATUS_TXT = { mar: "Em alto-mar", chegando: "Chegando", atracado: "Atracado" };
  const ST_COMPRA = { enviado: ["Aguardando mestre", "warning"], aceito: ["Confirmado", "info"], separado: ["Pronto p/ retirar", "success"], entregue: ["Retirado", "muted"], cancelado: ["Cancelado", "warning"] };

  function viewAtravessador() {
    const tab = ui.tabs.atravessador;
    const titles = { radar: "Radar de Barcos", compras: "Minhas Compras", revenda: "Painel de Revenda", servicos: "Serviços Públicos" };
    let content = "";
    if (tab === "radar") content = atrvRadar();
    else if (tab === "compras") content = atrvCompras();
    else if (tab === "revenda") content = atrvRevenda();
    else if (tab === "servicos") content = servicos();
    return appShell({ perfil: "atravessador", title: titles[tab], subtitle: EU_ATRAV.nome, tabs: TABS_ATRAV, tab, contentHtml: content });
  }

  function loteRow(l, barcoNome) {
    const e = especie(l.especieId);
    return `<div class="flex items-center gap-3 rounded-xl bg-muted p-2">
      <img src="${e.foto}" alt="${esc(e.nome)}" loading="lazy" class="h-14 w-14 rounded-lg object-cover" />
      <div class="flex-1"><div class="font-bold leading-tight">${esc(e.nome)}</div>${barcoNome ? `<div class="text-xs text-muted-foreground">${esc(barcoNome)}</div>` : ""}<div class="num text-sm font-bold"><span class="text-secondary">${brl(l.precoKg)}/kg</span> · ${kg(kgLivre(l))}</div></div>
      <button onclick="App.openReservar('${l.id}')" class="${UI.btnCls("cta")}">Reservar</button></div>`;
  }
  function atrvRadar() {
    const s = getState();
    const especies = s.especies;
    let lista = s.lotes.filter((l) => (!ui.radar.esp || l.especieId === ui.radar.esp) && kgLivre(l) > 0);
    if (ui.radar.barato) lista = lista.slice().sort((a, b) => a.precoKg - b.precoKg);
    const chips = `<div class="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
      <button onclick="App.setRadarEsp('')" class="${UI.btnCls(!ui.radar.esp ? "primary" : "ghost")}">Todos</button>
      ${especies.map((e) => `<button onclick="App.setRadarEsp('${e.id}')" class="${UI.btnCls(ui.radar.esp === e.id ? "primary" : "ghost", false, "shrink-0")}">${esc(e.nome)}</button>`).join("")}</div>`;
    const ordenar = `<button onclick="App.toggleBarato()" class="${UI.btnCls(ui.radar.barato ? "secondary" : "outline", false, "w-full")}">${icon("ArrowDownUp", "h-4 w-4")}${ui.radar.barato ? "Ordenado: menor preço/kg" : "Ordenar por menor preço/kg"}</button>`;
    let body;
    if (!ui.radar.barato) {
      body = s.barcos.map((b) => {
        const ls = lista.filter((l) => l.barcoId === b.id);
        if (!ls.length) return "";
        return UI.card(`<div class="flex items-start justify-between"><div><div class="text-lg font-extrabold">${esc(b.nome)}</div><div class="text-sm text-muted-foreground">${esc(b.mestre)} · ${esc(b.porto)}</div></div>${UI.pill(b.status === "atracado" ? "success" : b.status === "chegando" ? "warning" : "info", STATUS_TXT[b.status])}</div>
          <div class="mt-1 text-sm font-bold text-secondary">${esc(b.chegada)} · ${kg(ls.reduce((a, l) => a + kgLivre(l), 0))} livres</div>
          <div class="mt-3 space-y-2">${ls.map((l) => loteRow(l)).join("")}</div>`, "p-4");
      }).join("");
    } else {
      body = UI.card(lista.map((l) => loteRow(l, s.barcos.find((b) => b.id === l.barcoId).nome)).join(""), "space-y-2 p-3");
    }
    return servicosDestaque() + chips + ordenar + body;
  }

  function atrvCompras() {
    const s = getState();
    const encs = s.encomendas.filter((e) => e.comprador === EU_ATRAV.nome);
    const total = encs.reduce((a, e) => a + e.kg * e.precoKg, 0);
    const stats = `<div class="grid grid-cols-2 gap-3">${UI.stat("Cargas", kg(encs.reduce((a, e) => a + e.kg, 0)))}${UI.stat("Valor total", brl(total), "warning")}</div>`;
    const cards = encs.map((e) => {
      const st = ST_COMPRA[e.status];
      const b = s.barcos.find((x) => x.id === e.barcoId);
      return UI.card(`<img src="${especie(e.especieId).foto}" alt="" loading="lazy" class="h-16 w-16 rounded-xl object-cover" />
        <div class="flex-1"><div class="font-extrabold">${esc(especie(e.especieId).nome)} · ${kg(e.kg)}</div><div class="text-sm text-muted-foreground">${esc(b.nome)} · ${esc(b.porto)}</div><div class="mt-1">${UI.pill(st[1], st[0])}</div></div>
        <div class="num font-extrabold">${brl(e.kg * e.precoKg)}</div>`, "flex items-center gap-3 p-3");
    }).join("");
    return stats + cards;
  }

  function atrvRevenda() {
    const s = getState();
    const encs = s.encomendas.filter((e) => e.comprador === EU_ATRAV.nome);
    const revs = s.revendas;
    const cards = encs.map((e) => {
      const r = revs.find((x) => x.encomendaId === e.id);
      const info = r ? `<div class="mt-1">${UI.pill("success", `Anunciado p/ ${esc(r.cliente)} a ${brl(precoRevenda(e.precoKg, r.margem))}/kg`)}</div>` : "";
      const botao = !r ? `<button onclick="App.openRevender('${e.id}')" class="${UI.btnCls("secondary")}">Revender</button>` : "";
      return UI.card(`<div><div class="font-extrabold">${esc(especie(e.especieId).nome)} · ${kg(e.kg)}</div><div class="num text-sm text-muted-foreground">Custo ${brl(e.precoKg)}/kg</div>${info}</div>${botao}`, "flex items-center justify-between p-3");
    }).join("");
    return `<p class="text-sm font-semibold text-muted-foreground">Escolha um lote comprado e defina sua margem:</p>${cards}`;
  }

  // ================= CLIENTE =================
  const TABS_CLI = [
    { id: "vitrine", label: "Peixes Frescos", icon: "Fish" },
    { id: "encomendas", label: "Minhas Encomendas", icon: "Package" },
    { id: "barcos", label: "Barcos", icon: "Ship" },
    { id: "servicos", label: "Serviços", icon: "Landmark" },
  ];
  const PASSOS_CLI = [
    { s: "enviado", t: "Pedido Enviado" }, { s: "aceito", t: "Pescador Confirmou" }, { s: "separado", t: "Separado no Porto" }, { s: "entregue", t: "Pronto p/ Retirada/Entrega" },
  ];

  function viewCliente() {
    const tab = ui.tabs.cliente;
    const titles = { vitrine: "Chegou hoje no porto", encomendas: "Minhas Encomendas", barcos: "Barcos", servicos: "Serviços Públicos" };
    let content = "";
    if (tab === "vitrine") content = cliVitrine();
    else if (tab === "encomendas") content = cliEncomendas();
    else if (tab === "barcos") content = cliBarcos();
    else if (tab === "servicos") content = servicos();
    const fab = tab === "vitrine" && ui.cart.length ? `<button onclick="App.openCarrinho()" class="${UI.btnCls("cta", true, "rounded-full")}">${icon("ShoppingBag", "h-5 w-5")}Encomendar (${ui.cart.length})</button>` : "";
    return appShell({ perfil: "cliente", title: titles[tab], subtitle: `Olá, ${EU_CLIENTE.nome}`, tabs: TABS_CLI, tab, contentHtml: content, fabHtml: fab });
  }

  function cliVitrine() {
    const s = getState();
    const lotes = s.lotes.filter((l) => kgLivre(l) > 0 && (s.barcos.find((b) => b.id === l.barcoId) || {}).status !== "mar");
    const cards = lotes.map((l) => {
      const e = especie(l.especieId);
      const b = s.barcos.find((x) => x.id === l.barcoId);
      const q = ui.vitrine.qtd[l.id] != null ? ui.vitrine.qtd[l.id] : 1;
      const c = ui.vitrine.cortes[l.id] || "Inteiro";
      const cliente = window.precoVitrine(l.precoKg);
      const cortesBtns = CORTES.map((x) => `<button onclick="App.setCorte('${l.id}','${x}')" class="${UI.btnCls(c === x ? "primary" : "ghost")}">${x}</button>`).join("");
      return UI.card(`<div class="relative"><img src="${e.foto}" alt="${esc(e.nome)}" loading="lazy" class="h-44 w-full object-cover" />
          ${b.status === "atracado" ? `<span class="absolute left-3 top-3 rounded-full bg-success px-3 py-1 text-xs font-extrabold text-success-foreground">Chegou Hoje</span>` : ""}</div>
        <div class="p-4">
          <div class="flex items-start justify-between"><div><div class="text-xl font-extrabold">${esc(e.nome)}</div><div class="text-sm text-muted-foreground">${esc(b.nome)} · ${esc(b.mestre)}</div></div>
            <div class="num text-right text-2xl font-extrabold text-secondary">${brl(cliente)}<div class="text-xs text-muted-foreground">por kg</div></div></div>
          <div class="mt-3 grid grid-cols-3 gap-2">${cortesBtns}</div>
          <div class="mt-3 flex items-center gap-3">
            <div class="flex items-center rounded-2xl bg-muted">
              <button aria-label="Menos" class="p-3" onclick="App.vitrineQtd('${l.id}',-1)">${icon("Minus", "h-5 w-5")}</button>
              <span class="num w-14 text-center text-xl font-extrabold">${q} kg</span>
              <button aria-label="Mais" class="p-3" onclick="App.vitrineQtd('${l.id}',1)">${icon("Plus", "h-5 w-5")}</button>
            </div>
            <button onclick="App.addSacola('${l.id}')" class="${UI.btnCls("cta", true, "flex-1")}">Pôr na sacola</button>
          </div></div>`, "overflow-hidden");
    }).join("");
    return `<div class="space-y-4">${servicosDestaque()}${cards}</div>`;
  }

  function cliEncomendas() {
    const s = getState();
    const encs = s.encomendas.filter((e) => e.comprador === EU_CLIENTE.nome);
    if (!encs.length) return `<p class="py-10 text-center font-semibold text-muted-foreground">Nenhuma encomenda ainda.</p>`;
    return encs.map((e) => {
      const at = PASSOS_CLI.findIndex((p) => p.s === e.status);
      if (e.status === "cancelado") return UI.card(`<div class="font-extrabold">${esc(especie(e.especieId).nome)} · ${kg(e.kg)}</div>${UI.pill("warning", "Cancelada pelo pescador")}`, "p-4 opacity-70");
      const passos = PASSOS_CLI.map((p, i) => `<li class="flex items-center gap-3">
        <span class="flex h-8 w-8 items-center justify-center rounded-full ${i <= at ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground"}">${i <= at ? icon("Check", "h-4 w-4") : i + 1}</span>
        <span class="font-bold ${i <= at ? "text-foreground" : "text-muted-foreground"}">${p.t}</span></li>`).join("");
      return UI.card(`<div class="flex justify-between"><div class="font-extrabold">${esc(especie(e.especieId).nome)} · ${esc(e.corte || "")} · ${kg(e.kg)}</div>${UI.pill("info", e.entrega === "entrega" ? "Entrega" : "Retirada")}</div>
        <div class="text-sm text-muted-foreground">${esc((s.barcos.find((b) => b.id === e.barcoId) || {}).nome || "")}</div>
        <ol class="mt-4 space-y-3">${passos}</ol>`, "p-4");
    }).join("");
  }

  function cliBarcos() {
    const s = getState();
    return s.barcos.map((b) => UI.card(`<div class="flex justify-between"><div class="text-lg font-extrabold">${esc(b.nome)}</div>${UI.pill(b.status === "atracado" ? "success" : b.status === "chegando" ? "warning" : "info", b.status === "atracado" ? "No porto" : b.status === "chegando" ? "Chegando" : "No mar")}</div>
      <div class="text-sm text-muted-foreground">${esc(b.mestre)} · ${esc(b.porto)}</div>
      <div class="mt-2 text-sm font-bold text-secondary">${esc(b.chegada)}</div>
      <div class="mt-2 flex flex-wrap gap-1">${s.lotes.filter((l) => l.barcoId === b.id).map((l) => UI.pill("muted", esc(especie(l.especieId).nome))).join("")}</div>`, "p-4")).join("");
  }

  // ================= RENDER / ROUTER =================
  function render() {
    const app = document.getElementById("app");
    const perfil = currentPerfil();
    if (!perfil) { app.innerHTML = viewLogin(); return; }
    // Demo: quem chega direto pelo link entra com o usuário de exemplo do perfil.
    if (!getSessao()) { setSessao(window.DEMO_USERS[perfil]); return; } // setSessao dispara novo render
    if (perfil === "pescador") app.innerHTML = viewPescador();
    else if (perfil === "atravessador") app.innerHTML = viewAtravessador();
    else if (perfil === "cliente") app.innerHTML = viewCliente();
  }

  // ================= AÇÕES (App.*) =================
  const el = (id) => document.getElementById(id);

  const App = {
    // navegação
    go(hash) { location.hash = hash; },
    gotoPerfil(perfil) { setSessao(window.DEMO_USERS[perfil]); location.hash = "#/" + perfil; },
    setTab(perfil, id) { ui.tabs[perfil] = id; render(); },
    gotoServicos() { const p = currentPerfil(); if (p) { ui.tabs[p] = "servicos"; render(); } },
    logout() { setSessao(null); location.hash = "#/"; },

    // login
    loginEscolherDemo(p) { const u = window.DEMO_USERS[p]; ui.login.perfil = p; ui.login.tel = soDigitos(u.telefone); ui.login.pin = "1234"; render(); },
    loginToggleDemo() { try { localStorage.setItem("cg_demo_oculto", ui.login.demo ? "1" : "0"); } catch (e) {} ui.login.demo = !ui.login.demo; render(); },
    loginSetCampo(c) { ui.login.campo = c; render(); },
    loginTecla(d) {
      const l = ui.login;
      if (l.campo === "tel") { if (l.tel.length < 11) l.tel += d; if (l.tel.length === 11) l.campo = "pin"; }
      else if (l.pin.length < 4) l.pin += d;
      render();
    },
    loginApagar() { const l = ui.login; if (l.campo === "tel") l.tel = l.tel.slice(0, -1); else l.pin = l.pin.slice(0, -1); render(); },
    loginEntrar() {
      const l = ui.login;
      const conhecido = Object.values(window.DEMO_USERS).find((u) => soDigitos(u.telefone) === l.tel);
      const p = conhecido ? conhecido.perfil : l.perfil;
      const ok = UI.run(() => CG.login(l.tel, l.pin));
      if (!ok) return;
      const base = window.DEMO_USERS[p];
      setSessao(Object.assign({}, base, { telefone: formatTel(l.tel) }, conhecido ? {} : { nome: formatTel(l.tel) }));
      location.hash = "#/" + p;
    },

    // serviços
    setServSec(id) { ui.servSec = id; render(); },
    setMarePorto(v) { ui.mare.porto = v; render(); },
    setMareDia(i) { ui.mare.dia = i; render(); },
    filterDefeso(v) { ui.defesoQ = v; const list = el("defeso-list"); if (list) list.innerHTML = defesoListHtml(); },
    toggleDireito(id) { ui.direitosOk[id] = !ui.direitosOk[id]; render(); },
    openReportar() {
      const TIPOS = ["Falta de gelo no trapiche", "Assoreamento / obstáculo", "Água / luz no porto", "Fiscalização / aviso"];
      let tipo = TIPOS[0];
      const body = document.createElement("div");
      body.innerHTML = `<div class="grid grid-cols-2 gap-2" id="oc-tipos">${TIPOS.map((t, i) => `<button data-t="${i}" class="${UI.btnCls(i === 0 ? "primary" : "ghost", false, "h-auto py-3")}">${t}</button>`).join("")}</div>
        <textarea id="oc-txt" placeholder="Conte rapidinho o que aconteceu" rows="3" class="mt-3 w-full rounded-2xl border-2 border-input p-4 text-base outline-none focus:border-primary"></textarea>
        <button id="oc-save" class="${UI.btnCls("cta", true, "mt-3 w-full")}">${icon("Send", "h-5 w-5")}Enviar</button>`;
      const sheet = UI.openSheet("Reportar ocorrência", body);
      body.querySelectorAll("#oc-tipos button").forEach((btn) => btn.addEventListener("click", () => {
        tipo = TIPOS[Number(btn.dataset.t)];
        body.querySelectorAll("#oc-tipos button").forEach((b, i) => { b.className = UI.btnCls(TIPOS[i] === tipo ? "primary" : "ghost", false, "h-auto py-3"); });
      }));
      body.querySelector("#oc-save").addEventListener("click", () => {
        const txt = el("oc-txt").value;
        if (UI.run(() => CG.reportarOcorrencia(tipo, txt || tipo), "Obrigado! Ocorrência enviada.")) sheet.close();
      });
    },

    // pescador — caixa de gelo
    setStatusBarco(id) {
      const label = STATUS_PESC.find((x) => x.id === id).label;
      UI.run(() => CG.atualizarStatusBarco(MEU_BARCO, id), "Status: " + label);
    },
    openLancar() {
      const especies = getState().especies;
      let sel = null;
      const body = document.createElement("div");
      body.innerHTML = `<div class="grid grid-cols-3 gap-2" id="lp-grid">${especies.map((e) =>
        `<button data-id="${e.id}" class="overflow-hidden rounded-xl border-4 border-transparent text-xs font-bold"><img src="${e.foto}" alt="${esc(e.nome)}" loading="lazy" class="h-20 w-full object-cover" /><div class="bg-muted py-1">${esc(e.nome)}</div></button>`
      ).join("")}</div>
      <div class="mt-4 space-y-3">${UI.numField("lp-kg", "Quantos quilos?", "kg")}${UI.numField("lp-p", "Preço do quilo", "R$/kg")}
        <button id="lp-save" disabled class="${UI.btnCls("cta", true, "w-full")}">${icon("Check", "h-5 w-5")}Salvar na Caixa de Gelo</button></div>`;
      const sheet = UI.openSheet("Botar Peixe no Gelo", body);
      const upd = () => { el("lp-save").disabled = !(sel && num(el("lp-kg").value) > 0 && num(el("lp-p").value) > 0); };
      body.querySelectorAll("#lp-grid button").forEach((b) => b.addEventListener("click", () => {
        sel = b.dataset.id;
        body.querySelectorAll("#lp-grid button").forEach((x) => { x.className = "overflow-hidden rounded-xl border-4 " + (x.dataset.id === sel ? "border-accent" : "border-transparent") + " text-xs font-bold"; });
        upd();
      }));
      body.querySelector("#lp-kg").addEventListener("input", upd);
      body.querySelector("#lp-p").addEventListener("input", upd);
      body.querySelector("#lp-save").addEventListener("click", () => {
        if (UI.run(() => CG.lancarPeixe(MEU_BARCO, sel, num(el("lp-kg").value), num(el("lp-p").value)), especie(sel).nome + " no gelo!")) sheet.close();
      });
    },
    openEditLote(id) {
      const l = getState().lotes.find((x) => x.id === id);
      if (!l) return;
      const body = document.createElement("div");
      body.innerHTML = `<div class="space-y-3">${UI.numField("ed-k", "Peso total na caixa de gelo", "kg", l.kgTotal)}
        <p id="ed-note" class="text-sm font-bold text-muted-foreground">Já reservado: ${kg(l.kgReservado)} — não dá pra baixar disso.</p>
        ${UI.numField("ed-p", "Preço por kg", "R$/kg", l.precoKg)}
        <button id="ed-save" class="${UI.btnCls("cta", true, "w-full")}">${icon("Check", "h-5 w-5")}Salvar</button></div>`;
      const sheet = UI.openSheet("Atualizar " + especie(l.especieId).nome, body);
      const upd = () => {
        const abaixo = num(el("ed-k").value) < l.kgReservado;
        el("ed-note").className = "text-sm font-bold " + (abaixo ? "text-accent" : "text-muted-foreground");
        el("ed-save").disabled = abaixo;
      };
      body.querySelector("#ed-k").addEventListener("input", upd);
      body.querySelector("#ed-save").addEventListener("click", () => {
        if (UI.run(() => CG.atualizarLote(id, num(el("ed-k").value), num(el("ed-p").value)), "Atualizado!")) sheet.close();
      });
    },

    // pescador — encomendas
    statusEnc(id, status) {
      const msg = status === "entregue" ? "Anotado no caderninho como fiado" : undefined;
      UI.run(() => CG.mudarStatusEncomenda(id, status), msg);
    },
    openCancelarEnc(id) {
      const e = getState().encomendas.find((x) => x.id === id);
      if (!e) return;
      const body = document.createElement("div");
      body.innerHTML = `<p class="font-semibold">${kg(e.kg)} de ${esc(especie(e.especieId).nome)} de ${esc(e.comprador)} voltam pro saldo livre.${e.status === "entregue" ? " O fiado no caderninho será estornado." : ""}</p>
        <div class="mt-4 grid grid-cols-2 gap-2">
          <button id="c-voltar" class="${UI.btnCls("ghost", true)}">Voltar</button>
          <button id="c-ok" class="${UI.btnCls("cta", true)}">${icon("X", "h-5 w-5")}Cancelar</button></div>`;
      const sheet = UI.openSheet("Cancelar encomenda?", body);
      body.querySelector("#c-voltar").addEventListener("click", () => sheet.close());
      body.querySelector("#c-ok").addEventListener("click", () => { if (UI.run(() => CG.cancelarEncomenda(id), "Encomenda cancelada")) sheet.close(); });
    },

    // pescador — caderninho
    openAnotar(modo) {
      const chips = ["Gelo", "Rancho", "Combustível", "Isca"];
      const body = document.createElement("div");
      body.innerHTML = `${modo === "saida" ? `<div class="mb-3 flex flex-wrap gap-2" id="an-chips">${chips.map((g) => `<button data-g="${g}" class="${UI.btnCls("ghost")}">${g}</button>`).join("")}</div>` : ""}
        <input id="an-desc" placeholder="${modo === "saida" ? "Com o quê?" : "De quem?"}" class="mb-3 h-14 w-full rounded-2xl border-2 border-input px-4 text-lg font-semibold outline-none focus:border-primary" />
        ${UI.numField("an-val", "Valor", "R$")}
        <button id="an-save" disabled class="${UI.btnCls("cta", true, "mt-4 w-full")}">${icon("Check", "h-5 w-5")}Anotar</button>`;
      const sheet = UI.openSheet(modo === "saida" ? "Anotar Gasto" : "Anotar Recebimento", body);
      const upd = () => { el("an-save").disabled = !(el("an-desc").value.trim() && num(el("an-val").value) > 0); };
      if (modo === "saida") body.querySelectorAll("#an-chips button").forEach((b) => b.addEventListener("click", () => {
        el("an-desc").value = b.dataset.g;
        body.querySelectorAll("#an-chips button").forEach((x) => { x.className = UI.btnCls(x.dataset.g === b.dataset.g ? "secondary" : "ghost"); });
        upd();
      }));
      body.querySelector("#an-desc").addEventListener("input", upd);
      body.querySelector("#an-val").addEventListener("input", upd);
      body.querySelector("#an-save").addEventListener("click", () => {
        if (UI.run(() => CG.anotar({ descricao: el("an-desc").value, valor: num(el("an-val").value), tipo: modo }), "Anotado!")) sheet.close();
      });
    },
    receberTudo(id) { UI.run(() => CG.receberFiado(id), "Recebido!"); },
    openReceberParte(id) {
      const f = getState().lancamentos.find((l) => l.id === id);
      if (!f) return;
      const body = document.createElement("div");
      body.innerHTML = `<p class="mb-3 font-semibold">${esc(f.descricao)}<br /><span class="text-accent">Falta receber ${brl(f.valor)}</span></p>
        ${UI.numField("rp-v", "Quanto recebeu agora?", "R$")}
        <p id="rp-note" class="num mt-2 text-sm font-bold"></p>
        <button id="rp-save" disabled class="${UI.btnCls("cta", true, "mt-4 w-full")}">${icon("Check", "h-5 w-5")}Dar baixa</button>`;
      const sheet = UI.openSheet("Recebi uma parte", body);
      const upd = () => {
        const v = num(el("rp-v").value);
        el("rp-note").textContent = v > 0 && v <= f.valor ? `Vai ficar faltando ${brl(f.valor - v)}` : "";
        el("rp-save").disabled = !(v > 0) || v > f.valor;
      };
      body.querySelector("#rp-v").addEventListener("input", upd);
      body.querySelector("#rp-save").addEventListener("click", () => {
        if (UI.run(() => CG.receberFiado(id, num(el("rp-v").value)), "Baixa feita!")) sheet.close();
      });
    },

    // atravessador
    setRadarEsp(id) { ui.radar.esp = id || null; render(); },
    toggleBarato() { ui.radar.barato = !ui.radar.barato; render(); },
    openReservar(id) {
      const l = getState().lotes.find((x) => x.id === id);
      if (!l) return;
      const body = document.createElement("div");
      body.innerHTML = `<p class="mb-3 font-semibold">${esc(especie(l.especieId).nome)} · ${brl(l.precoKg)}/kg · <span class="text-success">${kg(kgLivre(l))} livres</span></p>
        ${UI.numField("rs-q", "Quantos kg?", "kg")}
        <div id="rs-total" class="num mt-3 text-right text-2xl font-extrabold">${brl(0)}</div>
        <button id="rs-save" disabled class="${UI.btnCls("cta", true, "mt-3 w-full")}">${icon("Check", "h-5 w-5")}Reservar</button>`;
      const sheet = UI.openSheet("Reservar Lote", body);
      const upd = () => { const q = num(el("rs-q").value); el("rs-total").textContent = brl(q * l.precoKg); el("rs-save").disabled = !(q > 0); };
      body.querySelector("#rs-q").addEventListener("input", upd);
      body.querySelector("#rs-save").addEventListener("click", () => {
        const q = num(el("rs-q").value);
        if (UI.run(() => CG.criarEncomenda({ loteId: l.id, comprador: EU_ATRAV.nome, tipo: "atravessador", whatsapp: EU_ATRAV.whatsapp, kg: q }), "Lote reservado! O mestre vai confirmar.")) sheet.close();
      });
    },
    openRevender(id) {
      const enc = getState().encomendas.find((x) => x.id === id);
      if (!enc) return;
      const pessoas = getState().pessoas.filter((p) => p.tipo === "cliente" || p.tipo === "atravessador").slice(0, 5);
      let cli = "";
      const body = document.createElement("div");
      body.innerHTML = `<div class="mb-2 flex flex-wrap gap-2" id="rv-pessoas">${pessoas.map((p) => `<button data-n="${esc(p.nome)}" class="${UI.btnCls("ghost", false, "h-auto py-2 text-xs")}">${esc(p.nome)}</button>`).join("")}</div>
        <input id="rv-cli" placeholder="Pra quem? (peixaria, restaurante...)" class="mb-3 h-14 w-full rounded-2xl border-2 border-input px-4 text-lg font-semibold outline-none focus:border-secondary" />
        ${UI.numField("rv-m", "Sua margem", "%", 30)}
        <div class="mt-2 flex gap-2" id="rv-quick">${[15, 25, 35, 50].map((x) => `<button data-m="${x}" class="${UI.btnCls("ghost", false, "flex-1")}">${x}%</button>`).join("")}</div>
        <div class="mt-4 grid grid-cols-2 gap-3" id="rv-stats"></div>
        <button id="rv-save" disabled class="${UI.btnCls("cta", true, "mt-4 w-full")}">${icon("Check", "h-5 w-5")}Fechar Venda</button>`;
      const sheet = UI.openSheet("Repassar lote", body);
      const upd = () => {
        const m = num(el("rv-m").value);
        const pv = precoRevenda(enc.precoKg, m);
        const lucro = (pv - enc.precoKg) * enc.kg;
        el("rv-stats").innerHTML = UI.stat("Preço de venda", brl(pv) + "/kg") + UI.stat("Seu lucro", brl(lucro), "success");
        el("rv-save").disabled = !cli;
        const mStr = String(m);
        body.querySelectorAll("#rv-quick button").forEach((b) => { b.className = UI.btnCls(b.dataset.m === mStr ? "primary" : "ghost", false, "flex-1"); });
        body.querySelectorAll("#rv-pessoas button").forEach((b) => { b.className = UI.btnCls(b.dataset.n === cli ? "primary" : "ghost", false, "h-auto py-2 text-xs"); });
      };
      body.querySelectorAll("#rv-pessoas button").forEach((b) => b.addEventListener("click", () => { cli = b.dataset.n; el("rv-cli").value = cli; upd(); }));
      body.querySelectorAll("#rv-quick button").forEach((b) => b.addEventListener("click", () => { el("rv-m").value = b.dataset.m; upd(); }));
      body.querySelector("#rv-cli").addEventListener("input", (e) => { cli = e.target.value; upd(); });
      body.querySelector("#rv-m").addEventListener("input", upd);
      body.querySelector("#rv-save").addEventListener("click", () => {
        if (UI.run(() => CG.anunciarRevenda(enc.id, cli, num(el("rv-m").value)), "Revenda anotada!")) sheet.close();
      });
      upd();
    },

    // cliente — vitrine / carrinho
    setCorte(id, c) { ui.vitrine.cortes[id] = c; render(); },
    vitrineQtd(id, delta) {
      const l = getState().lotes.find((x) => x.id === id);
      const q = ui.vitrine.qtd[id] != null ? ui.vitrine.qtd[id] : 1;
      const novo = delta < 0 ? Math.max(1, q - 1) : Math.min(kgLivre(l), q + 1);
      ui.vitrine.qtd[id] = novo; render();
    },
    addSacola(id) {
      const q = ui.vitrine.qtd[id] != null ? ui.vitrine.qtd[id] : 1;
      const c = ui.vitrine.cortes[id] || "Inteiro";
      ui.cart.push({ loteId: id, kg: q, corte: c });
      UI.toast.success("Na sacola!");
      render();
    },
    openCarrinho() {
      let ent = "retirada";
      const render0 = () => {
        const s = getState();
        const itens = ui.cart.map((i, n) => {
          const l = s.lotes.find((x) => x.id === i.loteId);
          return `<div class="flex items-center justify-between py-2"><span class="font-bold">${esc(especie(l.especieId).nome)} · ${esc(i.corte)}</span>
            <span class="flex items-center gap-2"><span class="num font-extrabold">${kg(i.kg)}</span><button data-rm="${n}" class="text-xs font-bold text-destructive">tirar</button></span></div>`;
        }).join("");
        const total = ui.cart.reduce((a, i) => a + i.kg * window.precoVitrine((s.lotes.find((l) => l.id === i.loteId) || {}).precoKg || 0), 0);
        return `<div class="divide-y" id="ca-itens">${itens}</div>
          <div class="mt-4 grid grid-cols-2 gap-2">
            <button data-ent="retirada" class="${UI.btnCls(ent === "retirada" ? "primary" : "ghost", true)}">Retiro no porto</button>
            <button data-ent="entrega" class="${UI.btnCls(ent === "entrega" ? "primary" : "ghost", true)}">Quero entrega</button></div>
          <div class="num mt-4 text-right text-3xl font-extrabold">${brl(total)}</div>
          <button id="ca-save" ${ui.cart.length ? "" : "disabled"} class="${UI.btnCls("cta", true, "mt-3 w-full")}">${icon("Check", "h-5 w-5")}Encomendar</button>`;
      };
      const body = document.createElement("div");
      body.innerHTML = render0();
      const sheet = UI.openSheet("Sua sacola", body);
      const rewire = () => {
        body.innerHTML = render0();
        wire();
        if (!ui.cart.length) { sheet.close(); ui.tabs.cliente = "vitrine"; render(); }
      };
      function wire() {
        body.querySelectorAll("[data-rm]").forEach((b) => b.addEventListener("click", () => { ui.cart.splice(Number(b.dataset.rm), 1); render(); rewire(); }));
        body.querySelectorAll("[data-ent]").forEach((b) => b.addEventListener("click", () => { ent = b.dataset.ent; rewire(); }));
        const save = body.querySelector("#ca-save");
        if (save) save.addEventListener("click", () => {
          const ok = UI.run(() => { ui.cart.forEach((i) => CG.criarEncomenda({ loteId: i.loteId, comprador: EU_CLIENTE.nome, tipo: "cliente", whatsapp: EU_CLIENTE.whatsapp, kg: i.kg, corte: i.corte, entrega: ent })); }, "Encomenda enviada pro pescador!");
          if (ok) { ui.cart = []; sheet.close(); ui.tabs.cliente = "encomendas"; render(); }
        });
      }
      wire();
    },

    // cadastros
    setCadSec(id) { ui.cadSec = id; render(); },
    excluirEspecie(id) { UI.run(() => CG.excluirEspecie(id), "Tirado da lista"); },
    excluirPessoa(id) { UI.run(() => CG.excluirPessoa(id), "Tirado da lista"); },
    excluirBarco(id) { UI.run(() => CG.excluirBarco(id), "Tirado da lista"); },
    openCadPeixe() {
      let foto = "";
      const body = document.createElement("div");
      body.innerHTML = `<input id="cp-nome" placeholder="Nome do peixe (ex: Tambaqui)" class="h-14 w-full rounded-2xl border-2 border-input px-4 text-lg font-semibold outline-none focus:border-primary" />
        <label class="mt-3 flex min-h-28 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-input bg-muted p-3 text-sm font-bold text-muted-foreground" id="cp-drop">
          <input type="file" accept="image/*" class="sr-only" id="cp-file" />
          <span id="cp-ph" class="flex items-center gap-2">${icon("ImageIcon", "h-6 w-6")}Mandar foto do peixe (opcional)</span></label>
        <button id="cp-save" disabled class="${UI.btnCls("cta", true, "mt-4 w-full")}">${icon("Check", "h-5 w-5")}Cadastrar</button>`;
      const sheet = UI.openSheet("Cadastrar Peixe", body);
      const upd = () => { el("cp-save").disabled = !el("cp-nome").value.trim(); };
      body.querySelector("#cp-nome").addEventListener("input", upd);
      body.querySelector("#cp-file").addEventListener("change", (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => { foto = String(r.result); el("cp-ph").outerHTML = `<img src="${foto}" alt="Foto escolhida" class="h-24 w-24 rounded-xl object-cover" />`; };
        r.readAsDataURL(f);
      });
      body.querySelector("#cp-save").addEventListener("click", () => { if (UI.run(() => CG.criarEspecie(el("cp-nome").value, foto), "Peixe cadastrado!")) sheet.close(); });
    },
    openCadPessoa() {
      let tipo = "cliente";
      const body = document.createElement("div");
      body.innerHTML = `<input id="pp-nome" placeholder="Nome (ex: Peixaria do Zé)" class="h-14 w-full rounded-2xl border-2 border-input px-4 text-lg font-semibold outline-none focus:border-primary" />
        <div class="mt-3 grid grid-cols-2 gap-2" id="pp-tipos">${TIPOS_PESSOA.map((t) => `<button data-t="${t.id}" class="${UI.btnCls(t.id === "cliente" ? "primary" : "ghost")}">${t.label}</button>`).join("")}</div>
        <input id="pp-tel" inputmode="tel" placeholder="WhatsApp com DDD (ex: 91 98888-7777)" class="num mt-3 h-14 w-full rounded-2xl border-2 border-input px-4 text-lg font-semibold outline-none focus:border-primary" />
        <button id="pp-save" disabled class="${UI.btnCls("cta", true, "mt-4 w-full")}">${icon("Check", "h-5 w-5")}Cadastrar</button>`;
      const sheet = UI.openSheet("Cadastrar Pessoa", body);
      const upd = () => { el("pp-save").disabled = !(el("pp-nome").value.trim() && el("pp-tel").value.replace(/\D/g, "").length >= 10); };
      body.querySelectorAll("#pp-tipos button").forEach((b) => b.addEventListener("click", () => {
        tipo = b.dataset.t;
        body.querySelectorAll("#pp-tipos button").forEach((x) => { x.className = UI.btnCls(x.dataset.t === tipo ? "primary" : "ghost"); });
      }));
      body.querySelector("#pp-nome").addEventListener("input", upd);
      body.querySelector("#pp-tel").addEventListener("input", upd);
      body.querySelector("#pp-save").addEventListener("click", () => { if (UI.run(() => CG.criarPessoa(el("pp-nome").value, tipo, el("pp-tel").value), "Pessoa cadastrada!")) sheet.close(); });
    },
    openCadBarco() {
      const body = document.createElement("div");
      const inp = (id, ph, extra) => `<input id="${id}" ${extra || ""} placeholder="${ph}" class="h-14 w-full rounded-2xl border-2 border-input px-4 text-lg font-semibold outline-none focus:border-primary" />`;
      body.innerHTML = `${inp("cb-nome", "Nome do barco (ex: B/M Nova Esperança)")}
        <div class="mt-3">${inp("cb-mestre", "Mestre (ex: Mestre João)")}</div>
        <div class="mt-3">${inp("cb-porto", "Porto de onde sai (ex: Cametá)")}</div>
        <div class="mt-3">${inp("cb-tel", "WhatsApp do barco (opcional)", 'inputmode="tel" class="num"')}</div>
        <button id="cb-save" disabled class="${UI.btnCls("cta", true, "mt-4 w-full")}">${icon("Check", "h-5 w-5")}Cadastrar</button>`;
      // o input de telefone acima precisa manter as classes padrão + num:
      body.querySelector("#cb-tel").className = "num h-14 w-full rounded-2xl border-2 border-input px-4 text-lg font-semibold outline-none focus:border-primary";
      body.querySelector("#cb-tel").setAttribute("inputmode", "tel");
      const sheet = UI.openSheet("Cadastrar Barco", body);
      const upd = () => { el("cb-save").disabled = !(el("cb-nome").value.trim() && el("cb-mestre").value.trim()); };
      ["cb-nome", "cb-mestre"].forEach((id) => body.querySelector("#" + id).addEventListener("input", upd));
      body.querySelector("#cb-save").addEventListener("click", () => {
        if (UI.run(() => CG.criarBarco(el("cb-nome").value, el("cb-mestre").value, el("cb-porto").value, el("cb-tel").value), "Barco cadastrado!")) sheet.close();
      });
    },
  };

  window.App = App;

  // ================= BOOT =================
  function boot() {
    carregarSessao();
    subscribe(render);
    subscribeSessao(render);
    window.addEventListener("hashchange", () => { UI.closeAllSheets(); render(); });
    window.addEventListener("online", render);
    window.addEventListener("offline", render);
    render();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
