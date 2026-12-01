import { numeroOperativo } from './diario.js';
import { operadores } from './operators.js';

function crearAzar(semilla) {
  let estado = semilla >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ordenDeRonda(lista, ronda) {
  const azar = crearAzar((ronda + 1) * 2654435761);
  const mezclada = [...lista].sort((a, b) => a.id.localeCompare(b.id));
  for (let i = mezclada.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [mezclada[i], mezclada[j]] = [mezclada[j], mezclada[i]];
  }
  return mezclada;
}

export function operadorDelDia(fecha = new Date(), lista = operadores) {
  const indiceDia = numeroOperativo(fecha) - 1;
  const ronda = Math.floor(indiceDia / lista.length);
  return ordenDeRonda(lista, ronda)[indiceDia % lista.length];
}