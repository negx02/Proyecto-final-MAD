// HU-16 · Validación y normalización del texto de la barra de búsqueda

// Letras que no se descomponen con NFD y se reemplazan a mano (Nøkk → nokk)
const LETRAS_ESPECIALES = {
  ø: 'o',
  æ: 'ae',
  œ: 'oe',
  ß: 'ss',
  ł: 'l',
  đ: 'd',
  ı: 'i',
};

// Deja solo letras (incluidas las acentuadas: á, ä, ã, ø…); quita números, espacios y signos
export function soloLetras(texto = '') {
  return texto.replace(/[^\p{L}\p{M}]/gu, '').normalize('NFC');
}

// Minúsculas, sin acentos ni signos: "Jäger" → "jager", "Nøkk" → "nokk", "Solid Snake" → "solidsnake"
export function normalizarTexto(texto = '') {
  return texto
    .toLowerCase()
    .replace(/[øæœßłđı]/g, (letra) => LETRAS_ESPECIALES[letra])
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]/g, '');
}

// HU-17 · Operadores cuyo alias contiene el texto, sin los ya intentados.
// Primero los que empiezan con el texto y después el resto, cada grupo en orden alfabético.
export function filtrarOperadores(texto, lista, idsExcluidos = []) {
  const buscado = normalizarTexto(texto);
  if (!buscado) return [];

  const excluidos = new Set(idsExcluidos);
  return lista
    .filter((operador) => !excluidos.has(operador.id) && normalizarTexto(operador.alias).includes(buscado))
    .sort((a, b) => {
      const aEmpieza = normalizarTexto(a.alias).startsWith(buscado) ? 0 : 1;
      const bEmpieza = normalizarTexto(b.alias).startsWith(buscado) ? 0 : 1;
      return aEmpieza - bEmpieza || a.alias.localeCompare(b.alias, 'es');
    });
}
