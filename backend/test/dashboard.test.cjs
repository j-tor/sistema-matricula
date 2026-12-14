require('reflect-metadata');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { DashboardService } = require('../dist/modules/dashboard/dashboard.service');
const { incluyeSalud } = require('../dist/modules/reportes/consultas-seguras');

const hoy = new Date('2026-03-10T00:00:00Z');
const dia = (n) => new Date(Date.UTC(2026, 2, n));

const cursos = [
  { idCurso: 1, codigo: '7mo', nivel: 'BASICA', activo: true },
  { idCurso: 4, codigo: '10mo', nivel: 'MEDIA', activo: true },
  { idCurso: 6, codigo: '12vo', nivel: 'MEDIA', activo: true },
];
const secciones = [
  { idSeccion: 1, idCurso: 1, numero: 1, activo: true, bachillerato: null },
  { idSeccion: 2, idCurso: 1, numero: 2, activo: true, bachillerato: null },
  { idSeccion: 3, idCurso: 4, numero: 1, activo: true, bachillerato: { nombre: 'Ciencias y Humanidades' } },
  { idSeccion: 4, idCurso: 4, numero: 2, activo: true, bachillerato: { nombre: 'Informática' } },
  { idSeccion: 5, idCurso: 6, numero: 1, activo: false, bachillerato: { nombre: 'Informática' } },
];
// Solo vigentes: el servicio filtra por estado en la consulta
const matriculas = [
  { idSeccion: 1, registradoPor: 1, fechaMatricula: dia(10) },
  { idSeccion: 1, registradoPor: 1, fechaMatricula: dia(9) },
  { idSeccion: 2, registradoPor: 2, fechaMatricula: dia(1) },
  { idSeccion: 3, registradoPor: 1, fechaMatricula: dia(10) },
  { idSeccion: 4, registradoPor: 2, fechaMatricula: dia(5) },
  { idSeccion: 4, registradoPor: 2, fechaMatricula: dia(2) },
];

function crearServicio(registro = {}) {
  return new DashboardService({
    matricula: {
      findMany: async (args) => {
        Object.assign(registro, args);
        return matriculas;
      },
    },
    curso: { findMany: async () => cursos },
    seccion: { findMany: async () => secciones },
    usuario: {
      findMany: async () => [
        { idUsuario: 1, nombreCompleto: 'Andrea Martínez' },
        { idUsuario: 2, nombreCompleto: 'José Lagos' },
      ],
    },
    $queryRaw: async () => [{ hoy, semana: dia(4) }],
  });
}

test('solo cuenta matrículas vigentes del año y sin leer datos de salud', async () => {
  const consulta = {};
  await crearServicio(consulta).resumen(2026, 1);
  assert.deepEqual(consulta.where, { anio: 2026, estado: 'VIGENTE' });
  assert.equal(incluyeSalud(consulta.select), false);
});

test('calcula los totales por curso, sección, bachillerato y matriculador', async () => {
  const resumen = await crearServicio().resumen(2026, 1);

  assert.equal(resumen.totales.matriculados, 6);
  assert.equal(resumen.totales.bachillerato, 3);
  assert.equal(resumen.totales.misMatriculas, 3);
  assert.equal(resumen.totales.porcentajeMias, 50);
  assert.equal(resumen.totales.nuevosSemana, 4);
  assert.equal(resumen.hoy.matriculas, 2);

  // 12vo solo tiene una sección desactivada y sin estudiantes: no aparece con secciones
  assert.deepEqual(resumen.porCurso, [
    { curso: '7mo', estudiantes: 3 },
    { curso: '10mo', estudiantes: 3 },
    { curso: '12vo', estudiantes: 0 },
  ]);
  assert.deepEqual(
    resumen.porSeccion.map(({ seccion, estudiantes }) => [seccion, estudiantes]),
    [['7mo-1', 2], ['7mo-2', 1], ['10mo-1', 1], ['10mo-2', 2]],
  );
  assert.deepEqual(resumen.porBachillerato, [
    { bachillerato: 'Informática', estudiantes: 2 },
    { bachillerato: 'Ciencias y Humanidades', estudiantes: 1 },
  ]);
  assert.deepEqual(
    resumen.porMatriculador.map(({ nombre, matriculas: n, porcentaje }) => [nombre, n, porcentaje]),
    [['Andrea Martínez', 3, 50], ['José Lagos', 3, 50]],
  );
});

test('los totales cuadran entre sí (igual que en los listados)', async () => {
  const resumen = await crearServicio().resumen(2026, 2);
  const suma = (filas) => filas.reduce((total, fila) => total + (fila.estudiantes ?? fila.matriculas), 0);
  assert.equal(suma(resumen.porCurso), resumen.totales.matriculados);
  assert.equal(suma(resumen.porSeccion), resumen.totales.matriculados);
  assert.equal(suma(resumen.porMatriculador), resumen.totales.matriculados);
  assert.equal(suma(resumen.porBachillerato), resumen.totales.bachillerato);
});

test('un año sin matrículas devuelve ceros', async () => {
  const servicio = new DashboardService({
    matricula: { findMany: async () => [] },
    curso: { findMany: async () => cursos },
    seccion: { findMany: async () => [] },
    usuario: { findMany: async () => [] },
    $queryRaw: async () => [{ hoy, semana: dia(4) }],
  });
  const resumen = await servicio.resumen(2025, 1);
  assert.equal(resumen.totales.matriculados, 0);
  assert.equal(resumen.totales.promedioPorCurso, 0);
  assert.equal(resumen.totales.porcentajeMias, 0);
  assert.deepEqual(resumen.porSeccion, []);
  assert.deepEqual(resumen.porBachillerato, []);
});
