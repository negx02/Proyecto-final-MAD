export const PISTAS = [
  { clave: 'gadget', titulo: 'Gadget primario', desbloqueaEn: 4 },
  { clave: 'arma', titulo: 'Calibre / Arma', desbloqueaEn: 7 },
];

// Estado de una pista según los intentos usados
export function estadoPista(pista, usados) {
  const faltan = Math.max(0, pista.desbloqueaEn - usados);
  const desbloqueada = faltan === 0;

  let texto = 'Desbloqueada';
  if (!desbloqueada) {
    const restan = faltan === 1 ? 'Resta 1' : `Restan ${faltan}`;
    texto = `Desbloquea en ${pista.desbloqueaEn} intentos (${restan})`;
  }

  return {
    clave: pista.clave,
    titulo: pista.titulo,
    desbloqueada,
    faltan,
    texto,
    progreso: Math.min(usados, pista.desbloqueaEn) / pista.desbloqueaEn,
  };
}

export function estadoPistas(usados) {
  return PISTAS.map((pista) => estadoPista(pista, usados));
}

export function contenidoPista(clave, objetivo) {
  if (clave === 'gadget') {
    return [{ etiqueta: '', valor: objetivo.gadgetPrimario }];
  }
  if (clave === 'arma') {
    return [
      { etiqueta: 'Primarias', valor: objetivo.armasPrimarias.join(', ') || 'Ninguna' },
      { etiqueta: 'Secundarias', valor: objetivo.armasSecundarias.join(', ') || 'Ninguna' },
    ];
  }
  return [];
}