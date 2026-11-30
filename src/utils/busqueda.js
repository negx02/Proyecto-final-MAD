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
