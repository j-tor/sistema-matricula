require('reflect-metadata');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { MatriculasService } = require('../dist/modules/matriculas/matriculas.service');
const { ResponsablesService } = require('../dist/modules/responsables/responsables.service');

test('busca un responsable por identidad exacta con o sin guiones', async () => {
  const responsable = { idResponsable: 10, identidad: '0801-1985-00456' };
  const servicio = new ResponsablesService({ responsable: {
    findUnique: async ({ where }) => {
      assert.equal(where.activo, true);
      return where.identidad === responsable.identidad ? responsable : null;
    },
  } });
  assert.deepEqual(await servicio.buscar('0801198500456'), responsable);
  assert.deepEqual(await servicio.buscar('0801-1985-00456'), responsable);
  await assert.rejects(servicio.buscar('0801-1985-00457'), (error) => error.getStatus() === 404);
  await assert.rejects(servicio.buscar('0801'), (error) => error.getStatus() === 400);
});

test('dos hermanos quedan vinculados al mismo responsable sin duplicarlo ni sobrescribir sus datos', async () => {
  const ficha = {
    anioLectivo: 2026,
    salud: { padeceEnfermedad: false, tomaMedicamento: false, tieneProblemaFisico: false },
    matricula: { idCurso: 1, idSeccion: 1, jornada: 'Matutina' },
  };
  const responsables = new Map();
  const vinculos = [];
  const tx = {
    anioLectivo: { findUnique: async () => ({ activo: true }) },
    $queryRaw: async () => [{ anio: 2026 }],
    seccion: { findUnique: async () => ({ activo: true, anio: 2026, idCurso: 1, curso: { activo: true, nivel: 'BASICA' } }) },
    alumno: { findUnique: async ({ where }) => ({ idAlumno: where.idAlumno }) },
    responsable: {
      findUnique: async ({ where }) => where.identidad
        ? responsables.get(where.identidad)
        : [...responsables.values()].find(({ idResponsable }) => idResponsable === where.idResponsable),
      createMany: async ({ data, skipDuplicates }) => {
        assert.equal(skipDuplicates, true);
        assert.equal(responsables.has(data.identidad), false);
        responsables.set(data.identidad, { ...data, idResponsable: 10 });
      },
      findUniqueOrThrow: async ({ where }) => responsables.get(where.identidad),
    },
    alumnoResponsable: { upsert: async ({ create }) => vinculos.push(create) },
    matricula: { findFirst: async () => null, create: async ({ data }) => ({ ...data, idMatricula: data.idAlumno }) },
    saludMatricula: { create: async () => {} },
  };
  const servicio = new MatriculasService({ conAuditoria: async (_actor, operacion) => operacion(tx) });
  const responsable = {
    nombreCompleto: 'Juan López', identidad: '0801-1985-00456', parentesco: 'PADRE', celular: '9999-8888',
  };
  const primera = await servicio.crear({ ...ficha, idAlumno: 1, responsable }, 5);
  await servicio.crear({
    ...ficha, idAlumno: 2, responsable: { idResponsable: primera.idResponsable, parentesco: 'PADRE' },
  }, 5);
  await servicio.crear({ ...ficha, idAlumno: 3, responsable: { ...responsable, celular: '9999-7777' } }, 5);
  assert.equal(responsables.size, 1);
  assert.equal(responsables.get(responsable.identidad).celular, '9999-8888');
  responsables.get(responsable.identidad).activo = false;
  await assert.rejects(servicio.crear({
    ...ficha, idAlumno: 4, responsable: { idResponsable: 10, parentesco: 'PADRE' },
  }, 5), (error) => error.getStatus() === 409);
  assert.deepEqual(vinculos, [1, 2, 3].map((idAlumno) => ({ idAlumno, idResponsable: 10, parentesco: 'PADRE' })));
  await assert.rejects(servicio.crear({
    ...ficha, idAlumno: 4, responsable: { idResponsable: 99, parentesco: 'PADRE' },
  }, 5), (error) => error.getStatus() === 404);
});
