require("reflect-metadata");
const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  Controller,
  Get,
  Module,
  BadRequestException,
} = require("@nestjs/common");
const { NestFactory } = require("@nestjs/core");
const { Prisma } = require("@prisma/client");

const { AppModule } = require("../dist/app.module");
const { DatabaseModule } = require("../dist/database/database.module");
const { PrismaService } = require("../dist/database/prisma.service");
const {
  AniosLectivosModule,
} = require("../dist/modules/anios-lectivos/anios-lectivos.module");
const {
  RelojOficialService,
} = require("../dist/modules/anios-lectivos/reloj-oficial.service");
const {
  AnioLectivoPipe,
} = require("../dist/modules/anios-lectivos/anio-lectivo.pipe");
const {
  MENSAJE_ANIO_FUTURO,
  obtenerAnioActual,
  validarAnioLectivo,
} = require("../dist/modules/anios-lectivos/anio-lectivo.regla");

const ANIO_OFICIAL_SIMULADO = 2040;

async function consultarAnioSimulado(fragmentos) {
  const sql = fragmentos.join("");

  assert.match(sql, /reloj_anio_oficial/);
  assert.doesNotMatch(sql, /now\(\)/i);

  return [{ anio: ANIO_OFICIAL_SIMULADO }];
}

function aislarAplicacion(app) {
  const prisma = app.get(PrismaService);

  prisma.onModuleInit = async () => {};
  prisma.onModuleDestroy = async () => {};

  app.get(RelojOficialService).onModuleInit = async () => {};

  return prisma;
}

test("obtiene el año oficial desde PostgreSQL, sin usar now()", async () => {
  const anio = await obtenerAnioActual({
    $queryRaw: consultarAnioSimulado,
  });

  assert.equal(anio, ANIO_OFICIAL_SIMULADO);
});

test("sin año verificado responde 503", async () => {
  await assert.rejects(
    obtenerAnioActual({
      $queryRaw: async () => [],
    }),
    (error) => error.getStatus() === 503,
  );
});

test("permite años anteriores y el actual; rechaza los futuros", () => {
  assert.equal(validarAnioLectivo(2039, 2040), 2039);
  assert.equal(validarAnioLectivo(2040, 2040), 2040);

  assert.throws(
    () => validarAnioLectivo(2041, 2040),
    (error) =>
      error instanceof BadRequestException &&
      error.message === MENSAJE_ANIO_FUTURO,
  );
});

test("el pipe solo valida el formato del año", () => {
  const pipe = new AnioLectivoPipe();

  assert.equal(pipe.transform("2040"), 2040);
  assert.equal(pipe.transform("2041"), 2041);

  for (const valor of ["abc", "", "2040.5", null, undefined]) {
    assert.throws(() => pipe.transform(valor), /número entero/);
  }
});

test("la API devuelve el año oficial y permite consultar el catálogo futuro", async () => {
  const app = await NestFactory.create(AppModule, {
    logger: false,
  });

  const prisma = aislarAplicacion(app);

  prisma.$queryRaw = consultarAnioSimulado;

  prisma.sesion.findFirst = async () => ({
    usuario: { idUsuario: 1 },
  });

  prisma.anioLectivo.findUnique = async ({ where }) => ({
    anio: where.anio,
    activo: true,
  });

  await app.listen(0, "127.0.0.1");

  try {
    const url = `${await app.getUrl()}/api/anios-lectivos`;

    assert.equal((await fetch(`${url}/actual`)).status, 401);

    const headers = {
      Authorization: "Bearer " + "A".repeat(43),
    };

    const actual = await fetch(`${url}/actual`, {
      headers,
    });

    assert.equal(actual.status, 200);

    assert.deepEqual(await actual.json(), {
      anioActual: ANIO_OFICIAL_SIMULADO,
    });

    const futuro = await fetch(`${url}/2041`, {
      headers,
    });

    assert.equal(futuro.status, 200);

    assert.deepEqual(await futuro.json(), {
      anio: 2041,
      activo: true,
    });
  } finally {
    await app.close();
  }
});

test("el error de año futuro del trigger se traduce a HTTP 400", async () => {
  const errorTrigger = new Prisma.PrismaClientUnknownRequestError(
    `PostgresError { code: "23514", message: "${MENSAJE_ANIO_FUTURO}" }`,
    {
      clientVersion: Prisma.prismaVersion.client,
    },
  );

  class PruebaController {
    trigger() {
      throw errorTrigger;
    }

    otro() {
      throw new Error("otro error");
    }
  }

  for (const ruta of ["trigger", "otro"]) {
    const descriptor = Object.getOwnPropertyDescriptor(
      PruebaController.prototype,
      ruta,
    );

    Get(ruta)(PruebaController.prototype, ruta, descriptor);
  }

  Controller("prueba")(PruebaController);

  class PruebaModule {}

  Module({
    imports: [DatabaseModule, AniosLectivosModule],
    controllers: [PruebaController],
  })(PruebaModule);

  const app = await NestFactory.create(PruebaModule, {
    logger: false,
  });

  aislarAplicacion(app);

  await app.listen(0, "127.0.0.1");

  try {
    const base = await app.getUrl();

    const rechazo = await fetch(`${base}/prueba/trigger`);

    assert.equal(rechazo.status, 400);

    assert.equal((await rechazo.json()).message, MENSAJE_ANIO_FUTURO);

    assert.equal((await fetch(`${base}/prueba/otro`)).status, 500);
  } finally {
    await app.close();
  }
});

test("el usuario no puede crear ni mover un año lectivo al futuro", async () => {
  const { AniosLectivosService } = require("../dist/modules/anios-lectivos/anios-lectivos.service");
  let escrituras = 0;
  const servicio = new AniosLectivosService({
    $queryRaw: consultarAnioSimulado,
    conAuditoria: async () => { escrituras++; return {}; },
  });
  const rechazo = (error) => error.message === MENSAJE_ANIO_FUTURO;

  await assert.rejects(servicio.crear({ anio: 2041 }, 1), rechazo);
  await assert.rejects(servicio.actualizar(2040, { anio: 2041 }, 1), rechazo);
  assert.equal(escrituras, 0);

  await servicio.crear({ anio: 2039 }, 1);
  assert.equal(escrituras, 1);
});

test("reconoce el borrado bloqueado en PostgreSQL 16 y 18", () => {
  const { esViolacionDeReferencia } = require("../dist/database/violacion-referencia");
  const clientVersion = Prisma.prismaVersion.client;

  assert.equal(esViolacionDeReferencia(new Prisma.PrismaClientKnownRequestError("fk", { code: "P2003", clientVersion })), true);
  assert.equal(esViolacionDeReferencia(new Prisma.PrismaClientUnknownRequestError('PostgresError { code: "23001" }', { clientVersion })), true);
  assert.equal(esViolacionDeReferencia(new Prisma.PrismaClientUnknownRequestError('PostgresError { code: "23514" }', { clientVersion })), false);
  assert.equal(esViolacionDeReferencia(new Error("otro")), false);
});
