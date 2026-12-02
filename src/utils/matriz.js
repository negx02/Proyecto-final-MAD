export const COLUMNAS = [
  { clave: 'bando', titulo: 'Bando' },
  { clave: 'anio', titulo: 'Año' },
  { clave: 'unidad', titulo: 'Unidad' },
  { clave: 'pais', titulo: 'País' },
  { clave: 'velocidad', titulo: 'Velocidad' },
  { clave: 'salud', titulo: 'Salud / Blindaje' },
];

const ICONOS = { correcto: '✓', parcial: '≈', incorrecto: '✕' };
const ESTADOS = { coincide: 'correcto', parcial: 'parcial', 'no-coincide': 'incorrecto' };

// Valor del INTENTO tal como se muestra en la celda
export function valorVisible(clave, operador) {
  switch (clave) {
    case 'bando':
      return operador.bando === 'atacante' ? 'Atacante' : 'Defensor';
    case 'anio':
      return String(operador.anioLanzamiento);
    case 'unidad':
      return operador.organizacion;
    case 'velocidad':
      return `${operador.velocidad} / 3`;
    case 'salud':
      return `${operador.salud} / 3`;
    default:
      return String(operador[clave]);
  }
}

const FLECHAS = {
  menor: { flecha: 'arriba', simbolo: '↑', texto: 'Es mayor' },
  mayor: { flecha: 'abajo', simbolo: '↓', texto: 'Es menor' },
};

export function describirCelda(resultado, intento) {
  const estado = ESTADOS[resultado.estado];
  const direccion = FLECHAS[resultado.direccion] ?? null;

  let texto;
  if (estado === 'correcto') texto = 'Correcto';
  else if (direccion) texto = estado === 'parcial' ? `Cercano · ${direccion.texto}` : direccion.texto;
  else texto = estado === 'parcial' ? 'Parcial' : 'Incorrecto';

  return {
    clave: resultado.atributo,
    estado,
    valor: valorVisible(resultado.atributo, intento),
    icono: ICONOS[estado],
    texto,
    flecha: direccion?.flecha ?? null,
    simboloFlecha: direccion?.simbolo ?? '',
  };
}

export function describirFila(comparacion, intento) {
  return comparacion.atributos.map((resultado) => describirCelda(resultado, intento));
}

export function contadorIntentos(usados, maximo) {
  return { usados, restantes: Math.max(0, maximo - usados) };
}