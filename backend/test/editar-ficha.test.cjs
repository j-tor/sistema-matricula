require('reflect-metadata');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { MatriculasService } = require('../dist/modules/matriculas/matriculas.service');

test('una ficha compartida exige confirmación antes de escribir y guarda ambos cambios en la transacción', async () => {
  const escrituras = [];
  const responsable = { celular: '9999-1111', fechaNacimiento: new Date('1980-01-01') };
  const tx = {
    matricula: { findUnique: async () => ({ idAlumno: 7 }) },
    $queryRaw: async (_sql, idResponsable, idAlumno) => {
      assert.deepEqual([idResponsable, idAlumno], [4, 7]);
      return [{ id_responsable: 4 }];
    },
    alumnoResponsable: { count: async ({ where }) => {
      assert.deepEqual(where, { idResponsable: 4, idAlumno: { not: 7 } });
      return 2;
    } },
    responsable: {
      findUniqueOrThrow: async () => responsable,
      update: async (cambio) => escrituras.push(cambio),
    },
    alumno: { update: async (cambio) => escrituras.push(cambio) },
  };
  const servicio = new MatriculasService({
    conAuditoria: async (actor, operacion) => {
      assert.equal(actor, 1);
      return operacion(tx);
    },
  });
  const ficha = {
    idResponsable: 4,
    alumno: { telefono: '9999-2222' },
    responsable: { celular: '9999-3333' },
  };

  await assert.rejects(servicio.actualizarFicha(3, ficha, 1), (error) => {
    assert.equal(error.getStatus(), 409);
    assert.equal(error.getResponse().codigo, 'RESPONSABLE_COMPARTIDO');
    assert.equal(error.getResponse().otrosAlumnos, 2);
    return true;
  });
  assert.deepEqual(escrituras, []);

  await servicio.actualizarFicha(3, {
    ...ficha,
    responsable: { celular: responsable.celular, fechaNacimiento: '1980-01-01' },
  }, 1);
  assert.deepEqual(escrituras, [{ where: { idAlumno: 7 }, data: ficha.alumno }]);
  escrituras.length = 0;

  await servicio.actualizarFicha(3, { ...ficha, confirmarResponsableCompartido: true }, 1);
  assert.deepEqual(escrituras, [
    { where: { idResponsable: 4 }, data: ficha.responsable },
    { where: { idAlumno: 7 }, data: ficha.alumno },
  ]);
});
