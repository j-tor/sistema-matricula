-- Solo el administrador (SUPERADMIN) puede cambiar contraseñas.
-- En las bases ya creadas, la cuenta "admin" pasa a serlo si todavía no hay ninguno.
UPDATE "auth"."usuario"
SET "rol" = 'SUPERADMIN'
WHERE "username" = 'admin'
  AND NOT EXISTS (SELECT 1 FROM "auth"."usuario" WHERE "rol" = 'SUPERADMIN');
