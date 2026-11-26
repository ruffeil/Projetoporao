/*
 * Estado em memória + regras de negócio — equivalente a src/services/{store,session,net,api}.ts.
 * USE_MOCK_DATA = true: opera sobre os dados de exemplo. Toda a lógica (reservas, fiado,
 * estorno, validações, 409) é a mesma do projeto original.
 */
(function () {
  const D = window.DATA;

  // ---------- Estado reativo (store.ts) ----------
  const inicial = () => ({
    barcos: D.BARCOS.map((x) => Object.assign({}, x)),
    lotes: D.LOTES.map((x) => Object.assign({}, x)),
    encomendas: D.ENCOMENDAS.map((x) => Object.assign({}, x)),
    lancamentos: D.LANCAMENTOS.map((x) => Object.assign({}, x)),
    revendas: D.REVENDAS.map((x) => Object.assign({}, x)),
    ocorrencias: D.OCORRENCIAS.map((x) => Object.assign({}, x)),
    especies: D.ESPECIES.map((x) => Object.assign({}, x)),
    pessoas: D.PESSOAS.map((x) => Object.assign({}, x)),
  });
  let state = inicial();
  const listeners = new Set();
  const getState = () => state;
  const setState = (fn) => { state = fn(state); listeners.forEach((l) => l()); };
  const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
  const uid = () => Math.random().toString(36).slice(2, 9);
  const especie = (id) => getState().especies.find((e) => e.id === id) || getState().especies[0];

  // ---------- Sessão (session.ts) ----------
  const KEY = "cg_sessao";
  let sessao = null;
  const sl = new Set();
  const getSessao = () => sessao;
  function setSessao(s) {
    sessao = s;
    try { if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY); } catch (e) {}
    sl.forEach((l) => l());
  }
  function carregarSessao() {
    try { const raw = localStorage.getItem(KEY); if (raw) { sessao = JSON.parse(raw); sl.forEach((l) => l()); } } catch (e) {}
  }
  const subscribeSessao = (l) => { sl.add(l); return () => sl.delete(l); };
  const responsavel = (fallback) => (sessao && sessao.nome) || fallback;

  // ---------- Rede (net.ts) ----------
  const isOnline = () => typeof navigator === "undefined" || navigator.onLine;

  // ---------- Erros ----------
  class ApiError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
  class ConflictError extends ApiError { constructor(msg) { super(409, msg || "Outro comprador pegou esses quilos agora. O saldo foi atualizado."); } }
  class OfflineError extends Error { constructor() { super("Sem internet. Essa ação precisa de conexão — tente quando o sinal voltar."); } }

  const acao = () => { if (!isOnline()) throw new OfflineError(); };
  const agora = () => new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

  const MEU_BARCO = "estrela";

  // ---------- Formatação ----------
  const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const kg = (v) => `${v.toLocaleString("pt-BR")} kg`;
  const kgLivre = (l) => Math.max(0, l.kgTotal - l.kgReservado);
  const precoRevenda = (precoKg, margemPct) => Math.round(precoKg * (1 + margemPct / 100) * 100) / 100;

  // ---------- Ações (api.ts) ----------
  function login(telefone, pin) {
    if (!/^\d{4}$/.test(pin)) throw new ApiError(400, "O PIN tem 4 números.");
    if (telefone.replace(/\D/g, "").length < 10) throw new ApiError(400, "Confira o número do telefone com DDD.");
  }

  function atualizarStatusBarco(barcoId, status) {
    acao();
    setState((s) => Object.assign({}, s, { barcos: s.barcos.map((b) => (b.id === barcoId ? Object.assign({}, b, { status }) : b)) }));
  }

  function lancarPeixe(barcoId, especieId, qtd, precoKg) {
    if (!(qtd > 0) || !(precoKg > 0)) throw new ApiError(400, "Informe quilos e preço.");
    acao();
    setState((s) => {
      const ex = s.lotes.find((l) => l.barcoId === barcoId && l.especieId === especieId);
      if (ex) return Object.assign({}, s, { lotes: s.lotes.map((l) => (l === ex ? Object.assign({}, l, { kgTotal: l.kgTotal + qtd, precoKg }) : l)) });
      return Object.assign({}, s, { lotes: s.lotes.concat([{ id: uid(), barcoId, especieId, kgTotal: qtd, kgReservado: 0, precoKg }]) });
    });
  }

  function atualizarLote(loteId, kgTotal, precoKg) {
    const l = getState().lotes.find((x) => x.id === loteId);
    if (!l) throw new ApiError(404, "Lote não encontrado");
    if (kgTotal < l.kgReservado) throw new ApiError(400, `Já tem ${l.kgReservado} kg reservados. O peso não pode ser menor que isso.`);
    if (!(precoKg > 0)) throw new ApiError(400, "Informe o preço.");
    acao();
    setState((s) => Object.assign({}, s, { lotes: s.lotes.map((x) => (x.id === loteId ? Object.assign({}, x, { kgTotal, precoKg }) : x)) }));
  }

  function criarEncomenda(e) {
    if (!(e.kg > 0)) throw new ApiError(400, "Informe quantos quilos.");
    acao();
    const lote = getState().lotes.find((l) => l.id === e.loteId);
    if (!lote) throw new ApiError(404, "Lote não encontrado");
    if (e.kg > kgLivre(lote)) throw new ConflictError(`Outro comprador pegou parte desses quilos. Agora só tem ${kgLivre(lote)} kg livres.`);
    const nova = Object.assign({}, e, { id: uid(), barcoId: lote.barcoId, especieId: lote.especieId, precoKg: lote.precoKg, status: "enviado", criadoEm: agora(), por: responsavel(e.comprador) });
    setState((s) => Object.assign({}, s, { encomendas: [nova].concat(s.encomendas), lotes: s.lotes.map((l) => (l.id === lote.id ? Object.assign({}, l, { kgReservado: l.kgReservado + e.kg }) : l)) }));
    return nova;
  }

  function mudarStatusEncomenda(id, status) {
    acao();
    const por = responsavel("Sistema");
    setState((s) => {
      const enc = s.encomendas.find((e) => e.id === id);
      let lancamentos = s.lancamentos;
      if (enc && status === "entregue" && enc.status !== "entregue") {
        lancamentos = [{ id: uid(), descricao: `Venda para ${enc.comprador}`, valor: Math.round(enc.kg * enc.precoKg * 100) / 100, tipo: "fiado", data: `Hoje ${agora()}`, por, encomendaId: enc.id }].concat(lancamentos);
      }
      return Object.assign({}, s, { lancamentos, encomendas: s.encomendas.map((e) => (e.id === id ? Object.assign({}, e, { status, por }) : e)) });
    });
  }

  function cancelarEncomenda(id) {
    const enc = getState().encomendas.find((e) => e.id === id);
    if (!enc || enc.status === "cancelado") throw new ApiError(400, "Essa encomenda já foi cancelada.");
    acao();
    const por = responsavel("Sistema");
    setState((s) => Object.assign({}, s, {
      encomendas: s.encomendas.map((e) => (e.id === id ? Object.assign({}, e, { status: "cancelado", por }) : e)),
      lotes: s.lotes.map((l) => (l.id === enc.loteId ? Object.assign({}, l, { kgReservado: Math.max(0, l.kgReservado - enc.kg) }) : l)),
      lancamentos: s.lancamentos.map((l) => (l.encomendaId === id && l.tipo === "fiado" ? Object.assign({}, l, { tipo: "estorno", descricao: `Estornado: ${l.descricao}`, por }) : l)),
    }));
  }

  function anotar(l) {
    if (!(l.valor > 0) || !l.descricao.trim()) throw new ApiError(400, "Informe o que foi e o valor.");
    acao();
    setState((s) => Object.assign({}, s, { lancamentos: [Object.assign({}, l, { id: uid(), data: `Hoje ${agora()}`, por: responsavel("Sistema") })].concat(s.lancamentos) }));
  }

  function receberFiado(id, valor) {
    const f = getState().lancamentos.find((l) => l.id === id && l.tipo === "fiado");
    if (!f) throw new ApiError(404, "Esse fiado não está mais em aberto.");
    const v = valor == null ? f.valor : valor;
    if (!(v > 0) || v > f.valor) throw new ApiError(400, `O valor tem que ser entre R$ 0,01 e ${brl(f.valor)}.`);
    acao();
    const por = responsavel("Sistema");
    setState((s) => {
      const resto = Math.round((f.valor - v) * 100) / 100;
      const entrada = { id: uid(), descricao: `${resto > 0 ? "Recebi parte" : "Recebi tudo"} · ${f.descricao.replace(/^Venda para /, "")}`, valor: v, tipo: "entrada", data: `Hoje ${agora()}`, por };
      if (f.encomendaId) entrada.encomendaId = f.encomendaId;
      const outros = s.lancamentos.flatMap((l) => (l.id !== id ? [l] : resto > 0 ? [Object.assign({}, l, { valor: resto })] : []));
      return Object.assign({}, s, { lancamentos: [entrada].concat(outros) });
    });
  }

  function resumoCaderninho(ls) {
    const soma = (t) => ls.filter((l) => l.tipo === t).reduce((a, l) => a + l.valor, 0);
    const recebido = soma("entrada"), fiado = soma("fiado");
    return { vendido: recebido + fiado, recebido, fiado, gastos: soma("saida") };
  }

  function anunciarRevenda(encomendaId, cliente, margem) {
    acao();
    setState((s) => Object.assign({}, s, { revendas: [{ id: uid(), encomendaId, cliente, margem, status: "anunciado" }].concat(s.revendas) }));
  }

  function reportarOcorrencia(tipo, texto) {
    acao();
    setState((s) => Object.assign({}, s, { ocorrencias: [{ id: uid(), tipo, texto, por: responsavel("Anônimo"), data: `Hoje ${agora()}` }].concat(s.ocorrencias) }));
  }

  // ----- Cadastros -----
  const FOTO_PADRAO = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="220"><rect width="300" height="220" fill="#C9DEDD"/><text x="150" y="140" font-size="90" text-anchor="middle">🐟</text></svg>');

  function criarEspecie(nome, foto) {
    const n = nome.trim();
    if (!n) throw new ApiError(400, "Dê um nome pro peixe.");
    if (getState().especies.some((e) => e.nome.toLowerCase() === n.toLowerCase())) throw new ApiError(400, "Esse peixe já está na lista.");
    const f = foto || FOTO_PADRAO;
    acao();
    setState((s) => Object.assign({}, s, { especies: s.especies.concat([{ id: uid(), nome: n, foto: f, por: responsavel("Sistema") }]) }));
  }

  function excluirEspecie(id) {
    const e = getState().especies.find((x) => x.id === id);
    if (!e) throw new ApiError(404, "Esse peixe não está mais na lista.");
    const emUso = getState().lotes.some((l) => l.especieId === id) || getState().encomendas.some((x) => x.especieId === id && x.status !== "cancelado");
    if (emUso) throw new ApiError(400, `${e.nome} ainda tem carga na caixa de gelo ou encomenda em aberto. Resolva isso antes de tirar.`);
    acao();
    setState((s) => Object.assign({}, s, { especies: s.especies.filter((x) => x.id !== id) }));
  }

  function criarPessoa(nome, tipo, whatsapp) {
    const n = nome.trim(), d = whatsapp.replace(/\D/g, "");
    if (!n) throw new ApiError(400, "Dê um nome pra pessoa.");
    if (d.length < 10) throw new ApiError(400, "Confira o WhatsApp com DDD.");
    if (getState().pessoas.some((p) => p.nome.toLowerCase() === n.toLowerCase())) throw new ApiError(400, "Essa pessoa já está na lista.");
    acao();
    setState((s) => Object.assign({}, s, { pessoas: [{ id: uid(), nome: n, tipo, whatsapp: d, por: responsavel("Sistema") }].concat(s.pessoas) }));
  }

  function excluirPessoa(id) {
    const p = getState().pessoas.find((x) => x.id === id);
    if (!p) throw new ApiError(404, "Essa pessoa não está mais na lista.");
    const emAberto = getState().encomendas.some((e) => e.comprador === p.nome && e.status !== "cancelado" && e.status !== "entregue");
    if (emAberto) throw new ApiError(400, `${p.nome} ainda tem encomenda em aberto.`);
    acao();
    setState((s) => Object.assign({}, s, { pessoas: s.pessoas.filter((x) => x.id !== id) }));
  }

  function criarBarco(nome, mestre, porto, whatsapp) {
    const n = nome.trim(), m = mestre.trim(), d = whatsapp.replace(/\D/g, "");
    if (!n) throw new ApiError(400, "Dê um nome pro barco.");
    if (!m) throw new ApiError(400, "Diga quem é o mestre.");
    if (d && d.length < 10) throw new ApiError(400, "Confira o WhatsApp com DDD.");
    acao();
    setState((s) => Object.assign({}, s, { barcos: s.barcos.concat([{ id: uid(), nome: n, mestre: m, status: "mar", chegada: "Sem previsão ainda", porto: porto.trim(), whatsapp: d, por: responsavel("Sistema") }]) }));
  }

  function excluirBarco(id) {
    const b = getState().barcos.find((x) => x.id === id);
    if (!b) throw new ApiError(404, "Esse barco não está mais na lista.");
    const emUso = getState().lotes.some((l) => l.barcoId === id) || getState().encomendas.some((e) => e.barcoId === id && e.status !== "cancelado" && e.status !== "entregue");
    if (emUso) throw new ApiError(400, `${b.nome} ainda tem carga ou encomenda em aberto.`);
    acao();
    setState((s) => Object.assign({}, s, { barcos: s.barcos.filter((x) => x.id !== id) }));
  }

  window.CG = {
    // estado
    getState, setState, subscribe, uid, especie,
    // sessão
    getSessao, setSessao, carregarSessao, subscribeSessao, responsavel,
    // rede
    isOnline,
    // erros
    ApiError, ConflictError, OfflineError,
    // constantes
    MEU_BARCO,
    // formatação
    brl, kg, kgLivre, precoRevenda,
    // ações
    login, atualizarStatusBarco, lancarPeixe, atualizarLote, criarEncomenda, mudarStatusEncomenda,
    cancelarEncomenda, anotar, receberFiado, resumoCaderninho, anunciarRevenda, reportarOcorrencia,
    criarEspecie, excluirEspecie, criarPessoa, excluirPessoa, criarBarco, excluirBarco,
  };
})();
