import { estadoPartida, textoIntentos } from '../src/utils/resultado.js';
import { MAX_INTENTOS } from '../src/utils/intentos.js';

let fallos = 0;

function probar(descripcion, obtenido, esperado) {
  const ok = JSON.stringify(obtenido) === JSON.stringify(esperado);
  if (!ok) fallos++;
  console.log(`${ok ? '✔' : '✘'} ${descripcion}${ok ? '' : ` → se obtuvo ${JSON.stringify(obtenido)}, se esperaba ${JSON.stringify(esperado)}`}`);
}

const objetivo = { id: 'ash' };
const fallidos = (n) => Array.from({ length: n }, (_, i) => `op${i}`);

console.log('Estado de la partida');
probar('sin intentos → en curso', estadoPartida([], objetivo), { estado: 'en-curso', intentos: 0 });
probar('7 fallos → en curso', estadoPartida(fallidos(7), objetivo), { estado: 'en-curso', intentos: 7 });
probar('acierto al 1.º → victoria en 1', estadoPartida(['ash'], objetivo), { estado: 'victoria', intentos: 1 });
probar('acierto al 4.º → victoria en 4', estadoPartida([...fallidos(3), 'ash'], objetivo), { estado: 'victoria', intentos: 4 });
probar('acierto en el último intento → victoria', estadoPartida([...fallidos(MAX_INTENTOS - 1), 'ash'], objetivo), { estado: 'victoria', intentos: MAX_INTENTOS });
probar('8 fallos → derrota', estadoPartida(fallidos(MAX_INTENTOS), objetivo), { estado: 'derrota', intentos: MAX_INTENTOS });

console.log('\nTexto de intentos');
probar('1 intento', textoIntentos(1), '1 intento');
probar('5 intentos', textoIntentos(5), '5 intentos');

if (fallos) {
  console.log(`\n${fallos} prueba(s) fallaron`);
  process.exit(1);
}
console.log('\nTodas las pruebas pasaron');