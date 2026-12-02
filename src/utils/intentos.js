// HU-17 · Intentos de la partida del día, guardados en localStorage.
// Al cambiar el día la lista empieza vacía.
const CLAVE = 'r6sdle-intentos';

// HU-19 · Total de intentos por partida (valor provisional: confirmar con el equipo)
export const MAX_INTENTOS = 8;

function claveFecha(fecha) {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

function leerEstado() {
  try {
    const estado = JSON.parse(localStorage.getItem(CLAVE));
    if (estado && typeof estado.fecha === 'string' && Array.isArray(estado.ids)) return estado;
  } catch {
  }
  return null;
}

function guardarEstado(estado) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(estado));
  } catch {
  }
}

// Ids de los operadores intentados hoy, en el orden en que se intentaron
export function leerIntentos(hoy = new Date()) {
  const estado = leerEstado();
  if (!estado || estado.fecha !== claveFecha(hoy)) return [];
  return estado.ids.filter((id) => typeof id === 'string');
}

export function yaIntentado(id, hoy = new Date()) {
  return leerIntentos(hoy).includes(id);
}

// Agrega el intento si no estaba; devuelve false si ya se había intentado
export function registrarIntento(id, hoy = new Date()) {
  const ids = leerIntentos(hoy);
  if (ids.includes(id)) return false;
  guardarEstado({ fecha: claveFecha(hoy), ids: [...ids, id] });
  return true;
}
