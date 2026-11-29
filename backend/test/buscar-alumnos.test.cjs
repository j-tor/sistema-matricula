require('reflect-metadata');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { AlumnosService } = require('../dist/modules/alumnos/alumnos.service');
const { MatriculasService } = require('../dist/modules/matriculas/matriculas.service');

test('la búsqueda usa nombre y apellido sin distinguir mayúsculas y normaliza la identidad', async () => {
  const alumno = { idAlumno: 5, nombreCompleto: 'Ana López', identidad: '0801-2010-00123' };
  let filtros;
  const servicio = new AlumnosService({ alumno: { findMany: async ({ where }) => {
    filtros = where;
    return [alumno];
  } } });
  assert.deepEqual(await servicio.buscar('  López  Ana '), [alumno]);
  assert.deepEqual(filtros.OR[1].AND, [
    { nombreCompleto: { contains: 'López', mode: 'insensitive' } },
    { nombreCompleto: { contains: 'Ana', mode: 'insensitive' } },
  ]);
  await servicio.buscar('0801201000123');
  assert.deepEqual(filtros.OR[0], { identidad: { contains: alumno.identidad } });
  await servicio.buscar('%_');
  assert.equal(filtros.OR[0].identidad.contains, '\\%\\_');
  assert.throws(() => servicio.buscar(' '), (error) => error.getStatus() === 400);
});

test('la matrícula enlaza al alumno encontrado y evita modificarlo o duplicarlo', async () => {
  const alumno = { idAlumno: 5, identidad: '0801-2010-00123' };
  const ficha = {
    anioLectivo: 2026,
    responsable: { nombreCompleto: 'María López', identidad: '0801-1985-00456', parentesco: 'MADRE', celular: '9999-8888' },
    salud: { padeceEnfermedad: false, tomaMedicamento: false, tieneProblemaFisico: false },
    matricula: { idCurso: 1, idSeccion: 1, jornada: 'Matutina' },
  };
  let filtro;
  let duplicada = null;
  const tx = {
    anioLectivo: { findUnique: async () => ({ activo: true }) },
    $queryRaw: async () => [{ anio: 2026 }],
    seccion: { findUnique: async () => ({ activo: true, anio: 2026, idCurso: 1, curso: { activo: true, nivel: 'BASICA' } }) },
    alumno: { findUnique: async ({ where }) => {
      filtro = where;
      return where.idAlumno === alumno.idAlumno || where.identidad === alumno.identidad ? alumno : null;
    } },
    responsable: { findUnique: async () => null, create: async () => ({ idResponsable: 2 }) },
    alumnoResponsable: { upsert: async ({ create }) => assert.equal(create.idAlumno, alumno.idAlumno) },
    matricula: {
      findFirst: async () => duplicada,
      create: async ({ data }) => {
        assert.equal(data.idAlumno, alumno.idAlumno);
        return { ...data, idMatricula: 3 };
      },
    },
    saludMatricula: { create: async () => {} },
  };
  const servicio = new MatriculasService({ conAuditoria: async (_actor, operacion) => operacion(tx) });

  assert.equal((await servicio.crear({ ...ficha, idAlumno: 5 }, 1)).idAlumno, 5);
  assert.deepEqual(filtro, { idAlumno: 5 });
  assert.equal((await servicio.crear({
    ...ficha,
    alumno: { ...alumno, nombreCompleto: 'Ana López', fechaNacimiento: '2010-05-15' },
    emergencia: { emergenciaNombre: 'María López', emergenciaTelefono: '9999-8888' },
  }, 1)).idAlumno, 5);
  assert.deepEqual(filtro, { identidad: alumno.identidad });
  await assert.rejects(servicio.crear({ ...ficha, idAlumno: 99 }, 1), (error) => error.getStatus() === 404);
  duplicada = { idMatricula: 3 };
  await assert.rejects(servicio.crear({ ...ficha, idAlumno: 5 }, 1), (error) => error.getStatus() === 409);
});
