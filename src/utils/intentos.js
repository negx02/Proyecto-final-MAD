const CLAVE = 'r6sdle-intentos';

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

export function leerIntentos(hoy = new Date()) {
  const estado = leerEstado();
  if (!estado || estado.fecha !== claveFecha(hoy)) return [];
  return estado.ids.filter((id) => typeof id === 'string');
}

export function yaIntentado(id, hoy = new Date()) {
  return leerIntentos(hoy).includes(id);
}

export function registrarIntento(id, hoy = new Date()) {
  const ids = leerIntentos(hoy);
  if (ids.includes(id)) return false;
  guardarEstado({ fecha: claveFecha(hoy), ids: [...ids, id] });
  return true;
}