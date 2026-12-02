/* Dados de exemplo (mock) e ajustes de negócio — equivalente a src/services/mockData.ts e config.ts. */
(function () {
  const img = (n) => `assets/${n}.jpg`;

  const ESPECIES = [
    { id: "filhote", nome: "Filhote", foto: img("filhote") },
    { id: "dourada", nome: "Dourada", foto: img("dourada") },
    { id: "pescada", nome: "Pescada Amarela", foto: img("pescada") },
    { id: "gurijuba", nome: "Gurijuba", foto: img("gurijuba") },
    { id: "piramutaba", nome: "Piramutaba", foto: img("piramutaba") },
    { id: "camarao", nome: "Camarão Rosa", foto: img("camarao") },
  ];

  const BARCOS = [
    { id: "estrela", nome: "B/M Estrela do Mar", mestre: "Mestre Raimundo", status: "atracado", chegada: "Atracado desde 05:40", porto: "Ver-o-Peso, Belém", whatsapp: "5591988887777" },
    { id: "saopedro", nome: "B/M São Pedro", mestre: "Mestre Zé Maria", status: "chegando", chegada: "Chega hoje ~16:30", porto: "Porto de Vigia", whatsapp: "5591977776666" },
    { id: "deusdara", nome: "B/M Deus Dará", mestre: "Mestre Benedito", status: "mar", chegada: "Previsão: amanhã 07:00", porto: "Bragança", whatsapp: "5591966665555" },
  ];

  const PESSOAS = [
    { id: "p1", nome: "Peixaria Bom Jesus", tipo: "atravessador", whatsapp: "5591991112222" },
    { id: "p2", nome: "Seu Antônio do Mercado", tipo: "atravessador", whatsapp: "5591992223333" },
    { id: "p3", nome: "Restaurante Sabor Marajoara", tipo: "cliente", whatsapp: "5591993334444" },
    { id: "p4", nome: "Dona Socorro", tipo: "cliente", whatsapp: "5591994445555" },
    { id: "p5", nome: "Mestre Zé Maria", tipo: "tripulante", whatsapp: "5591977776666" },
    { id: "p6", nome: "Fábrica de Gelo do Porto", tipo: "fornecedor", whatsapp: "5591995556666" },
  ];

  const LOTES = [
    { id: "l1", barcoId: "estrela", especieId: "filhote", kgTotal: 420, kgReservado: 180, precoKg: 18 },
    { id: "l2", barcoId: "estrela", especieId: "pescada", kgTotal: 310, kgReservado: 90, precoKg: 22.9 },
    { id: "l3", barcoId: "estrela", especieId: "dourada", kgTotal: 260, kgReservado: 200, precoKg: 16.5 },
    { id: "l4", barcoId: "estrela", especieId: "camarao", kgTotal: 80, kgReservado: 20, precoKg: 45 },
    { id: "l5", barcoId: "saopedro", especieId: "gurijuba", kgTotal: 540, kgReservado: 120, precoKg: 14 },
    { id: "l6", barcoId: "saopedro", especieId: "piramutaba", kgTotal: 700, kgReservado: 300, precoKg: 11.5 },
    { id: "l7", barcoId: "saopedro", especieId: "pescada", kgTotal: 200, kgReservado: 0, precoKg: 21.5 },
    { id: "l8", barcoId: "deusdara", especieId: "filhote", kgTotal: 380, kgReservado: 50, precoKg: 17.2 },
    { id: "l9", barcoId: "deusdara", especieId: "camarao", kgTotal: 150, kgReservado: 40, precoKg: 42 },
  ];

  const ENCOMENDAS = [
    { id: "e1", barcoId: "estrela", loteId: "l1", comprador: "Peixaria Bom Jesus", tipo: "atravessador", whatsapp: "5591991112222", especieId: "filhote", kg: 120, precoKg: 18, status: "aceito", criadoEm: "06:12" },
    { id: "e2", barcoId: "estrela", loteId: "l3", comprador: "Seu Antônio do Mercado", tipo: "atravessador", whatsapp: "5591992223333", especieId: "dourada", kg: 200, precoKg: 16.5, status: "enviado", criadoEm: "07:03" },
    { id: "e3", barcoId: "estrela", loteId: "l2", comprador: "Restaurante Sabor Marajoara", tipo: "cliente", whatsapp: "5591993334444", especieId: "pescada", kg: 40, precoKg: 22.9, status: "separado", corte: "Filé", entrega: "entrega", criadoEm: "07:45" },
    { id: "e4", barcoId: "estrela", loteId: "l4", comprador: "Dona Socorro", tipo: "cliente", whatsapp: "5591994445555", especieId: "camarao", kg: 5, precoKg: 45, status: "enviado", corte: "Inteiro", entrega: "retirada", criadoEm: "08:20" },
    { id: "e5", barcoId: "estrela", loteId: "l1", comprador: "Peixaria Bom Jesus", tipo: "atravessador", whatsapp: "5591991112222", especieId: "filhote", kg: 60, precoKg: 18, status: "entregue", criadoEm: "05:55" },
  ];

  const LANCAMENTOS = [
    { id: "f1", descricao: "Venda para Peixaria Bom Jesus", valor: 1200, tipo: "entrada", data: "Hoje 06:30" },
    { id: "f2", descricao: "Gasto com Gelo e Óleo Diesel", valor: 450, tipo: "saida", data: "Hoje 05:10" },
    { id: "f3", descricao: "Seu Antônio do Mercado (fiado)", valor: 3300, tipo: "fiado", data: "Hoje 07:05" },
    { id: "f4", descricao: "Venda Restaurante Sabor Marajoara", valor: 916, tipo: "fiado", data: "Hoje 07:50" },
    { id: "f5", descricao: "Rancho da tripulação", valor: 680, tipo: "saida", data: "Ontem" },
    { id: "f6", descricao: "Venda direta no porto", valor: 2150, tipo: "entrada", data: "Ontem" },
  ];

  const PORTOS = [
    { id: "belem", nome: "Belém / Porto da Palha", base: [{ hora: "02:14", tipo: "cheia", altura: 3.1 }, { hora: "08:32", tipo: "seca", altura: 0.4 }, { hora: "14:41", tipo: "cheia", altura: 3.3 }, { hora: "20:58", tipo: "seca", altura: 0.3 }] },
    { id: "salinopolis", nome: "Salinópolis", base: [{ hora: "00:48", tipo: "cheia", altura: 5.2 }, { hora: "07:05", tipo: "seca", altura: 0.2 }, { hora: "13:16", tipo: "cheia", altura: 5.5 }, { hora: "19:30", tipo: "seca", altura: 0.1 }] },
    { id: "vigia", nome: "Vigia", base: [{ hora: "01:30", tipo: "cheia", altura: 4.0 }, { hora: "07:48", tipo: "seca", altura: 0.5 }, { hora: "13:58", tipo: "cheia", altura: 4.2 }, { hora: "20:12", tipo: "seca", altura: 0.4 }] },
    { id: "santarem", nome: "Santarém", base: [{ hora: "05:10", tipo: "cheia", altura: 0.9 }, { hora: "11:25", tipo: "seca", altura: 0.5 }, { hora: "17:35", tipo: "cheia", altura: 1.0 }, { hora: "23:50", tipo: "seca", altura: 0.5 }] },
  ];
  const FASES = ["Lua Nova", "Lua Crescente", "Lua Cheia", "Lua Minguante"];
  /** Tábua estimada: maré atrasa ~50 min por dia; fase da lua muda a cada ~7 dias. */
  function tabuaMare(portoId, diasAFrente) {
    const p = PORTOS.find((x) => x.id === portoId) || PORTOS[0];
    const eventos = p.base.map((e) => {
      const [h, m] = e.hora.split(":").map(Number);
      const t = (h * 60 + m + diasAFrente * 50) % 1440;
      return Object.assign({}, e, { hora: `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}` });
    }).sort((a, b) => a.hora.localeCompare(b.hora));
    const amp = Math.max.apply(null, eventos.map((e) => e.altura)) - Math.min.apply(null, eventos.map((e) => e.altura));
    const correnteza = amp > 4 ? "forte" : amp > 2 ? "moderada" : "fraca";
    return { porto: p.nome, eventos, amplitude: amp, correnteza, lua: FASES[Math.floor(1 + diasAFrente / 7) % 4] };
  }

  const DEFESO = [
    { especie: "Mapará", status: "defeso", periodo: "01/nov a 28/fev", regra: "Proibido pescar, transportar e vender durante a desova." },
    { especie: "Caranguejo-uçá", status: "defeso", periodo: "Andadas: jan a mar", regra: "Proibida a captura nos dias de andada (lua cheia e nova)." },
    { especie: "Camarão Rosa", status: "atencao", periodo: "Defeso: 15/dez a 15/fev", regra: "Liberado agora, mas o defeso começa dia 15/dez." },
    { especie: "Gurijuba", status: "atencao", periodo: "Ano todo", regra: "Tamanho mínimo: 60 cm. Abaixo disso devolva pro rio." },
    { especie: "Pescada Amarela", status: "liberado", periodo: "Ano todo", regra: "Liberada. Respeite a malha mínima da rede." },
    { especie: "Filhote", status: "liberado", periodo: "Ano todo", regra: "Liberado." },
  ];

  const CLIMA = {
    resumo: "Sol entre nuvens, pancadas à tarde",
    temp: 31,
    horas: [
      { hora: "Agora", icone: "sol", chuva: 10, vento: 14, rajada: 22 },
      { hora: "12h", icone: "nuvem", chuva: 30, vento: 18, rajada: 28 },
      { hora: "15h", icone: "chuva", chuva: 80, vento: 24, rajada: 42 },
      { hora: "18h", icone: "chuva", chuva: 60, vento: 20, rajada: 34 },
      { hora: "21h", icone: "nuvem", chuva: 20, vento: 12, rajada: 18 },
    ],
  };

  const DIREITOS = [
    { id: "rgp", titulo: "RGP – Registro Geral da Pesca", texto: "Carteira de pescador do Ministério da Pesca. Sem ela não tem Seguro-Defeso.", prazo: "Manter ativo: relatório anual até 31/mar", onde: "Colônia de Pescadores ou app/site do MPA" },
    { id: "seguro", titulo: "Seguro-Defeso", texto: "Salário mínimo por mês durante o defeso da espécie que você pesca.", prazo: "Pedir até 120 dias após o início do defeso", onde: "INSS (app Meu INSS ou 135)" },
    { id: "inss", titulo: "INSS / Previdência", texto: "Como segurado especial você tem aposentadoria, auxílio-doença e salário-maternidade.", prazo: "Guarde notas de venda e comprovantes", onde: "Meu INSS ou ligue 135" },
    { id: "capitania", titulo: "Capitania dos Portos / NORMAM", texto: "Habilitação do mestre (POP/MAC) e documento do barco (TIE) em dia. Coletes pra todos.", prazo: "TIE: conferir validade todo ano", onde: "Capitania dos Portos da Amazônia Oriental" },
  ];

  const AVISOS = [
    { id: "a1", tipo: "colonia", titulo: "Reunião da Colônia Z-10", texto: "Sábado 9h na sede. Pauta: Seguro-Defeso do camarão.", data: "Hoje" },
    { id: "a2", tipo: "obra", titulo: "Trapiche do Porto da Palha", texto: "Lado norte interditado para reforma até sexta.", data: "Ontem" },
    { id: "a3", tipo: "saude", titulo: "Vacinação no porto", texto: "Gripe e tétano, quinta das 7h às 12h, ao lado do mercado.", data: "Ontem" },
    { id: "a4", tipo: "mutirao", titulo: "Mutirão de documentos", texto: "RGP e CPF no Ver-o-Peso dia 05. Leve RG e comprovante.", data: "2 dias" },
    { id: "a5", tipo: "alerta", titulo: "Alerta de ventania", texto: "Rajadas acima de 40 km/h na baía à tarde. Pequenas embarcações, cuidado.", data: "Hoje" },
  ];

  const OCORRENCIAS = [{ id: "o1", tipo: "Falta de gelo no trapiche", texto: "Fábrica de gelo parada desde ontem.", por: "Mestre Zé Maria", data: "Ontem" }];
  const REVENDAS = [];

  const CONFIG = { margemVitrinePct: 25, rajadaAlertaKmh: 30 };
  const precoVitrine = (precoKg, pct) => Math.round(precoKg * (1 + (pct == null ? CONFIG.margemVitrinePct : pct) / 100) * 100) / 100;

  // Perfis de demonstração (session.ts)
  const DEMO_USERS = {
    pescador: { nome: "Mestre Raimundo", telefone: "(91) 98888-7777", perfil: "pescador" },
    atravessador: { nome: "Peixaria Bom Jesus", telefone: "(91) 99111-2222", perfil: "atravessador" },
    cliente: { nome: "Dona Socorro", telefone: "(91) 99444-5555", perfil: "cliente" },
  };

  window.DATA = { ESPECIES, BARCOS, PESSOAS, LOTES, ENCOMENDAS, LANCAMENTOS, PORTOS, DEFESO, CLIMA, DIREITOS, AVISOS, OCORRENCIAS, REVENDAS };
  window.CONFIG = CONFIG;
  window.precoVitrine = precoVitrine;
  window.DEMO_USERS = DEMO_USERS;
  window.tabuaMare = tabuaMare;
})();
