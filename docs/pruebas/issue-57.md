# Issue #57 — Prueba del proceso completo de matrícula

## Objetivo

Verificar el funcionamiento del Sistema de Matrícula Estudiantil mediante un recorrido manual similar al que realiza un matriculador.

Se comprobaron las funcionalidades de matrícula, gestión de cursos y secciones, consultas, cambios de estado, reportes y exportaciones.

## Pruebas realizadas

### 1. Inicio de sesión y navegación

- [x] Inicio de sesión con un usuario autorizado.
- [x] Acceso a las pantallas principales del sistema.
- [x] Selección del año lectivo correspondiente.
- [x] Navegación entre los módulos.

### 2. Gestión de cursos y secciones

- [x] Creación de cursos desde el sistema.
- [x] Guardado correcto de los cursos creados.
- [x] Creación de secciones.
- [x] Asociación de las secciones con sus cursos y años lectivos.
- [x] Guardado correcto de las secciones creadas.
- [x] Disponibilidad de los cursos y secciones para el proceso de matrícula.

**Resultado:** la creación de cursos y secciones funcionó correctamente durante las pruebas manuales.

### 3. Proceso de matrícula

- [x] Registro de una matrícula nueva.
- [x] Selección de curso y sección.
- [x] Registro de información del estudiante.
- [x] Registro de responsable y contacto de emergencia.
- [x] Guardado de la matrícula.
- [x] Búsqueda del estudiante matriculado.
- [x] Consulta de su información registrada.
- [x] Validación de matrículas vigentes duplicadas.
- [x] Validaciones del formulario.
- [x] Persistencia de los datos después de actualizar la página.

### 4. Cambio de sección

- [x] Selección de una matrícula vigente.
- [x] Cambio del estudiante a otra sección.
- [x] Actualización de la sección correspondiente.
- [x] Conservación de la matrícula existente.
- [x] Verificación de la información actualizada.

### 5. Retiro y anulación

- [x] Retiro de un estudiante de su sección.
- [x] Registro del motivo de retiro.
- [x] Cambio de estado a `RETIRADA`.
- [x] Anulación de una matrícula registrada.
- [x] Cambio de estado a `ANULADA`.
- [x] Conservación del motivo y la fecha de baja.
- [x] Verificación de ambos estados en PostgreSQL.

### 6. Listados y reportes

- [x] Consulta del listado de estudiantes.
- [x] Aplicación de filtros disponibles.
- [x] Consulta de matrículas por año y sección.
- [x] Descarga de reportes en Excel.
- [x] Descarga de reportes en PDF.
- [x] Verificación del contenido de los archivos exportados.

### 7. Seguridad y persistencia

- [x] Verificación de datos guardados en PostgreSQL.
- [x] Persistencia después de actualizar las páginas.
- [x] Cierre de sesión.
- [x] Ejecución de verificaciones técnicas sin errores.

## Evidencia en PostgreSQL

Se utilizaron estudiantes ficticios para comprobar el funcionamiento de las operaciones.

| Estudiante              | Matrícula | Año  | Curso | Sección final | Estado   |
| ----------------------- | --------- | ---- | ----- | ------------- | -------- |
| Alumno Prueba Flujo Uno | 7         | 2026 | 7mo   | 1             | RETIRADA |
| Alumno Prueba Flujo Dos | 8         | 2026 | 7mo   | 1             | ANULADA  |

Se verificó que:

- Las matrículas quedaron registradas en PostgreSQL.
- Los cambios de estado se guardaron correctamente.
- Los registros conservaron sus motivos de baja.
- Las fechas de baja fueron almacenadas.
- La información persistió después de realizar las operaciones.

## Verificación técnica

Se ejecutaron las comprobaciones correspondientes:

- Backend: compilación sin errores.
- Frontend: compilación sin errores.
- Pruebas automáticas: ejecutadas sin errores reportados.

## Funcionalidades no ejecutadas

### Editar matrícula

La edición de matrícula todavía no está implementada en la interfaz, por lo que se acordó excluirla de este recorrido de pruebas.

Queda pendiente de implementación y verificación.

### Matrícula del tercer estudiante en dos años

No se repitió la prueba de matrícula del mismo estudiante en 2025 y 2026 durante este recorrido.

Esta funcionalidad ya había sido comprobada anteriormente en la Issue #41, verificando que ambas matrículas utilizaran el mismo expediente del alumno.

## Resultado general

Las funcionalidades disponibles que fueron ejecutadas durante el recorrido funcionaron correctamente.

Se comprobó satisfactoriamente:

- La creación de cursos y secciones.
- El registro de matrículas.
- La búsqueda de estudiantes.
- Las validaciones del formulario.
- El cambio de sección.
- El retiro de estudiantes.
- La anulación de matrículas.
- Los listados y filtros.
- Las exportaciones a Excel y PDF.
- La persistencia de información en PostgreSQL.
- El inicio y cierre de sesión.

No se reportaron errores en las operaciones ejecutadas.

**El recorrido manual acordado fue satisfactorio.**

La aceptación integral de la Issue #57 queda condicionada a implementar la edición de matrícula o acordar formalmente su exclusión, ya que aparece en los requisitos originales.

## Issue relacionada

Relacionado con #57
