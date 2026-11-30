// HU-16 · Pruebas del filtro de letras y la normalización de la barra de búsqueda
// Uso: npm run probar:busqueda
import { soloLetras, normalizarTexto, filtrarOperadores } from '../src/utils/busqueda.js';
import { leerIntentos, registrarIntento, yaIntentado } from '../src/utils/intentos.js';
import { operadores, buscarOperador } from '../src/utils/operators.js';

let fallos = 0;

function probar(descripcion, obtenido, esperado) {
  const ok = obtenido === esperado;
  if (!ok) fallos++;
  console.log(`${ok ? '✔' : '✘'} ${descripcion}${ok ? '' : ` → se obtuvo ${JSON.stringify(obtenido)}, se esperaba ${JSON.stringify(esperado)}`}`);
}

console.log('Entrada: solo letras');
probar('letras normales', soloLetras('Ash'), 'Ash');
probar('letras acentuadas', soloLetras('Jäger'), 'Jäger');
probar('ø', soloLetras('Nøkk'), 'Nøkk');
probar('ã', soloLetras('Capitão'), 'Capitão');
probar('ó, ñ, ü', soloLetras('Skopósñü'), 'Skopósñü');
probar('quita números', soloLetras('Ash123'), 'Ash');
probar('quita símbolos', soloLetras('A$h!#@%&*()_+-=.,;:?¿¡'), 'Ah');
probar('quita espacios', soloLetras('Solid Snake'), 'SolidSnake');
probar('quita emojis', soloLetras('Doc🙂'), 'Doc');
probar('acento suelto (NFD) se une a la letra', soloLetras('Jäger'), 'Jäger');
probar('solo números queda vacío', soloLetras('12345'), '');

console.log('\nNormalización');
probar('Jäger → jager', normalizarTexto('Jäger'), 'jager');
probar('Nøkk → nokk', normalizarTexto('Nøkk'), 'nokk');
probar('Capitão → capitao', normalizarTexto('Capitão'), 'capitao');
probar('Tubarão → tubarao', normalizarTexto('Tubarão'), 'tubarao');
probar('Skopós → skopos', normalizarTexto('Skopós'), 'skopos');
probar('MAYÚSCULAS → minúsculas', normalizarTexto('THERMITE'), 'thermite');
probar('Solid Snake → solidsnake', normalizarTexto('Solid Snake'), 'solidsnake');

console.log('\nBúsqueda');
probar('"jager" encuentra a Jäger', buscarOperador('jager')?.alias, 'Jäger');
probar('"NOKK" encuentra a Nøkk', buscarOperador('NOKK')?.alias, 'Nøkk');
probar('"capitao" encuentra a Capitão', buscarOperador('capitao')?.alias, 'Capitão');
probar('"solidsnake" encuentra a Solid Snake', buscarOperador('solidsnake')?.alias, 'Solid Snake');
probar('"xyz" no encuentra nada', buscarOperador('xyz'), null);
probar('texto vacío no encuentra nada', buscarOperador(''), null);

const noEncontrados = operadores.filter((op) => buscarOperador(soloLetras(op.alias))?.id !== op.id);
probar(`los ${operadores.length} alias escritos solo con letras encuentran a su operador`, noEncontrados.map((op) => op.alias).join(', '), '');

console.log('\nSugerencias (HU-17)');
const alias = (lista) => lista.map((op) => op.alias).join(', ');
probar('texto vacío no sugiere nada', filtrarOperadores('', operadores).length, 0);
probar('"th" → empiezan con th primero', alias(filtrarOperadores('th', operadores)), 'Thatcher, Thermite, Thorn, Thunderbird');
probar('"TH" no distingue mayúsculas', alias(filtrarOperadores('TH', operadores)), 'Thatcher, Thermite, Thorn, Thunderbird');
probar('"ag" → contiene el texto en medio', alias(filtrarOperadores('ag', operadores)), 'Jäger, Montagne');
probar('"ao" encuentra Capitão y Tubarão', alias(filtrarOperadores('ao', operadores)), 'Capitão, Tubarão');
probar('"ok" encuentra a Nøkk (ø = o)', alias(filtrarOperadores('ok', operadores)), 'Dokkaebi, Nøkk, Rook, Smoke');
probar('"snake" encuentra a Solid Snake', alias(filtrarOperadores('snake', operadores)), 'Solid Snake');
probar('excluye los ya intentados', alias(filtrarOperadores('th', operadores, ['thermite', 'thorn'])), 'Thatcher, Thunderbird');
probar('sin coincidencias → lista vacía', filtrarOperadores('qqq', operadores).length, 0);
probar('"a" → los que empiezan con a van primero', alias(filtrarOperadores('a', operadores).slice(0, 6)), 'Ace, Alibi, Amaru, Aruni, Ash, Azami');

console.log('\nIntentos guardados (HU-17)');
const memoria = new Map();
globalThis.localStorage = {
  getItem: (clave) => (memoria.has(clave) ? memoria.get(clave) : null),
  setItem: (clave, valor) => memoria.set(clave, String(valor)),
};
const hoy = new Date(2026, 10, 29, 10);
const manana = new Date(2026, 10, 30, 10);
probar('sin intentos al empezar', leerIntentos(hoy).length, 0);
probar('registrar un intento nuevo', registrarIntento('ash', hoy), true);
probar('registrar el mismo intento otra vez no se repite', registrarIntento('ash', hoy), false);
registrarIntento('jager', hoy);
probar('se guardan en orden', leerIntentos(hoy).join(','), 'ash,jager');
probar('yaIntentado', yaIntentado('jager', hoy), true);
probar('al día siguiente la lista empieza vacía', leerIntentos(manana).length, 0);
memoria.set('r6sdle-intentos', '{dañado');
probar('datos dañados no rompen la lectura', leerIntentos(hoy).length, 0);

if (fallos) {
  console.error(`\n${fallos} prueba(s) fallaron`);
  process.exit(1);
}
console.log('\nTodas las pruebas pasaron');
