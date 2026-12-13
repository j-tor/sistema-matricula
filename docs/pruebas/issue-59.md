# Issue #59 — Comprobación de los 17 criterios de aceptación

**Fecha:** 13 de diciembre de 2026 · **Base:** `develop` (65f8c91) más la corrección de la ficha impresa

**Resultado: 16 de 17 cumplidos. Queda pendiente el 5**, por lo que la #59 todavía no se puede cerrar.

## Cómo se probó

- **API:** `docs/pruebas/issue-59-verificar.mjs` contra bases de datos desechables y recién migradas. Tras corregir la ficha, en PostgreSQL 18: 31 de 33 comprobaciones; las 2 que fallan son el año futuro (punto 5) y el defecto de PostgreSQL 18.
- **PostgreSQL 16 (el de Docker):** la eliminación de una sección con matrículas funciona; en el 18 falla (ver «Defectos»).
- **Pantalla:** recorrido automatizado en Microsoft Edge: inicio de sesión, listados, descargas de Excel y PDF, vista de impresión, ficha, edición y nueva matrícula.
- **Pruebas automáticas del backend:** 37 de 37.

## Resultado por criterio

| # | Criterio | Estado | Evidencia |
|---|----------|--------|-----------|
| 1 | Dos matriculadores con sus credenciales | ✅ Cumplido | Dos sesiones distintas; contraseña errónea rechazada |
| 2 | Ficha única, un solo botón, todo junto | ✅ Cumplido | Botón «Guardar matrícula»; una petición; un dato inválido no guarda nada |
| 3 | Editar alumno y encargado juntos | ✅ Cumplido | API y pantalla de edición. Ahí no se editan jornada, materia retrasada, salud ni emergencia |
| 4 | La ficha incluye todos los campos | ✅ Cumplido | Formulario y ficha impresa muestran los mismos datos |
| 5 | Solo año actual y anteriores | ❌ Pendiente | Ver «Puntos pendientes» |
| 6 | Cursos y secciones, con historial protegido | ✅ Cumplido | En PostgreSQL 16. Falla en PostgreSQL 18 |
| 7 | Retirar y cambiar de sección | ✅ Cumplido | El listado y el inicio reflejan el cambio; el expediente se conserva |
| 8 | Otro año sin duplicar expediente | ✅ Cumplido | Mismo expediente en dos años |
| 9 | Sin matrícula vigente duplicada | ✅ Cumplido | Rechazada |
| 10 | Listado de estudiantes: imprimir, PDF, Excel | ✅ Cumplido | Archivos descargados y leídos. No se probó una impresora física ni cada combinación de filtros |
| 11 | Listado de encargados: imprimir, PDF, Excel | ✅ Cumplido | Con procedencia y sin salario |
| 12 | Excel con encabezados, registros y totales | ✅ Cumplido | Sin campos médicos |
| 13 | Inicio coherente con las vigentes | ✅ Cumplido | Cuenta antes y después de un retiro |
| 14 | Persistencia e historial | ✅ Cumplido | Datos presentes tras cerrar sesión y desactivar |
| 15 | Ficha individual imprimible con firmas | ✅ Cumplido | Alumno, encargado y firmas, sin salario |
| 16 | Todo en español | ✅ Cumplido | Pantallas, errores de la API, PDF y Excel |
| 17 | Salud fuera de listados e inicio | ✅ Cumplido | Listados, inicio, reporte y exportaciones |

## Notas sobre el punto 4

- El lugar de nacimiento del encargado se cubre con **lugar de procedencia**, por decisión del equipo.
- La **materia retrasada** se excluye por decisión del equipo y se quitó del formulario (#120).
- Se completó la ficha impresa con área, detalle de salud, dirección de emergencia y, del encargado, fecha de nacimiento, teléfono fijo y correo.
- Con datos normales la hoja ocupa una página carta; con los textos largos al máximo pasa a dos.

## Puntos pendientes

### Punto 5: se puede crear un año futuro

`POST /api/anios-lectivos` con el año siguiente responde 201, porque la migración `20261130010000_permitir_anios_lectivos_futuros` lo habilita para preparar años. Las secciones y matrículas futuras sí están bloqueadas y el selector no muestra ese año. El equipo debe decidir si se bloquea o se deja constancia de la excepción.

## Defectos encontrados

1. **PostgreSQL 18: eliminar una sección con matrículas responde error 500.** PostgreSQL 18 devuelve el código 23001 en lugar de 23503 y `secciones.service.ts` solo espera el segundo (`P2003`), así que no la desactiva. Con PostgreSQL 16 funciona. Afecta a quien instale el sistema sobre PostgreSQL 18.

## Inicio de sesión (corregido)

Antes, el bloqueo por intentos se mostraba como «No se pudo conectar con el servidor» y los inicios correctos también contaban para el límite de 5 en 15 minutos. Ahora:

| Caso | Resultado |
|------|-----------|
| Campos vacíos | «Ingrese su usuario y contraseña.» |
| Contraseña incorrecta o usuario inexistente | «Usuario o contraseña incorrectos.» |
| Varias entradas correctas seguidas (8) | Todas entran |
| Sexto intento tras 5 fallos | «Demasiados intentos fallidos. Espere 15 minutos e intente de nuevo.» |
| Otro usuario mientras uno está bloqueado | Entra |
| Sin servidor | «No se pudo conectar con el servidor. Intente de nuevo.» |


## Repetir la prueba

Usar solo con una base de datos de prueba, porque el script inserta datos. Requiere los usuarios `prueba1` y `prueba2` creados con el seed.

```bash
API_URL=http://localhost:3005 CLAVE=<contraseña de prueba> node docs/pruebas/issue-59-verificar.mjs
```
