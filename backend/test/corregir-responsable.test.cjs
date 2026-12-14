const test = require('node:test');
const assert = require('node:assert/strict');
const { VinculosResponsablesService } = require('../dist/modules/alumnos/vinculos-responsables.service.js');

test('sustituye al responsable con el parentesco elegido y conserva el vínculo del hermano', async () => {
  const vinculos = [1, 2].map((idAlumno) => ({ idAlumno, idResponsable: 10, parentesco: 'MADRE' }));
  const alumnoResponsable = {
    findUnique: async ({ where: { idAlumno_idResponsable: clave } }) =>
      vinculos.find((fila) => fila.idAlumno === clave.idAlumno && fila.idResponsable === clave.idResponsable),
    upsert: async ({ create }) => vinculos.push(create),
    deleteMany: async ({ where }) => {
      const indice = vinculos.findIndex((fila) => fila.idAlumno === where.idAlumno && fila.idResponsable === where.idResponsable);
      if (indice < 0) return { count: 0 };
      vinculos.splice(indice, 1);
      return { count: 1 };
    },
    findMany: async ({ where }) => vinculos.filter((fila) => fila.idAlumno === where.idAlumno),
  };
  const service = new VinculosResponsablesService({
    alumnoResponsable,
    conAuditoria: async (_, operacion) => operacion({
      alumnoResponsable,
      responsable: { findUnique: async () => ({ idResponsable: 11, activo: true }) },
    }),
  });

  await assert.rejects(service.corregirResponsable(1, 10, '0801198500456', 7, 'INVALIDO'), { status: 400 });
  const resultado = await service.corregirResponsable(1, 10, '0801198500456', 7, 'PADRE');
  assert.deepEqual(resultado, [{ idAlumno: 1, idResponsable: 11, parentesco: 'PADRE' }]);
  assert.deepEqual(vinculos[0], { idAlumno: 2, idResponsable: 10, parentesco: 'MADRE' });
  await service.corregirResponsable(1, 11, null, 7);
  assert.deepEqual(vinculos, [{ idAlumno: 2, idResponsable: 10, parentesco: 'MADRE' }]);
});
