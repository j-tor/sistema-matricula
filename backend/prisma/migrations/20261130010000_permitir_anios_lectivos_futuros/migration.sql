-- Permitir preparar años lectivos futuros.
-- El selector y las matrículas seguirán limitados al año oficial verificado.
DROP TRIGGER IF EXISTS "trg_anio_lectivo_bloquear_anio_futuro"
ON "matricula"."anio_lectivo";

-- Guarda la última fecha obtenida de una fuente horaria externa.
-- Solo admite una fila, identificada con id = 1.
CREATE TABLE "matricula"."reloj_anio_oficial" (
  "id" SMALLINT PRIMARY KEY CHECK ("id" = 1),
  "anio" SMALLINT NOT NULL CHECK ("anio" BETWEEN 1 AND 32767),
  "fecha_fuente_utc" TIMESTAMPTZ NOT NULL,
  "fuente" TEXT NOT NULL,

  CONSTRAINT "reloj_anio_fecha_coherente"
    CHECK (
      EXTRACT(
        YEAR FROM (
          "fecha_fuente_utc" AT TIME ZONE 'America/Tegucigalpa'
        )
      )::int = "anio"
    )
);

-- Las secciones y matrículas no podrán superar el año verificado.
-- No se utiliza now(), CURRENT_DATE ni el reloj de Windows.
CREATE OR REPLACE FUNCTION "matricula"."fn_bloquear_anio_futuro"()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  anio_oficial INTEGER;
BEGIN
  SELECT "anio"
  INTO anio_oficial
  FROM "matricula"."reloj_anio_oficial"
  WHERE "id" = 1;

  IF anio_oficial IS NULL THEN
    RAISE EXCEPTION 'No hay año oficial verificado'
      USING ERRCODE = 'check_violation';
  END IF;

  IF NEW."anio" > anio_oficial THEN
    RAISE EXCEPTION 'No se permiten años lectivos futuros'
      USING ERRCODE = 'check_violation',
            DETAIL = format(
              'Año recibido: %s. Año oficial: %s',
              NEW."anio",
              anio_oficial
            );
  END IF;

  RETURN NEW;
END;
$$;
