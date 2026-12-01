export const ESTADOS = { VIGENTE: 'Vigente', RETIRADA: 'Retirada', ANULADA: 'Anulada' };

export const PARENTESCOS = { MADRE: 'Madre', PADRE: 'Padre', TUTOR: 'Tutor(a)', OTRO: 'Otro' };

/** Texto para comparar sin distinguir mayúsculas ni tildes. */
export const normalizar = (texto) =>
  String(texto ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** Valores distintos de una columna, ordenados, para llenar las listas de filtros. */
export const opcionesDe = (filas, campo) =>
  [...new Set(filas.map((fila) => fila[campo]).filter(Boolean))].sort((a, b) =>
    String(a).localeCompare(String(b), 'es', { numeric: true }),
  );
