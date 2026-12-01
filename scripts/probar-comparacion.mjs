
import { numeroOperativo } from '../src/utils/diario.js';
import { operadorDelDia } from '../src/utils/objetivo.js';
import { compararIntento, ATRIBUTOS } from '../src/utils/comparacion.js';
import { operadores, buscarOperador } from '../src/utils/operators.js';

let fallos = 0;

function probar(descripcion, obtenido, esperado) {
  const ok = JSON.stringify(obtenido) === JSON.stringify(esperado);
  if (!ok) fallos++;
  console.log(`${ok ? '✔' : '✘'} ${descripcion}${ok ? '' : ` → se obtuvo ${JSON.stringify(obtenido)}, se esperaba ${JSON.stringify(esperado)}`}`);
}

const resumen = (resultado) => resultado.atributos.map((a) => `${a.atributo}:${a.estado}${a.direccion ? `/${a.direccion}` : ''}`);

console.log('Operador del día');
const hoy = new Date(2026, 10, 30, 8, 0, 0);
const mismoDiaTarde = new Date(2026, 10, 30, 23, 59, 59);
probar('el mismo día da el mismo operador (mañana y noche)', operadorDelDia(hoy).id, operadorDelDia(mismoDiaTarde).id);
probar('llamarlo dos veces da el mismo resultado', operadorDelDia(hoy).id, operadorDelDia(hoy).id);
probar('devuelve un operador que existe en la lista', Boolean(buscarOperador(operadorDelDia(hoy).alias)), true);

// La primera ronda empieza el 25/09/2025 (operativo 1) y dura tantos días como operadores hay
const total = operadores.length;
const diaDeRonda = (ronda, i) => new Date(2025, 8, 25 + ronda * total + i);
const idsRonda = (ronda) => Array.from({ length: total }, (_, i) => operadorDelDia(diaDeRonda(ronda, i)).id);

probar(`en una ronda de ${total} días no se repite ningún operador`, new Set(idsRonda(0)).size, total);
probar('la segunda ronda también recorre a todos sin repetir', new Set(idsRonda(1)).size, total);

const alReves = [...operadores].reverse();
probar('no depende del orden del JSON', operadorDelDia(hoy, alReves).id, operadorDelDia(hoy).id);

const antesDelInicio = new Date(2020, 0, 1);
probar('una fecha anterior al inicio usa el operativo 1', operadorDelDia(antesDelInicio).id, operadorDelDia(new Date(2025, 8, 25)).id);
probar('el operativo del día es un número válido', numeroOperativo(hoy) >= 1, true);

probar('la ronda siguiente usa otro orden', idsRonda(0).join() !== idsRonda(1).join(), true);

console.log('\nComparación: operadores iguales');
const ash = buscarOperador('ash');
const blitz = buscarOperador('blitz');
const igual = compararIntento(ash, ash);
probar('es acierto', igual.acierto, true);
probar('devuelve seis atributos', igual.atributos.length, 6);
probar('los seis coinciden', igual.atributos.every((a) => a.estado === 'coincide' && a.direccion === null), true);

console.log('\nComparación: operadores distintos');
const distinto = compararIntento(ash, blitz);
probar('no es acierto', distinto.acierto, false);
probar('el orden es bando, año, unidad, país, velocidad y salud', distinto.atributos.map((a) => a.atributo), ['bando', 'anio', 'unidad', 'pais', 'velocidad', 'salud']);
probar('el orden coincide con ATRIBUTOS', distinto.atributos.map((a) => a.atributo), ATRIBUTOS.map((a) => a.clave));
probar('Ash contra Blitz', resumen(distinto), [
  'bando:coincide',
  'anio:coincide',
  'unidad:no-coincide',
  'pais:no-coincide',
  'velocidad:no-coincide/mayor',
  'salud:no-coincide/menor',
]);

const defensor = operadores.find((op) => op.bando === 'defensor');
probar('bando distinto no coincide', compararIntento(ash, defensor).atributos[0].estado, 'no-coincide');
probar('bando distinto no lleva dirección', compararIntento(ash, defensor).atributos[0].direccion, null);

console.log('\nComparación: números (mayor / menor / cercano)');
const base = { id: 'a', bando: 'atacante', anioLanzamiento: 2018, unidad: 'X', pais: 'Y', velocidad: 2, salud: 2 };
const con = (cambios) => ({ ...base, id: 'b', ...cambios });
probar('año a 1 de distancia → parcial y mayor', resumen(compararIntento(con({ anioLanzamiento: 2019 }), base))[1], 'anio:parcial/mayor');
probar('año a 1 de distancia → parcial y menor', resumen(compararIntento(con({ anioLanzamiento: 2017 }), base))[1], 'anio:parcial/menor');
probar('año lejano mayor → no coincide / mayor', resumen(compararIntento(con({ anioLanzamiento: 2024 }), base))[1], 'anio:no-coincide/mayor');
probar('año lejano menor → no coincide / menor', resumen(compararIntento(con({ anioLanzamiento: 2015 }), base))[1], 'anio:no-coincide/menor');
probar('velocidad mayor', resumen(compararIntento(con({ velocidad: 3 }), base))[4], 'velocidad:no-coincide/mayor');
probar('velocidad menor', resumen(compararIntento(con({ velocidad: 1 }), base))[4], 'velocidad:no-coincide/menor');
probar('salud mayor', resumen(compararIntento(con({ salud: 3 }), base))[5], 'salud:no-coincide/mayor');
probar('salud menor', resumen(compararIntento(con({ salud: 1 }), base))[5], 'salud:no-coincide/menor');

console.log('\nCompara cada operador contra todos los demás sin errores');
let comparaciones = 0;
let comparacionesMal = 0;
for (const a of operadores) {
  for (const b of operadores) {
    const r = compararIntento(a, b);
    comparaciones++;
    if (r.atributos.length !== 6 || r.acierto !== (a.id === b.id)) comparacionesMal++;
  }
}
probar(`${comparaciones} comparaciones correctas`, comparacionesMal, 0);

console.log(fallos === 0 ? '\nTodas las pruebas pasaron' : `\n${fallos} prueba(s) fallaron`);
process.exit(fallos === 0 ? 0 : 1);