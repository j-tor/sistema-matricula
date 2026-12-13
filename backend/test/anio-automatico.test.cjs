require("reflect-metadata");
const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  RelojOficialService,
  mesEnHonduras,
} = require("../dist/modules/anios-lectivos/reloj-oficial.service");

function crearServicio(mesLocalInicial) {
  const consultas = [];
  const prisma = {
    $executeRaw: async (fragmentos, ...valores) => {
      consultas.push({ sql: fragmentos.join("?"), valores });
      return 1;
    },
  };
  const servicio = new RelojOficialService(prisma);
  servicio.mesLocal = () => servicio.mesSimulado;
  servicio.mesSimulado = mesLocalInicial;
  return { servicio, consultas };
}

function simularHora(iso) {
  const original = global.fetch;
  const llamadas = { total: 0 };
  global.fetch = async () => {
    llamadas.total += 1;
    return {
      ok: true,
      json: async () => ({
        timezone: "America/Tegucigalpa",
        utc_offset: "-06:00",
        unixtime: Math.floor(new Date(iso).getTime() / 1000),
      }),
    };
  };
  return { llamadas, restaurar: () => (global.fetch = original) };
}

test("el mes se calcula con la hora de Honduras", () => {
  assert.equal(mesEnHonduras(new Date("2027-01-01T05:59:00Z")), "2026-12");
  assert.equal(mesEnHonduras(new Date("2027-01-01T06:00:00Z")), "2027-01");
});

test("al sincronizar crea el año oficial sin duplicarlo", async () => {
  const hora = simularHora("2027-01-01T12:00:00Z");
  try {
    const { servicio, consultas } = crearServicio("2027-01");
    await servicio.sincronizar();

    const alta = consultas.find((c) => /INSERT INTO "matricula"."anio_lectivo"/.test(c.sql));
    assert.ok(alta, "debe intentar crear el año");
    assert.match(alta.sql, /ON CONFLICT \("anio"\) DO NOTHING/);
    assert.equal(alta.valores[0], 2027);
  } finally {
    hora.restaurar();
  }
});

test("no vuelve a consultar internet hasta que cambie el mes", async () => {
  const hora = simularHora("2026-12-11T12:00:00Z");
  try {
    const { servicio } = crearServicio("2026-12");
    await servicio.onModuleInit();
    assert.equal(hora.llamadas.total, 1, "consulta al arrancar");

    // Ya verificado en este mes: la comprobación periódica no consulta.
    assert.equal(servicio.mesVerificado, servicio.mesLocal());

    // Cambia el mes: ahora sí debe volver a preguntar.
    servicio.mesSimulado = "2027-01";
    assert.notEqual(servicio.mesVerificado, servicio.mesLocal());
    await servicio.sincronizar();
    assert.equal(hora.llamadas.total, 2);
    servicio.onModuleDestroy();
  } finally {
    hora.restaurar();
  }
});

test("si falla internet no marca el mes como verificado", async () => {
  const original = global.fetch;
  global.fetch = async () => {
    throw new Error("sin red");
  };
  try {
    const { servicio, consultas } = crearServicio("2026-12");
    await servicio.sincronizar();
    assert.equal(servicio.mesVerificado, undefined);
    assert.equal(consultas.length, 0);
  } finally {
    global.fetch = original;
  }
});
