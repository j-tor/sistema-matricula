# Issue #60 — Corrección de errores encontrados

## Objetivo

Revisar los errores identificados durante las pruebas de la Semana 8 del Sistema de Matrícula Estudiantil, corregir los problemas confirmados y comprobar que las funcionalidades existentes continúen funcionando correctamente.

Esta revisión corresponde a la **Issue #60 — Corrección de errores encontrados**.

## 1. Revisión de las pruebas anteriores

Se revisaron los resultados disponibles de las Issues #56, #57 y #58.

| Issue                               | Resultado                                                        |
| ----------------------------------- | ---------------------------------------------------------------- |
| #56 — Pruebas automáticas           | 31 pruebas aprobadas, 0 fallidas                                 |
| #57 — Proceso completo de matrícula | Recorrido manual satisfactorio en las funcionalidades ejecutadas |
| #58 — Revisión del idioma español   | Textos revisados correctamente en español                        |
| #59 — Pruebas del equipo            | Sin informe de resultados disponible durante esta revisión       |

## 2. Problema identificado

**Archivo:** `frontend/src/pages/NuevaMatricula.jsx`

Se detectó que algunas validaciones relacionadas con la reutilización del expediente de un estudiante se ejecutaban después de enviar la solicitud de matrícula al backend.

Esto podía provocar solicitudes innecesarias cuando:

- El expediente del estudiante no se había cargado correctamente.
- El estudiante ya tenía una matrícula vigente en el año lectivo seleccionado.

El backend ya disponía de protecciones contra matrículas duplicadas, pero era conveniente realizar estas comprobaciones antes del envío.

## 3. Corrección implementada

Se reorganizó el orden de las validaciones dentro de `handleSubmit`.

Los cambios realizados fueron:

- [x] Verificar que el expediente reutilizado esté cargado correctamente.
- [x] Comprobar que el identificador del estudiante coincida con el solicitado.
- [x] Detectar una matrícula vigente en el año seleccionado.
- [x] Mostrar un mensaje de error antes de enviar la solicitud.
- [x] Conservar las validaciones generales del formulario.
- [x] Mantener el manejo existente de errores HTTP.
- [x] Conservar la protección contra envíos duplicados.

**Resultado:** las comprobaciones se ejecutan antes de `POST /api/matriculas`.

## 4. Verificaciones técnicas

Se ejecutaron los siguientes comandos:

```bash
pnpm --filter frontend build
pnpm --filter backend typecheck
pnpm --filter backend test
git diff --check
```

### Resultados

| Verificación                          | Resultado                |
| ------------------------------------- | ------------------------ |
| Compilación del frontend              | Correcta                 |
| TypeScript del backend                | Sin errores              |
| Pruebas automáticas                   | 31 aprobadas, 0 fallidas |
| Revisión de diferencias de Git        | Sin errores              |
| Reconstrucción del frontend en Docker | Correcta                 |

## 5. Prueba manual de la corrección

### Caso: estudiante con matrícula vigente

**Procedimiento:**

1. Seleccionar un estudiante con matrícula vigente en 2026.
2. Intentar matricularlo nuevamente en el mismo año.
3. Comprobar el comportamiento del formulario.

**Resultado obtenido:**

- [x] El sistema impidió guardar la matrícula duplicada.
- [x] La validación se presentó antes de completar un nuevo registro.
- [x] El formulario mantuvo la protección contra matrículas vigentes duplicadas.

**Estado:** prueba satisfactoria.

### Comprobaciones pendientes de evidencia adicional

- Verificación en la pestaña de red de que no se envía un nuevo `POST /api/matriculas` cuando la validación local rechaza el registro.
- Prueba manual con un identificador de expediente inválido.

Estas comprobaciones no se marcan como ejecutadas porque no se dispone de resultados confirmados.

## 6. Archivos modificados

- `frontend/src/pages/NuevaMatricula.jsx`

No fue necesario modificar los servicios del backend ni el esquema de la base de datos.

## 7. Resultado final

Se corrigió el orden de las validaciones del formulario de nueva matrícula.

La corrección fue compilada satisfactoriamente y se comprobó manualmente que el sistema impide guardar una matrícula duplicada.

**La corrección implementada fue satisfactoria.**

La revisión definitiva de todos los errores de la Semana 8 queda sujeta a comprobar si existen reportes adicionales de la Issue #59.

## Issue relacionada

Relacionado con #60
