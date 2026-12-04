
import { MAX_INTENTOS } from './intentos.js';


export function estadoPartida(ids, objetivo, maximo = MAX_INTENTOS) {
  const posicion = ids.indexOf(objetivo.id);
  if (posicion !== -1) return { estado: 'victoria', intentos: posicion + 1 };
  if (ids.length >= maximo) return { estado: 'derrota', intentos: ids.length };
  return { estado: 'en-curso', intentos: ids.length };
}

export function textoIntentos(intentos) {
  return `${intentos} ${intentos === 1 ? 'intento' : 'intentos'}`;
}