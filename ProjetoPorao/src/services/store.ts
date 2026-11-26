import { useRef, useSyncExternalStore } from "react";
import { BARCOS, ENCOMENDAS, ESPECIES, LANCAMENTOS, LOTES, OCORRENCIAS, PESSOAS, REVENDAS, type Barco, type Encomenda, type Especie, type Lancamento, type LotePorao, type Ocorrencia, type Pessoa, type Revenda } from "./mockData";

/** Estado local em memória (mock). Substituído pela API Django quando estiver pronta. */
export type State = { barcos: Barco[]; lotes: LotePorao[]; encomendas: Encomenda[]; lancamentos: Lancamento[]; revendas: Revenda[]; ocorrencias: Ocorrencia[]; especies: Especie[]; pessoas: Pessoa[] };
const inicial = (): State => ({ barcos: BARCOS, lotes: LOTES, encomendas: ENCOMENDAS, lancamentos: LANCAMENTOS, revendas: REVENDAS, ocorrencias: OCORRENCIAS, especies: ESPECIES, pessoas: PESSOAS });
let state: State = inicial();
const listeners = new Set<() => void>();
/** Volta aos dados de exemplo (usado nos testes). */
export const resetState = () => { state = inicial(); listeners.forEach((l) => l()); };
export const getState = () => state;
export const setState = (fn: (s: State) => State) => { state = fn(state); listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };
export function useStore<T>(sel: (s: State) => T): T {
  // Cache per state snapshot so selectors that build new arrays stay stable.
  const ref = useRef<{ s: State; v: T } | null>(null);
  const get = () => {
    if (!ref.current || ref.current.s !== state) ref.current = { s: state, v: sel(state) };
    return ref.current.v;
  };
  return useSyncExternalStore(subscribe, get, get);
}
export const uid = () => Math.random().toString(36).slice(2, 9);
/** Nome/foto de uma espécie. Lê do estado, então vale pra peixe cadastrado na hora. */
export const especie = (id: string) => getState().especies.find((e) => e.id === id) ?? getState().especies[0]!;
