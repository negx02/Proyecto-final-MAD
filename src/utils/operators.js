// HU-15 · Acceso a los datos e imágenes de los operadores (src/data/operators.json)
import listaOperadores from '../data/operators.json' with { type: 'json' };

export const IMAGEN_GENERICA = '/images/operators/generico.svg';

export const operadores = listaOperadores;

// Quita acentos, espacios y signos para comparar alias ("nokk" encuentra a "Nøkk")
export function normalizarAlias(texto = '') {
  return texto
    .toLowerCase()
    .replace(/ø/g, 'o')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

const operadoresPorAlias = new Map(operadores.map((operador) => [normalizarAlias(operador.alias), operador]));

export function buscarOperador(alias) {
  return operadoresPorAlias.get(normalizarAlias(alias)) ?? null;
}

export function rutaImagen(operador) {
  return operador?.imagen || IMAGEN_GENERICA;
}

// Asigna la imagen del operador a un <img>; si no carga, muestra la imagen genérica
export function ponerImagenOperador(imagen, operador) {
  imagen.alt = operador ? operador.alias : 'Operador sin imagen';
  imagen.addEventListener(
    'error',
    () => {
      imagen.src = IMAGEN_GENERICA;
    },
    { once: true },
  );
  imagen.src = rutaImagen(operador);
  return imagen;
}

export function crearImagenOperador(operador) {
  const imagen = document.createElement('img');
  imagen.loading = 'lazy';
  imagen.width = 300;
  imagen.height = 500;
  return ponerImagenOperador(imagen, operador);
}
