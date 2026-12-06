require('reflect-metadata');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const {
  encargadoListadoSelect,
  incluyeSalud,
  matriculaListadoSelect,
  matriculaTotalesSelect,
} = require('../dist/modules/reportes/consultas-seguras');
const { MatriculasService } = require('../dist/modules/matriculas/matriculas.service');
const { ReportesService } = require('../dist/modules/reportes/reportes.service');

test('incluyeSalud detecta la relación de salud en cualquier nivel', () => {
  assert.equal(incluyeSalud({ salud: true }), true);
  assert.equal(incluyeSalud({ matriculas: { select: { salud: { select: { padeceEnfermedad: true } } } } }), true);
  assert.equal(incluyeSalud({ idMatricula: true, alumno: { select: { nombreCompleto: true } } }), false);
});

test('las consultas seguras de listados, inicio y exportes no piden datos de salud', () => {
  assert.equal(incluyeSalud(matriculaListadoSelect), false);
  assert.equal(incluyeSalud(matriculaTotalesSelect), false);
  assert.equal(incluyeSalud(encargadoListadoSelect({ alumno: { activo: true } })), false);
});

test('el listado de matrículas usa la consulta segura y no devuelve salud', async () => {
  let seleccion;
  const servicio = new MatriculasService({
    matricula: {
      findMany: async ({ select }) => {
        seleccion = select;
        return [{
          idMatricula: 1, idAlumno: 1, idSeccion: 1, anio: 2026, estado: 'VIGENTE',
          alumno: { nombreCompleto: 'Ana López', identidad: '0801200100001', fechaNacimiento: new Date('2012-01-01') },
          seccion: { numero: 1, curso: { codigo: '7mo' }, bachillerato: null },
        }];
      },
    },
    $queryRaw: async () => [{ fechaUtc: new Date('2026-06-01T12:00:00Z') }],
  });

  const [fila] = await servicio.listar('2026', undefined);
  assert.equal(incluyeSalud(seleccion), false);
  assert.equal(incluyeSalud(fila), false);
});

test('el listado de encargados usa la consulta segura', async () => {
  let seleccion;
  const servicio = new ReportesService({
    responsable: { findMany: async ({ select }) => { seleccion = select; return []; } },
  });

  await servicio.listarEncargados();
  assert.equal(incluyeSalud(seleccion), false);
});
