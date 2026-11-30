// HU-15 · Comprueba que src/data/operators.json se importa y cumple la estructura acordada.
// Uso: npm run verificar:operadores
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { operadores, buscarOperador, normalizarAlias, IMAGEN_GENERICA } from '../src/utils/operators.js';

const publico = fileURLToPath(new URL('../public', import.meta.url));
const errores = [];

const textos = ['id', 'alias', 'nombreReal', 'temporada', 'unidad', 'pais', 'gadgetPrimario', 'imagen'];
const listas = ['especialidades', 'gadgetsSecundarios', 'armasPrimarias', 'armasSecundarias'];

for (const op of operadores) {
  const nombre = op.alias ?? op.id ?? '(sin alias)';
  for (const campo of textos) {
    if (typeof op[campo] !== 'string' || op[campo].trim() === '') errores.push(`${nombre}: falta "${campo}"`);
  }
  for (const campo of listas) {
    if (!Array.isArray(op[campo])) errores.push(`${nombre}: "${campo}" debe ser una lista`);
  }
  if (!['atacante', 'defensor'].includes(op.bando)) errores.push(`${nombre}: bando inválido "${op.bando}"`);
  if (!Number.isInteger(op.anioLanzamiento) || op.anioLanzamiento < 2015) {
    errores.push(`${nombre}: año de lanzamiento inválido`);
  }
  for (const campo of ['velocidad', 'salud']) {
    if (![1, 2, 3].includes(op[campo])) errores.push(`${nombre}: ${campo} debe ser 1, 2 o 3`);
  }
  if (op.armasPrimarias?.length === 0) errores.push(`${nombre}: sin armas primarias`);
  if (op.imagen && !existsSync(`${publico}${op.imagen}`)) errores.push(`${nombre}: no existe ${op.imagen}`);
}

const alias = operadores.map((op) => normalizarAlias(op.alias));
const repetidos = alias.filter((a, i) => alias.indexOf(a) !== i);
if (repetidos.length) errores.push(`Alias repetidos: ${[...new Set(repetidos)].join(', ')}`);

if (!existsSync(`${publico}${IMAGEN_GENERICA}`)) errores.push(`No existe la imagen genérica ${IMAGEN_GENERICA}`);
if (buscarOperador('nokk')?.id !== 'nokk') errores.push('buscarOperador("nokk") no encontró a Nøkk');

const atacantes = operadores.filter((op) => op.bando === 'atacante').length;
console.log(`${operadores.length} operadores (${atacantes} atacantes, ${operadores.length - atacantes} defensores)`);

if (errores.length) {
  console.error(`\n${errores.length} error(es):\n- ${errores.join('\n- ')}`);
  process.exit(1);
}
console.log('operators.json OK');
