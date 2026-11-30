// HU-16 · Pruebas del filtro de letras y la normalización de la barra de búsqueda
// Uso: npm run probar:busqueda
import { soloLetras, normalizarTexto } from '../src/utils/busqueda.js';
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

if (fallos) {
  console.error(`\n${fallos} prueba(s) fallaron`);
  process.exit(1);
}
console.log('\nTodas las pruebas pasaron');
