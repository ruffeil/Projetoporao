/**
 * Camada de serviços. Com USE_MOCK_DATA = true opera sobre dados de exemplo em memória.
 * Com false, cada ação chama primeiro o endpoint Django REST Framework (SQLite) e só
 * depois aplica a mudança no estado local. Erros HTTP viram ApiError; 409 = ConflictError.
 */
import { getState, setState, uid } from "./store";
import { responsavel } from "./session";
import { isOnline } from "./net";
import type { Encomenda, Lancamento, StatusBarco, StatusEncomenda, TipoPessoa } from "./mockData";

export const API_URL = (import.meta.env["VITE_API_URL"] as string | undefined) ?? "http://localhost:8000/api";
export const USE_MOCK_DATA = true;

export const ENDPOINTS = {
  login: "/auth/login/",
  logout: "/auth/logout/",
  barcos: "/barcos/",
  caixaGelo: "/caixa-gelo/",
  encomendas: "/encomendas/",
  caderninho: "/caderninho/",
  mares: "/mares/",
  defeso: "/defeso/",
  clima: "/clima/",
  servicosPublicos: "/servicos-publicos/",
  avisosPorto: "/avisos-porto/",
  revendas: "/revendas/",
  especies: "/especies/",
  pessoas: "/pessoas/",
} as const;

export class ApiError extends Error { constructor(public status: number, msg: string) { super(msg); } }
export class ConflictError extends ApiError { constructor(msg = "Outro comprador pegou esses quilos agora. O saldo foi atualizado.") { super(409, msg); } }
export class OfflineError extends Error { constructor() { super("Sem internet. Essa ação precisa de conexão — tente quando o sinal voltar."); } }

async function request(method: string, path: string, body?: unknown) {
  const token = typeof window !== "undefined" ? localStorage.getItem("cg_token") : null;
  const r = await fetch(`${API_URL}${path}`, {
    method, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Token ${token}` } : {}) },
    body: body ? JSON.stringify(body) : null,
  });
  if (r.status === 409) throw new ConflictError();
  if (!r.ok) throw new ApiError(r.status, "Não deu certo agora. Tente de novo.");
  return r.status === 204 ? null : r.json();
}
/** Toda ação que mexe em dinheiro ou quilos passa por aqui. */
async function acao(method: string, path: string, body?: unknown) {
  if (!isOnline()) throw new OfflineError();
  if (!USE_MOCK_DATA) await request(method, path, body);
}
const agora = () => new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

export const MEU_BARCO = "estrela";

// POST /api/auth/login/  { telefone, pin }
export async function login(telefone: string, pin: string) {
  if (!/^\d{4}$/.test(pin)) throw new ApiError(400, "O PIN tem 4 números.");
  if (telefone.replace(/\D/g, "").length < 10) throw new ApiError(400, "Confira o número do telefone com DDD.");
  if (!USE_MOCK_DATA) { const r = (await request("POST", ENDPOINTS.login, { telefone, pin })) as { token: string }; localStorage.setItem("cg_token", r.token); }
}

// PATCH /api/barcos/:id/
export async function atualizarStatusBarco(barcoId: string, status: StatusBarco) {
  await acao("PATCH", `${ENDPOINTS.barcos}${barcoId}/`, { status });
  setState((s) => ({ ...s, barcos: s.barcos.map((b) => (b.id === barcoId ? { ...b, status } : b)) }));
}

// POST /api/caixa-gelo/  (soma ao lote existente da mesma espécie)
export async function lancarPeixe(barcoId: string, especieId: string, kg: number, precoKg: number) {
  if (!(kg > 0) || !(precoKg > 0)) throw new ApiError(400, "Informe quilos e preço.");
  await acao("POST", ENDPOINTS.caixaGelo, { barco: barcoId, especie: especieId, kg, preco_kg: precoKg });
  setState((s) => {
    const ex = s.lotes.find((l) => l.barcoId === barcoId && l.especieId === especieId);
    if (ex) return { ...s, lotes: s.lotes.map((l) => (l === ex ? { ...l, kgTotal: l.kgTotal + kg, precoKg } : l)) };
    return { ...s, lotes: [...s.lotes, { id: uid(), barcoId, especieId, kgTotal: kg, kgReservado: 0, precoKg }] };
  });
}

// PATCH /api/caixa-gelo/:id/  — o peso nunca fica abaixo do que já está reservado
export async function atualizarLote(loteId: string, kgTotal: number, precoKg: number) {
  const l = getState().lotes.find((x) => x.id === loteId);
  if (!l) throw new ApiError(404, "Lote não encontrado");
  if (kgTotal < l.kgReservado) throw new ApiError(400, `Já tem ${l.kgReservado} kg reservados. O peso não pode ser menor que isso.`);
  if (!(precoKg > 0)) throw new ApiError(400, "Informe o preço.");
  await acao("PATCH", `${ENDPOINTS.caixaGelo}${loteId}/`, { kg_total: kgTotal, preco_kg: precoKg });
  setState((s) => ({ ...s, lotes: s.lotes.map((x) => (x.id === loteId ? { ...x, kgTotal, precoKg } : x)) }));
}

/** Kg ainda livres para reserva no lote. */
export const kgLivre = (l: { kgTotal: number; kgReservado: number }) => Math.max(0, l.kgTotal - l.kgReservado);

// POST /api/encomendas/  — 409 quando outro comprador já pegou os quilos
export async function criarEncomenda(e: Omit<Encomenda, "id" | "status" | "criadoEm" | "precoKg" | "barcoId" | "especieId" | "por">) {
  if (!(e.kg > 0)) throw new ApiError(400, "Informe quantos quilos.");
  await acao("POST", ENDPOINTS.encomendas, { lote: e.loteId, kg: e.kg, corte: e.corte, entrega: e.entrega });
  const lote = getState().lotes.find((l) => l.id === e.loteId);
  if (!lote) throw new ApiError(404, "Lote não encontrado");
  if (e.kg > kgLivre(lote)) throw new ConflictError(`Outro comprador pegou parte desses quilos. Agora só tem ${kgLivre(lote)} kg livres.`);
  const nova: Encomenda = { ...e, id: uid(), barcoId: lote.barcoId, especieId: lote.especieId, precoKg: lote.precoKg, status: "enviado", criadoEm: agora(), por: responsavel(e.comprador) };
  setState((s) => ({ ...s, encomendas: [nova, ...s.encomendas], lotes: s.lotes.map((l) => (l.id === lote.id ? { ...l, kgReservado: l.kgReservado + e.kg } : l)) }));
  return nova;
}

// PATCH /api/encomendas/:id/  — "entregue" lança fiado no caderninho
export async function mudarStatusEncomenda(id: string, status: Exclude<StatusEncomenda, "cancelado">) {
  await acao("PATCH", `${ENDPOINTS.encomendas}${id}/`, { status });
  const por = responsavel("Sistema");
  setState((s) => {
    const enc = s.encomendas.find((e) => e.id === id);
    let lancamentos = s.lancamentos;
    if (enc && status === "entregue" && enc.status !== "entregue") {
      lancamentos = [{ id: uid(), descricao: `Venda para ${enc.comprador}`, valor: Math.round(enc.kg * enc.precoKg * 100) / 100, tipo: "fiado", data: `Hoje ${agora()}`, por, encomendaId: enc.id }, ...lancamentos];
    }
    return { ...s, lancamentos, encomendas: s.encomendas.map((e) => (e.id === id ? { ...e, status, por } : e)) };
  });
}

// POST /api/encomendas/:id/cancelar/  — devolve os quilos e estorna o fiado ainda em aberto
export async function cancelarEncomenda(id: string) {
  const enc = getState().encomendas.find((e) => e.id === id);
  if (!enc || enc.status === "cancelado") throw new ApiError(400, "Essa encomenda já foi cancelada.");
  await acao("POST", `${ENDPOINTS.encomendas}${id}/cancelar/`);
  const por = responsavel("Sistema");
  setState((s) => ({
    ...s,
    encomendas: s.encomendas.map((e) => (e.id === id ? { ...e, status: "cancelado", por } : e)),
    lotes: s.lotes.map((l) => (l.id === enc.loteId ? { ...l, kgReservado: Math.max(0, l.kgReservado - enc.kg) } : l)),
    lancamentos: s.lancamentos.map((l) => (l.encomendaId === id && l.tipo === "fiado" ? { ...l, tipo: "estorno", descricao: `Estornado: ${l.descricao}`, por } : l)),
  }));
}

// POST /api/caderninho/
export async function anotar(l: Pick<Lancamento, "descricao" | "valor" | "tipo">) {
  if (!(l.valor > 0) || !l.descricao.trim()) throw new ApiError(400, "Informe o que foi e o valor.");
  await acao("POST", ENDPOINTS.caderninho, l);
  setState((s) => ({ ...s, lancamentos: [{ ...l, id: uid(), data: `Hoje ${agora()}`, por: responsavel("Sistema") }, ...s.lancamentos] }));
}

// POST /api/caderninho/:id/receber/  { valor }  — sem valor = recebeu tudo
export async function receberFiado(id: string, valor?: number) {
  const f = getState().lancamentos.find((l) => l.id === id && l.tipo === "fiado");
  if (!f) throw new ApiError(404, "Esse fiado não está mais em aberto.");
  const v = valor ?? f.valor;
  if (!(v > 0) || v > f.valor) throw new ApiError(400, `O valor tem que ser entre R$ 0,01 e ${brl(f.valor)}.`);
  await acao("POST", `${ENDPOINTS.caderninho}${id}/receber/`, { valor: v });
  const por = responsavel("Sistema");
  setState((s) => {
    const resto = Math.round((f.valor - v) * 100) / 100;
    const entrada: Lancamento = { id: uid(), descricao: `${resto > 0 ? "Recebi parte" : "Recebi tudo"} · ${f.descricao.replace(/^Venda para /, "")}`, valor: v, tipo: "entrada", data: `Hoje ${agora()}`, por, ...(f.encomendaId ? { encomendaId: f.encomendaId } : {}) };
    const outros = s.lancamentos.flatMap((l) => (l.id !== id ? [l] : resto > 0 ? [{ ...l, valor: resto }] : []));
    return { ...s, lancamentos: [entrada, ...outros] };
  });
}

export function resumoCaderninho(ls: Lancamento[]) {
  const soma = (t: Lancamento["tipo"]) => ls.filter((l) => l.tipo === t).reduce((a, l) => a + l.valor, 0);
  const recebido = soma("entrada"); const fiado = soma("fiado");
  return { vendido: recebido + fiado, recebido, fiado, gastos: soma("saida") };
}

/** Preço de revenda por kg aplicando margem percentual. */
export const precoRevenda = (precoKg: number, margemPct: number) => Math.round(precoKg * (1 + margemPct / 100) * 100) / 100;

// POST /api/revendas/
export async function anunciarRevenda(encomendaId: string, cliente: string, margem: number) {
  await acao("POST", ENDPOINTS.revendas, { encomenda: encomendaId, cliente, margem });
  setState((s) => ({ ...s, revendas: [{ id: uid(), encomendaId, cliente, margem, status: "anunciado" }, ...s.revendas] }));
}

// POST /api/avisos-porto/ocorrencias/
export async function reportarOcorrencia(tipo: string, texto: string) {
  await acao("POST", `${ENDPOINTS.avisosPorto}ocorrencias/`, { tipo, texto });
  setState((s) => ({ ...s, ocorrencias: [{ id: uid(), tipo, texto, por: responsavel("Anônimo"), data: `Hoje ${agora()}` }, ...s.ocorrencias] }));
}

// ============ CADASTROS (peixes, pessoas, barcos) ============
/** Foto de reserva quando o peixe é cadastrado sem imagem. */
const FOTO_PADRAO = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="220"><rect width="300" height="220" fill="#C9DEDD"/><text x="150" y="140" font-size="90" text-anchor="middle">🐟</text></svg>');

// POST /api/especies/
export async function criarEspecie(nome: string, foto = "") {
  const n = nome.trim();
  if (!n) throw new ApiError(400, "Dê um nome pro peixe.");
  if (getState().especies.some((e) => e.nome.toLowerCase() === n.toLowerCase())) throw new ApiError(400, "Esse peixe já está na lista.");
  const f = foto || FOTO_PADRAO;
  await acao("POST", ENDPOINTS.especies, { nome: n, foto: f });
  setState((s) => ({ ...s, especies: [...s.especies, { id: uid(), nome: n, foto: f, por: responsavel("Sistema") }] }));
}

// DELETE /api/especies/:id/  — só sai quem não tem carga nem encomenda em aberto
export async function excluirEspecie(id: string) {
  const e = getState().especies.find((x) => x.id === id);
  if (!e) throw new ApiError(404, "Esse peixe não está mais na lista.");
  const emUso = getState().lotes.some((l) => l.especieId === id) || getState().encomendas.some((x) => x.especieId === id && x.status !== "cancelado");
  if (emUso) throw new ApiError(400, `${e.nome} ainda tem carga na caixa de gelo ou encomenda em aberto. Resolva isso antes de tirar.`);
  await acao("DELETE", `${ENDPOINTS.especies}${id}/`);
  setState((s) => ({ ...s, especies: s.especies.filter((x) => x.id !== id) }));
}

// POST /api/pessoas/
export async function criarPessoa(nome: string, tipo: TipoPessoa, whatsapp: string) {
  const n = nome.trim(); const d = whatsapp.replace(/\D/g, "");
  if (!n) throw new ApiError(400, "Dê um nome pra pessoa.");
  if (d.length < 10) throw new ApiError(400, "Confira o WhatsApp com DDD.");
  if (getState().pessoas.some((p) => p.nome.toLowerCase() === n.toLowerCase())) throw new ApiError(400, "Essa pessoa já está na lista.");
  await acao("POST", ENDPOINTS.pessoas, { nome: n, tipo, whatsapp: d });
  setState((s) => ({ ...s, pessoas: [{ id: uid(), nome: n, tipo, whatsapp: d, por: responsavel("Sistema") }, ...s.pessoas] }));
}

// DELETE /api/pessoas/:id/
export async function excluirPessoa(id: string) {
  const p = getState().pessoas.find((x) => x.id === id);
  if (!p) throw new ApiError(404, "Essa pessoa não está mais na lista.");
  const emAberto = getState().encomendas.some((e) => e.comprador === p.nome && e.status !== "cancelado" && e.status !== "entregue");
  if (emAberto) throw new ApiError(400, `${p.nome} ainda tem encomenda em aberto.`);
  await acao("DELETE", `${ENDPOINTS.pessoas}${id}/`);
  setState((s) => ({ ...s, pessoas: s.pessoas.filter((x) => x.id !== id) }));
}

// POST /api/barcos/
export async function criarBarco(nome: string, mestre: string, porto: string, whatsapp: string) {
  const n = nome.trim(); const m = mestre.trim(); const d = whatsapp.replace(/\D/g, "");
  if (!n) throw new ApiError(400, "Dê um nome pro barco.");
  if (!m) throw new ApiError(400, "Diga quem é o mestre.");
  if (d && d.length < 10) throw new ApiError(400, "Confira o WhatsApp com DDD.");
  await acao("POST", ENDPOINTS.barcos, { nome: n, mestre: m, porto: porto.trim(), whatsapp: d });
  setState((s) => ({ ...s, barcos: [...s.barcos, { id: uid(), nome: n, mestre: m, status: "mar", chegada: "Sem previsão ainda", porto: porto.trim(), whatsapp: d, por: responsavel("Sistema") }] }));
}

// DELETE /api/barcos/:id/
export async function excluirBarco(id: string) {
  const b = getState().barcos.find((x) => x.id === id);
  if (!b) throw new ApiError(404, "Esse barco não está mais na lista.");
  const emUso = getState().lotes.some((l) => l.barcoId === id) || getState().encomendas.some((e) => e.barcoId === id && e.status !== "cancelado" && e.status !== "entregue");
  if (emUso) throw new ApiError(400, `${b.nome} ainda tem carga ou encomenda em aberto.`);
  await acao("DELETE", `${ENDPOINTS.barcos}${id}/`);
  setState((s) => ({ ...s, barcos: s.barcos.filter((x) => x.id !== id) }));
}

export const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const kg = (v: number) => `${v.toLocaleString("pt-BR")} kg`;
