/** Ajustes de negócio centralizados (no futuro virão de /api/config/). */
export const CONFIG = {
  /** Margem/taxa aplicada sobre o preço do pescador na vitrine do cliente final, em %. */
  margemVitrinePct: 25,
  /** Rajada (km/h) a partir da qual mostramos cautela para pequenas embarcações. */
  rajadaAlertaKmh: 30,
};
export const precoVitrine = (precoKg: number, pct = CONFIG.margemVitrinePct) => Math.round(precoKg * (1 + pct / 100) * 100) / 100;
