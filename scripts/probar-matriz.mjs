import { compararIntento } from '../src/utils/comparacion.js';
import { COLUMNAS, describirCelda, describirFila, valorVisible, contadorIntentos } from '../src/utils/matriz.js';
import { buscarOperador, operadores } from '../src/utils/operators.js';
import { MAX_INTENTOS } from '../src/utils/intentos.js';

let fallos = 0;

function probar(descripcion, obtenido, esperado) {
  const ok = JSON.stringify(obtenido) === JSON.stringify(esperado);
  if (!ok) fallos++;
  console.log(`${ok ? '✔' : '✘'} ${descripcion}${ok ? '' : ` → se obtuvo ${JSON.stringify(obtenido)}, se esperaba ${JSON.stringify(esperado)}`}`);
}

const base = { id: 'a', bando: 'atacante', anioLanzamiento: 2018, unidad: 'X', pais: 'Y', velocidad: 2, salud: 2 };
const con = (cambios) => ({ ...base, id: 'b', ...cambios });
const celdas = (intento, objetivo = base) => describirFila(compararIntento(intento, objetivo), intento);
const celda = (clave, intento, objetivo = base) => celdas(intento, objetivo).find((c) => c.clave === clave);

console.log('Columnas');
probar('columnas en orden', COLUMNAS.map((c) => c.titulo), ['Bando', 'Año', 'Unidad', 'País', 'Velocidad', 'Salud / Blindaje']);
probar('una celda por columna', celdas(con({})).map((c) => c.clave), COLUMNAS.map((c) => c.clave));

console.log('\nColores y textos');
const igual = celdas(base, base);
probar('todo coincide → verde', igual.every((c) => c.estado === 'correcto'), true);
probar('todo coincide → texto «Correcto» con ícono', igual.every((c) => c.texto === 'Correcto' && c.icono === '✓'), true);
probar('todo coincide → sin flechas', igual.every((c) => c.flecha === null), true);
probar('texto distinto → rojo e «Incorrecto»', [celda('unidad', con({ unidad: 'Z' })).estado, celda('unidad', con({ unidad: 'Z' })).texto], ['incorrecto', 'Incorrecto']);
probar('texto distinto → ícono ✕ y sin flecha', [celda('pais', con({ pais: 'Z' })).icono, celda('pais', con({ pais: 'Z' })).flecha], ['✕', null]);
probar('bando distinto → rojo', celda('bando', con({ bando: 'defensor' })).estado, 'incorrecto');

console.log('\nFlechas (apuntan hacia dónde está el objetivo)');
probar('intento menor → objetivo mayor → flecha arriba y «Es mayor»', [celda('velocidad', con({ velocidad: 1 })).flecha, celda('velocidad', con({ velocidad: 1 })).texto, celda('velocidad', con({ velocidad: 1 })).simboloFlecha], ['arriba', 'Es mayor', '↑']);
probar('intento mayor → objetivo menor → flecha abajo y «Es menor»', [celda('velocidad', con({ velocidad: 3 })).flecha, celda('velocidad', con({ velocidad: 3 })).texto, celda('velocidad', con({ velocidad: 3 })).simboloFlecha], ['abajo', 'Es menor', '↓']);
probar('salud: objetivo mayor → arriba', celda('salud', con({ salud: 1 })).flecha, 'arriba');
probar('salud: objetivo menor → abajo', celda('salud', con({ salud: 3 })).flecha, 'abajo');
probar('año lejano anterior al objetivo → arriba, rojo', [celda('anio', con({ anioLanzamiento: 2015 })).flecha, celda('anio', con({ anioLanzamiento: 2015 })).estado], ['arriba', 'incorrecto']);
probar('año lejano posterior al objetivo → abajo, rojo', [celda('anio', con({ anioLanzamiento: 2024 })).flecha, celda('anio', con({ anioLanzamiento: 2024 })).estado], ['abajo', 'incorrecto']);
probar('en celdas que coinciden no hay flecha', celda('anio', con({})).flecha, null);

console.log('\nAmarillo (cercano / parcial)');
const cercano = celda('anio', con({ anioLanzamiento: 2017 }));
probar('año a 1 de distancia → amarillo', cercano.estado, 'parcial');
probar('año cercano conserva ícono, flecha y texto', [cercano.icono, cercano.flecha, cercano.texto], ['≈', 'arriba', 'Cercano · Es mayor']);
probar('parcial sin dirección (texto) → «Parcial»', describirCelda({ atributo: 'pais', estado: 'parcial', direccion: null }, base).texto, 'Parcial');

console.log('\nValores mostrados');
probar('bando atacante', valorVisible('bando', base), 'Atacante');
probar('bando defensor', valorVisible('bando', con({ bando: 'defensor' })), 'Defensor');
probar('año', valorVisible('anio', base), '2018');
probar('velocidad con escala de 1 a 3', valorVisible('velocidad', base), '2 / 3');
probar('salud con escala de 1 a 3', valorVisible('salud', con({ salud: 3 })), '3 / 3');
probar('unidad y país', [valorVisible('unidad', base), valorVisible('pais', base)], ['X', 'Y']);

console.log('\nOperadores reales');
const ash = buscarOperador('ash');
const blitz = buscarOperador('blitz');
const filaReal = celdas(ash, blitz);
probar('Ash contra Blitz: estados', filaReal.map((c) => c.estado), ['correcto', 'correcto', 'incorrecto', 'incorrecto', 'incorrecto', 'incorrecto']);
probar('Ash contra Blitz: velocidad 3 vs 2 → flecha abajo', filaReal[4].flecha, 'abajo');
probar('Ash contra Blitz: salud 1 vs 2 → flecha arriba', filaReal[5].flecha, 'arriba');

let celdasMal = 0;
for (const a of operadores) {
  for (const b of operadores) {
    for (const c of celdas(a, b)) {
      const flechaOk = ['anio', 'velocidad', 'salud'].includes(c.clave) || c.flecha === null;
      const textoOk = c.estado !== 'correcto' || (c.texto === 'Correcto' && c.flecha === null);
      if (!c.valor || !c.icono || !c.texto || !flechaOk || !textoOk) celdasMal++;
    }
  }
}
probar('todas las celdas de todas las combinaciones tienen valor, ícono y texto', celdasMal, 0);

console.log('\nContador de intentos');
probar('sin intentos', contadorIntentos(0, MAX_INTENTOS), { usados: 0, restantes: MAX_INTENTOS });
probar('3 intentos usados', contadorIntentos(3, MAX_INTENTOS), { usados: 3, restantes: MAX_INTENTOS - 3 });
probar('nunca hay restantes negativos', contadorIntentos(MAX_INTENTOS + 2, MAX_INTENTOS).restantes, 0);

console.log(fallos === 0 ? '\nTodas las pruebas pasaron' : `\n${fallos} prueba(s) fallaron`);
process.exit(fallos === 0 ? 0 : 1);