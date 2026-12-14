# Issue #59 — Comprobación de los 17 criterios de aceptación

**Fecha:** 13 de diciembre de 2026 · **Base:** `develop` (65f8c91) más las correcciones de esta rama

**Resultado: 17 de 17 criterios cumplidos.**

## Cómo se probó

- **API:** `docs/pruebas/verificar-criterios-de-aceptacion.mjs` contra bases de datos desechables y recién migradas: 33 de 33 en PostgreSQL 16 y en PostgreSQL 18.
- **Primera pasada:** encontró fallos en los puntos 4 y 5, en la eliminación de secciones con PostgreSQL 18 y en el inicio de sesión. Todos están corregidos.
- **Pantalla:** recorrido automatizado en Microsoft Edge: inicio de sesión, listados, descargas de Excel y PDF, vista de impresión, ficha, edición y nueva matrícula.
- **Pruebas automáticas del backend:** 39 de 39.

## Resultado por criterio

| # | Criterio | Estado | Evidencia |
|---|----------|--------|-----------|
| 1 | Dos matriculadores con sus credenciales | ✅ Cumplido | Dos sesiones distintas; contraseña errónea rechazada |
| 2 | Ficha única, un solo botón, todo junto | ✅ Cumplido | Botón «Guardar matrícula»; una petición; un dato inválido no guarda nada |
| 3 | Editar alumno y encargado juntos | ✅ Cumplido | API y pantalla de edición. Ahí no se editan jornada, materia retrasada, salud ni emergencia |
| 4 | La ficha incluye todos los campos | ✅ Cumplido | Formulario y ficha impresa muestran los mismos datos |
| 5 | Solo año actual y anteriores | ✅ Cumplido | El sistema crea el año solo; el usuario no puede crear ni mover un año al futuro |
| 6 | Cursos y secciones, con historial protegido | ✅ Cumplido | En PostgreSQL 16 y 18 |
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

## Años lectivos y PostgreSQL 18 (corregido)

- `POST` y `PATCH /api/anios-lectivos` rechazan años futuros. La creación automática no cambia.
- Eliminar una sección con matrículas en PostgreSQL 18 respondía error 500 (código 23001). Ahora se desactiva, igual que en PostgreSQL 16.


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
API_URL=http://localhost:3005 CLAVE=<contraseña de prueba> node docs/pruebas/verificar-criterios-de-aceptacion.mjs
```
