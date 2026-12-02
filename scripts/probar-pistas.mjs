
import { PISTAS, estadoPista, estadoPistas, contenidoPista } from '../src/utils/pistas.js';
import { operadores, buscarOperador } from '../src/utils/operators.js';

let fallos = 0;

function probar(descripcion, obtenido, esperado) {
  const ok = JSON.stringify(obtenido) === JSON.stringify(esperado);
  if (!ok) fallos++;
  console.log(`${ok ? '✔' : '✘'} ${descripcion}${ok ? '' : ` → se obtuvo ${JSON.stringify(obtenido)}, se esperaba ${JSON.stringify(esperado)}`}`);
}

const [gadget, arma] = PISTAS;
const bloqueadas = (usados) => estadoPistas(usados).map((p) => !p.desbloqueada);

console.log('Tarjetas');
probar('hay dos tarjetas con estos títulos', PISTAS.map((p) => p.titulo), ['Gadget primario', 'Calibre / Arma']);
probar('el gadget se desbloquea a los 4 intentos y el arma a los 7', PISTAS.map((p) => p.desbloqueaEn), [4, 7]);

console.log('\nBloqueadas al iniciar');
probar('con 0 intentos las dos están bloqueadas', bloqueadas(0), [true, true]);
probar('con 0 intentos faltan 4 y 7', estadoPistas(0).map((p) => p.faltan), [4, 7]);

console.log('\nTexto de la tarjeta bloqueada');
probar('ejemplo del issue: 2 intentos → «Desbloquea en 4 intentos (Restan 2)»', estadoPista(gadget, 2).texto, 'Desbloquea en 4 intentos (Restan 2)');
probar('0 intentos en el gadget', estadoPista(gadget, 0).texto, 'Desbloquea en 4 intentos (Restan 4)');
probar('3 intentos en el gadget → falta 1', estadoPista(gadget, 3).texto, 'Desbloquea en 4 intentos (Resta 1)');
probar('0 intentos en el arma', estadoPista(arma, 0).texto, 'Desbloquea en 7 intentos (Restan 7)');
probar('4 intentos en el arma', estadoPista(arma, 4).texto, 'Desbloquea en 7 intentos (Restan 3)');

console.log('\nDesbloqueo a los 4 intentos');
probar('con 3 intentos sigue bloqueado el gadget', bloqueadas(3), [true, true]);
probar('con 4 intentos se desbloquea el gadget', bloqueadas(4), [false, true]);
probar('con 6 intentos el arma sigue bloqueada', bloqueadas(6), [false, true]);

console.log('\nDesbloqueo a los 7 intentos');
probar('con 7 intentos se desbloquean las dos', bloqueadas(7), [false, false]);
probar('con 12 intentos siguen desbloqueadas', bloqueadas(12), [false, false]);
probar('desbloqueada ya no tiene intentos que faltan', estadoPistas(7).map((p) => p.faltan), [0, 0]);
probar('texto de una pista desbloqueada', estadoPista(gadget, 4).texto, 'Desbloqueada');

console.log('\nBarra de progreso');
probar('progreso 0, 50 % y 100 %', [estadoPista(gadget, 0).progreso, estadoPista(gadget, 2).progreso, estadoPista(gadget, 9).progreso], [0, 0.5, 1]);

console.log('\nContenido (operador objetivo)');
const ash = buscarOperador('ash');
probar('gadget de Ash', contenidoPista('gadget', ash), [{ etiqueta: '', valor: 'Breaching Round' }]);
probar('armas de Ash', contenidoPista('arma', ash), [
  { etiqueta: 'Primarias', valor: 'G36C, R4-C' },
  { etiqueta: 'Secundarias', valor: '5.7 USG, M45 MEUSOC' },
]);
const blackbeard = buscarOperador('blackbeard');
probar('operador sin arma secundaria dice «Ninguna»', contenidoPista('arma', blackbeard)[1].valor, 'Ninguna');
probar('pista desconocida no devuelve nada', contenidoPista('otra', ash), []);

let vacios = 0;
for (const operador of operadores) {
  for (const pista of PISTAS) {
    if (contenidoPista(pista.clave, operador).some((linea) => !linea.valor)) vacios++;
  }
}
probar(`los ${operadores.length} operadores tienen contenido en las dos pistas`, vacios, 0);

console.log(fallos === 0 ? '\nTodas las pruebas pasaron' : `\n${fallos} prueba(s) fallaron`);
process.exit(fallos === 0 ? 0 : 1);