// Grados que ofrece el centro. El código y el nivel del curso salen del grado elegido,
// con los mismos valores que carga el backend en prisma/seed.ts.
export const GRADOS = [
  { nombre: 'Séptimo', codigo: '7mo', nivel: 'BASICA' },
  { nombre: 'Octavo', codigo: '8vo', nivel: 'BASICA' },
  { nombre: 'Noveno', codigo: '9no', nivel: 'BASICA' },
  { nombre: 'Décimo', codigo: '10mo', nivel: 'MEDIA' },
  { nombre: 'Undécimo', codigo: '11vo', nivel: 'MEDIA' },
  { nombre: 'Duodécimo', codigo: '12vo', nivel: 'MEDIA' },
];

export const ordenDeCurso = (curso) => Number.parseInt(curso.codigo, 10) || Number.MAX_SAFE_INTEGER;
