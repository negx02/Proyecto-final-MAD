export const ATRIBUTOS = [
  { clave: 'bando', campo: 'bando', tipo: 'texto' },
  { clave: 'anio', campo: 'anioLanzamiento', tipo: 'numero', margen: 1 },
  { clave: 'unidad', campo: 'organizacion', tipo: 'texto' },
  { clave: 'pais', campo: 'pais', tipo: 'texto' },
  { clave: 'velocidad', campo: 'velocidad', tipo: 'numero', margen: 0 },
  { clave: 'salud', campo: 'salud', tipo: 'numero', margen: 0 },
];

export function compararAtributo(definicion, intento, objetivo) {
  const valorIntento = intento[definicion.campo];
  const valorObjetivo = objetivo[definicion.campo];
  const resultado = { atributo: definicion.clave, estado: 'no-coincide', direccion: null };

  if (valorIntento === valorObjetivo) {
    resultado.estado = 'coincide';
    return resultado;
  }

  if (definicion.tipo === 'numero') {
    resultado.direccion = valorIntento > valorObjetivo ? 'mayor' : 'menor';
    if (Math.abs(valorIntento - valorObjetivo) <= definicion.margen) resultado.estado = 'parcial';
  }

  return resultado;
}

// Compara un intento con el objetivo; devuelve los seis resultados en orden y si fue acierto
export function compararIntento(intento, objetivo) {
  return {
    acierto: intento.id === objetivo.id,
    atributos: ATRIBUTOS.map((definicion) => compararAtributo(definicion, intento, objetivo)),
  };
}
