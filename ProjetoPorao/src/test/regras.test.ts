import { beforeEach, describe, expect, it } from "vitest";
import { ConflictError, atualizarLote, cancelarEncomenda, criarBarco, criarEncomenda, criarEspecie, criarPessoa, excluirEspecie, login, mudarStatusEncomenda, precoRevenda, receberFiado, resumoCaderninho } from "@/services/api";
import { CONFIG, precoVitrine } from "@/services/config";
import { especie, getState, resetState } from "@/services/store";

const lote = (id: string) => getState().lotes.find((x) => x.id === id)!;
beforeEach(() => resetState());

describe("caixa de gelo e encomendas", () => {
  it("reserva acima do livre devolve conflito 409", async () => {
    // l3: 260 kg, 200 reservados → 60 livres
    await expect(criarEncomenda({ loteId: "l3", comprador: "X", tipo: "cliente", whatsapp: "1", kg: 61 })).rejects.toBeInstanceOf(ConflictError);
    await expect(criarEncomenda({ loteId: "l3", comprador: "X", tipo: "cliente", whatsapp: "1", kg: 61 })).rejects.toMatchObject({ status: 409 });
  });
  it("reservar soma ao kg reservado", async () => {
    await criarEncomenda({ loteId: "l7", comprador: "X", tipo: "cliente", whatsapp: "1", kg: 50 });
    expect(lote("l7").kgReservado).toBe(50);
  });
  it("não deixa baixar o peso abaixo do reservado", async () => {
    await expect(atualizarLote("l3", 199, 16.5)).rejects.toThrow();
    await atualizarLote("l3", 200, 17);
    expect(lote("l3").kgTotal).toBe(200);
  });
  it("cancelar devolve os quilos e estorna o fiado", async () => {
    const antes = resumoCaderninho(getState().lancamentos).fiado;
    await mudarStatusEncomenda("e3", "entregue"); // 40 kg x 22,90 = 916
    expect(resumoCaderninho(getState().lancamentos).fiado).toBeCloseTo(antes + 916);
    await cancelarEncomenda("e3");
    expect(lote("l2").kgReservado).toBe(50); // 90 - 40
    expect(resumoCaderninho(getState().lancamentos).fiado).toBeCloseTo(antes);
  });
});

describe("caderninho", () => {
  it("recebi uma parte abate do fiado e soma ao recebido", async () => {
    const r0 = resumoCaderninho(getState().lancamentos);
    await receberFiado("f3", 1000); // fiado de 3.300
    const r1 = resumoCaderninho(getState().lancamentos);
    expect(r1.fiado).toBeCloseTo(r0.fiado - 1000);
    expect(r1.recebido).toBeCloseTo(r0.recebido + 1000);
    expect(getState().lancamentos.find((l) => l.id === "f3")!.valor).toBe(2300);
  });
  it("recebi tudo zera aquele fiado", async () => {
    await receberFiado("f3");
    expect(getState().lancamentos.find((l) => l.id === "f3")).toBeUndefined();
  });
  it("não aceita receber mais do que falta", async () => {
    await expect(receberFiado("f3", 3300.01)).rejects.toThrow();
  });
});

describe("preços e login", () => {
  it("vitrine usa a margem do config (25% sobre R$ 18,00 = R$ 22,50)", () => {
    expect(CONFIG.margemVitrinePct).toBe(25);
    expect(precoVitrine(18)).toBe(22.5);
  });
  it("margem de revenda de 30% sobre R$ 18,00", () => {
    expect(precoRevenda(18, 30)).toBe(23.4);
  });
  it("PIN precisa ter 4 números", async () => {
    await expect(login("91988887777", "123")).rejects.toThrow();
    await expect(login("91988887777", "1234")).resolves.toBeUndefined();
  });
});

describe("cadastros", () => {
  it("peixe cadastrado entra na lista e pode ser usado na hora", async () => {
    await criarEspecie("Tambaqui", "");
    const e = getState().especies.find((x) => x.nome === "Tambaqui")!;
    expect(especie(e.id).nome).toBe("Tambaqui");
  });
  it("peixe cadastrado sem foto ganha uma foto de reserva", async () => {
    await criarEspecie("Tambaqui", "");
    expect(getState().especies.find((x) => x.nome === "Tambaqui")!.foto).toMatch(/^data:image/);
  });
  it("peixe sem nome não entra na lista", async () => {
    await expect(criarEspecie("   ", "")).rejects.toThrow();
  });
  it("não cadastra o mesmo peixe duas vezes", async () => {
    await criarEspecie("Tambaqui", "");
    await expect(criarEspecie("tambaqui", "")).rejects.toThrow();
  });
  it("peixe com carga na caixa de gelo não sai da lista", async () => {
    await expect(excluirEspecie("filhote")).rejects.toThrow();
    expect(getState().especies.some((e) => e.id === "filhote")).toBe(true);
  });
  it("pessoa precisa de WhatsApp com DDD", async () => {
    await expect(criarPessoa("Peixaria do Zé", "cliente", "9198888")).rejects.toThrow();
    await criarPessoa("Peixaria do Zé", "cliente", "(91) 98888-1234");
    expect(getState().pessoas.some((p) => p.nome === "Peixaria do Zé")).toBe(true);
  });
  it("barco novo entra no radar", async () => {
    await criarBarco("B/M Nova Esperança", "Mestre João", "Cametá", "5591988880000");
    expect(getState().barcos.some((b) => b.nome === "B/M Nova Esperança")).toBe(true);
  });
});
