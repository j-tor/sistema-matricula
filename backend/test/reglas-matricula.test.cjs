require("reflect-metadata");
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { Prisma } = require("@prisma/client");
const {
  MatriculasService,
} = require("../dist/modules/matriculas/matriculas.service");
const { PrismaService } = require("../dist/database/prisma.service");
const ID_USUARIO = 7;

const fichaExistente = {
  anioLectivo: 2026,
  idAlumno: 5,

  responsable: {
    idResponsable: 9,
    parentesco: "MADRE",
  },

  salud: {
    padeceEnfermedad: false,
    tomaMedicamento: false,
    tieneProblemaFisico: false,
  },

  matricula: {
    idCurso: 1,
    idSeccion: 2,
    idBachillerato: null,
    jornada: "Matutina",
  },
};

const fichaNueva = {
  anioLectivo: 2026,

  alumno: {
    nombreCompleto: "Alumno de Prueba",
    identidad: "9999-9999-99991",
    fechaNacimiento: "2010-05-15",
  },

  emergencia: {
    emergenciaNombre: "Ana Perez",
    emergenciaTelefono: "8888-8888",
  },

  responsable: {
    nombreCompleto: "Maria Perez",
    identidad: "9999-1985-99991",
    parentesco: "MADRE",
    celular: "9999-0000",
  },

  salud: {
    padeceEnfermedad: false,
    tomaMedicamento: false,
    tieneProblemaFisico: false,
  },

  matricula: {
    idCurso: 1,
    idSeccion: 2,
    idBachillerato: null,
    jornada: "Matutina",
  },
};

function crearPrismaFalso({
  anioOficial = 2026,
  fallarSalud = false,
  conflictoIndice = false,
} = {}) {
  const tablas = ["alumnos", "responsables", "vinculos", "matriculas", "salud"];
  const confirmados = Object.fromEntries(tablas.map((nombre) => [nombre, []]));
  const actores = [];
  const intentos = [];
  let numeroTransacciones = 0;

  const prisma = {
    async $transaction(operacion) {
      numeroTransacciones += 1;
      const pendientes = Object.fromEntries(
        tablas.map((nombre) => [nombre, []]),
      );

      const tx = {
        async $queryRaw(fragmentos, ...valores) {
          const sql = fragmentos.join("");

          if (sql.includes("set_config")) {
            actores.push(valores[0]);
            return [];
          }

          assert.match(sql, /reloj_anio_oficial/);
          assert.doesNotMatch(sql, /now\(\)/i);
          return anioOficial === null ? [] : [{ anio: anioOficial }];
        },

        anioLectivo: {
          async findUnique({ where }) {
            return {
              anio: where.anio,
              activo: true,
            };
          },
        },

        seccion: {
          async findUnique() {
            return {
              idSeccion: 2,
              anio: 2026,
              idCurso: 1,
              idBachillerato: null,
              activo: true,

              curso: {
                activo: true,
                nivel: "BASICA",
              },

              bachillerato: null,
            };
          },
        },

        alumno: {
          async findUnique({ where }) {
            return where.idAlumno === 5
              ? {
                  idAlumno: 5,
                  activo: true,
                }
              : null;
          },

          async create({ data }) {
            intentos.push("alumno");

            const alumno = {
              idAlumno: 6,
              activo: true,
              ...data,
            };

            pendientes.alumnos.push(alumno);

            return alumno;
          },
        },

        responsable: {
          async findUnique({ where }) {
            return where.idResponsable === 9
              ? {
                  idResponsable: 9,
                  activo: true,
                }
              : null;
          },

          async createMany({ data }) {
            intentos.push("responsable");
            pendientes.responsables.push(data);

            return { count: 1 };
          },

          async findUniqueOrThrow() {
            return {
              idResponsable: 10,
              activo: true,
            };
          },
        },

        alumnoResponsable: {
          async upsert({ create }) {
            intentos.push("vinculo");
            pendientes.vinculos.push(create);

            return create;
          },
        },

        matricula: {
          async findFirst({ where }) {
            return (
              confirmados.matriculas.find(
                (m) =>
                  m.idAlumno === where.idAlumno &&
                  m.anio === where.anio &&
                  m.estado === where.estado,
              ) ?? null
            );
          },

          async create({ data }) {
            intentos.push("matricula");

            if (conflictoIndice) {
              throw new Prisma.PrismaClientKnownRequestError(
                "La matrícula vigente ya existe",
                {
                  code: "P2002",
                  clientVersion: Prisma.prismaVersion.client,
                },
              );
            }

            const matricula = {
              idMatricula: 20,
              ...data,
            };
            pendientes.matriculas.push(matricula);

            return matricula;
          },
        },

        saludMatricula: {
          async create({ data }) {
            intentos.push("salud");

            if (fallarSalud) {
              throw new Error("FALLO_SIMULADO_EN_SALUD");
            }

            pendientes.salud.push(data);

            return data;
          },
        },
      };

      const respuesta = await operacion(tx);

      for (const tabla of tablas) {
        confirmados[tabla].push(...pendientes[tabla]);
      }

      return respuesta;
    },
  };

  prisma.conAuditoria = (idUsuario, operacion) =>
    PrismaService.prototype.conAuditoria.call(prisma, idUsuario, operacion);

  return {
    prisma,
    confirmados,
    actores,
    intentos,

    total: () =>
      tablas.reduce((suma, tabla) => suma + confirmados[tabla].length, 0),
    transacciones: () => numeroTransacciones,
  };
}

test("rechaza matricular en un año futuro sin confirmar datos", async () => {
  const db = crearPrismaFalso({
    anioOficial: 2026,
  });
  const servicio = new MatriculasService(db.prisma);

  await assert.rejects(
    servicio.crear(
      {
        ...fichaExistente,
        anioLectivo: 2027,
      },
      ID_USUARIO,
    ),
    (error) => error.getStatus() === 400 && /años futuros/i.test(error.message),
  );

  assert.equal(db.total(), 0);
  assert.deepEqual(db.actores, [String(ID_USUARIO)]);
});

test("sin fecha oficial verificada rechaza la matrícula con 503", async () => {
  const db = crearPrismaFalso({
    anioOficial: null,
  });

  const servicio = new MatriculasService(db.prisma);

  await assert.rejects(
    servicio.crear(fichaExistente, ID_USUARIO),
    (error) => error.getStatus() === 503,
  );

  assert.equal(db.total(), 0);
});

test("no permite dos matrículas vigentes del mismo alumno en un año", async () => {
  const db = crearPrismaFalso();
  const servicio = new MatriculasService(db.prisma);
  const resultado = await servicio.crear(fichaExistente, ID_USUARIO);

  assert.equal(resultado.estado, "VIGENTE");
  assert.equal(db.confirmados.matriculas.length, 1);

  await assert.rejects(
    servicio.crear(fichaExistente, ID_USUARIO),
    (error) => error.getStatus() === 409 && /vigente/i.test(error.message),
  );

  assert.equal(db.confirmados.matriculas.length, 1);
  assert.equal(db.confirmados.salud.length, 1);
});

test("un conflicto del índice único de PostgreSQL se devuelve como 409", async () => {
  const db = crearPrismaFalso({
    conflictoIndice: true,
  });

  const servicio = new MatriculasService(db.prisma);

  await assert.rejects(
    servicio.crear(fichaExistente, ID_USUARIO),
    (error) => error.getStatus() === 409,
  );

  assert.equal(db.total(), 0);
});

test("un fallo después de crear matrícula provoca rollback simulado", async () => {
  const db = crearPrismaFalso({
    fallarSalud: true,
  });

  const servicio = new MatriculasService(db.prisma);

  await assert.rejects(
    servicio.crear(fichaNueva, ID_USUARIO),
    /FALLO_SIMULADO_EN_SALUD/,
  );

  assert.equal(db.transacciones(), 1);
  assert.deepEqual(db.actores, [String(ID_USUARIO)]);
  assert.ok(db.intentos.includes("alumno"));
  assert.ok(db.intentos.includes("responsable"));
  assert.ok(db.intentos.includes("matricula"));
  assert.ok(db.intentos.includes("salud"));

  assert.equal(db.total(), 0);
});

test("la migración contiene el índice único para matrículas vigentes", () => {
  const ruta = join(
    __dirname,
    "../prisma/migrations/20261116023042_reglas_proteccion/migration.sql",
  );

  const sql = readFileSync(ruta, "utf8");

  assert.match(sql, /CREATE UNIQUE INDEX "uq_matricula_vigente"/);
  assert.match(sql, /\("id_alumno", "anio"\)/);
  assert.match(sql, /WHERE "estado" = 'VIGENTE'/);
});
