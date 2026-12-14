# Sistema de Matrícula Estudiantil

## Colección de 113 prompts


<a id="indice"></a>

## Índice

| Sección | Tema | Prompts |
|:--:|:--|--:|
| 01 | [Requisitos y lógica de negocio](#seccion-01) | 1–8 |
| 02 | [Presentación y planificación inicial](#seccion-02) | 9–12 |
| 03 | [Git, GitHub y entorno local](#seccion-03) | 13–17 |
| 04 | [Arquitectura del backend y del frontend](#seccion-04) | 18–24 |
| 05 | [Docker, Prisma y datos iniciales](#seccion-05) | 25–33 |
| 06 | [Integración y funcionamiento de los servicios](#seccion-06) | 34–42 |
| 07 | [Años lectivos, cursos y pruebas de la API](#seccion-07) | 43–52 |
| 08 | [Ficha de matrícula y validación de datos](#seccion-08) | 53–60 |
| 09 | [Registro de matrículas y cambio de año](#seccion-09) | 61–67 |
| 10 | [Historial, traslados y bajas](#seccion-10) | 68–74 |
| 11 | [Pruebas y criterios de aceptación](#seccion-11) | 75–84 |
| 12 | [Edición de fichas y exportación de reportes](#seccion-12) | 85–93 |
| 13 | [Revisión del esquema y del parentesco](#seccion-13) | 94–100 |
| 14 | [Actualización del sistema y manuales](#seccion-14) | 101–104 |
| 15 | [Integridad de los datos y auditoría](#seccion-15) | 105–113 |

---

<a id="seccion-01"></a>

## 01 · Requisitos y lógica de negocio

**001** Redacta en Markdown una descripción del Sistema de Matrícula Estudiantil a partir del documento de requisitos. Incluye el trabajo de dos matriculadores y la posibilidad de registrar al mismo estudiante en distintos años lectivos.

**002** Identifica qué información del expediente permanece entre años lectivos y qué datos deben registrarse de nuevo en cada matrícula.

**003** Organiza las funciones de administración de cursos, secciones, estudiantes y responsables. Indica qué datos se pueden corregir después de registrar una matrícula.

**004** Revisa la ficha de matrícula proporcionada y excluye el salario del responsable. Conserva los demás campos acordados.

**005** Diseña un flujo de matrícula que reúna los datos del estudiante y del responsable en una sola ficha. Explica cómo se completa y se guarda.

**006** Describe la lógica de negocio del sistema y organiza los requisitos en un backlog que permita distribuir el trabajo por entregas.

**007** Relaciona cada requisito del backlog con un resultado observable que permita comprobar su cumplimiento.

**008** Explica cómo debería actuar el sistema cuando se intenta registrar nuevamente a un estudiante que ya tiene expediente.

[↑ Volver al índice](#indice)

---

<a id="seccion-02"></a>

## 02 · Presentación y planificación inicial

**009** Resume la lógica de negocio en cuatro diapositivas con títulos breves y ejemplos que pueda explicar durante la presentación.

**010** Prepara un ejemplo breve del recorrido de matrícula para ilustrar las reglas de negocio durante la exposición.

**011** Propón una distribución visual para las cuatro diapositivas y entrega también el texto de cada una.

**012** ¿Qué usos de inteligencia artificial serían pertinentes para este proyecto y qué problema concreto resolvería cada uno?

[↑ Volver al índice](#indice)

---

<a id="seccion-03"></a>

## 03 · Git, GitHub y entorno local

**013** Indica cómo preparar el repositorio en el escritorio de Windows usando VS Code y Git Bash. Explica los comandos en el orden en que debo ejecutarlos.

**014** Compara las ramas recientes de GitHub con los Pull Requests fusionados. Señala qué funcionalidades siguen fuera de la rama de integración.

**015** ¿Cómo puedo crear una rama local de seguimiento de `develop` y comprobar que coincide con la rama remota?

**016** Explica cómo crear una rama desde una Issue de GitHub y verificar que parte de la rama de integración correcta.

**017** Explica cómo interpretar la salida de `git status -sb` para detectar cambios locales y commits pendientes de sincronización.

[↑ Volver al índice](#indice)

---

<a id="seccion-04"></a>

## 04 · Arquitectura del backend y del frontend

**018** Propón la estructura inicial de carpetas del backend según los módulos acordados. Limita esta etapa a preparar la estructura.

**019** Revisa la configuración del backend y confirma si utiliza NestJS. Indica qué archivos permiten comprobarlo.

**020** ¿Qué función cumplen el módulo, el controlador y el servicio en NestJS? Explica cómo se relacionan dentro de una funcionalidad del proyecto.

**021** ¿Qué archivos de configuración permiten distinguir el servidor de NestJS del cliente de React y cómo se inicia cada uno?

**022** Analiza el error de instalación que aparece en la terminal y determina si se debe a mi versión local de las herramientas o a la configuración compartida.

**023** Mi rama se creó antes de los últimos cambios de `develop`. ¿Cómo puedo incorporarlos sin perder el trabajo local?

**024** Revisa la estructura del frontend y confirma cómo se integran React, Vite y Material UI con el backend de NestJS.

[↑ Volver al índice](#indice)

---

<a id="seccion-05"></a>

## 05 · Docker, Prisma y datos iniciales

**025** Revisa la configuración de Docker Compose e indica cómo levantar el proyecto localmente con los servicios ya definidos.

**026** Identifica los archivos necesarios para preparar la carga inicial de datos con Prisma y revisa las migraciones existentes antes de proponer cambios.

**027** Identifica qué puertos debo abrir en el navegador para comprobar el frontend, la API y la documentación de Swagger según la configuración local.

**028** Explica qué servicios deben estar disponibles antes de que se inicie el frontend y cómo consultar su estado en Docker Compose.

**029** ¿Qué diferencias hay entre instalar dependencias con pnpm, generar Prisma Client y aplicar las migraciones del proyecto?

**030** Distingue las migraciones que crean tablas de las que incorporan reglas de integridad. Explica cómo afectan a la carga inicial.

**031** ¿Cómo puedo comprobar en PostgreSQL que las tablas y los datos iniciales están disponibles para la demostración?

**032** Describe cómo se crean las cuentas iniciales y qué variables de entorno deben estar configuradas, sin mostrar sus valores.

**033** ¿Cómo puedo localizar en PostgreSQL los esquemas de autenticación y matrícula y comprobar qué tablas contiene cada uno?

[↑ Volver al índice](#indice)

---

<a id="seccion-06"></a>

## 06 · Integración y funcionamiento de los servicios

**034** Analiza el repositorio completo en modo de lectura. Describe la arquitectura, la comunicación entre frontend y backend, la base de datos, Docker y las funcionalidades pendientes.

**035** Contrasta las instrucciones del README con los scripts disponibles y señala cualquier paso que ya no corresponda a la implementación actual.

**036** Identifica qué pantallas consumen datos reales de la API y cuáles conservan datos de ejemplo o acciones pendientes.

**037** Describe el recorrido de una solicitud desde un formulario de React hasta la operación de Prisma que guarda los datos en PostgreSQL.

**038** Revisa el archivo Docker Compose, los Dockerfiles y Nginx. Explica cómo se coordinan los puertos, las comprobaciones de salud, los volúmenes y las migraciones al iniciar.

**039** Indica cómo consultar la base de datos local desde DBeaver y cómo identificar las tablas del sistema de matrícula.

**040** Explica cómo se conserva la información de PostgreSQL cuando se reconstruyen los contenedores y qué función cumple el volumen configurado.

**041** Revisa el comando de arranque del backend y señala en qué momento se aplican las migraciones pendientes.

**042** Comprueba cómo Nginx dirige las peticiones de la API al backend y cómo resuelve una ruta de React al recargar el navegador.

[↑ Volver al índice](#indice)

---

<a id="seccion-07"></a>

## 07 · Años lectivos, cursos y pruebas de la API

**043** Revisa las Issues de la Semana 4 asignadas a mi usuario. Organiza el trabajo de años lectivos, cursos y selector de año según sus dependencias.

**044** Diagnostica el error TypeScript TS2339 que indica que `anioLectivo` no existe en `PrismaService`. Comprueba el modelo en el esquema, la generación del cliente y el paquete utilizado por el backend.

**045** Revisa cómo se registran los endpoints de años lectivos en Swagger y explica qué cambios corresponden al controlador, al servicio y al módulo.

**046** Prepara casos de prueba para los endpoints de años lectivos en Swagger. Incluye los datos de entrada, el resultado esperado y la forma de comprobar cada operación.

**047** Revisa el módulo de cursos y determina qué falta para crear, consultar, editar y desactivar cursos sin perder el historial.

**048** Comprueba cómo se comporta la eliminación de un curso con secciones asociadas y explica en qué casos debe aplicarse una baja lógica.

**049** Distingue qué validaciones de los datos de un curso se realizan en el servicio y qué restricciones dependen de PostgreSQL.

**050** Verifica que el selector de año lectivo conserve el año elegido al navegar entre las pantallas y que muestre el año actual de forma predeterminada.

**051** Prepara una guía en Markdown para que el equipo pueda actualizar las dependencias, regenerar Prisma Client y comprobar la compatibilidad con las migraciones existentes.

**052** Explica cómo se obtiene el token de sesión después de iniciar sesión y cómo se utiliza en Swagger para probar los endpoints protegidos.

[↑ Volver al índice](#indice)

---

<a id="seccion-08"></a>

## 08 · Ficha de matrícula y validación de datos

**053** Contrasta las Issues de la Semana 5 con el backlog, las ramas y los Pull Requests. Identifica mis responsabilidades y el orden de implementación recomendado.

**054** Distingue el alcance de la Issue #32 sobre campos y validaciones del alcance de la #33 sobre el guardado completo de la matrícula.

**055** Identifica las validaciones que deben coincidir en React y NestJS para evitar que una ficha aceptada por el formulario sea rechazada al guardarla.

**056** Revisa las dependencias del campo de lugar de nacimiento del responsable antes de retirarlo. Explica si el cambio requiere una migración.

**057** Distingue los campos obligatorios, opcionales y condicionales de la ficha y propone mensajes de error en español para cada grupo.

**058** Propón validaciones de nombres que rechacen números y admitan tildes, espacios, guiones y apóstrofes. Revisa su coherencia en frontend y backend.

**059** Revisa cómo se valida la relación entre el departamento y el municipio seleccionados en el formulario del responsable.

**060** Revisa cómo se determina el área académica a partir del curso y qué cambios requiere hacerla obligatoria en Prisma conservando los registros existentes.

[↑ Volver al índice](#indice)

---

<a id="seccion-09"></a>

## 09 · Registro de matrículas y cambio de año

**061** Explica cómo guardar una matrícula completa dentro de una transacción y cómo comprobar que un fallo no deje registros parciales.

**062** Revisa la conexión del botón de guardar con el backend y comprueba que las validaciones se ejecuten antes de enviar la solicitud.

**063** Explica qué datos debe enviar el formulario cuando el estudiante ya existe y cómo evitar que se duplique su expediente.

**064** Prepara una consulta de solo lectura para comprobar en DBeaver que la matrícula, el alumno, el responsable y los datos de salud quedaron relacionados correctamente.

**065** Comprueba que un año lectivo futuro pueda prepararse en el catálogo sin aparecer antes de tiempo en el selector de matrícula.

**066** Analiza qué debe ocurrir al llegar el 1 de enero si el nuevo año lectivo ya está registrado. Indica cómo probar el cambio de año.

**067** Revisa las referencias a `now()` y distingue cuáles intervienen en la determinación del año lectivo y cuáles tienen otros usos.

[↑ Volver al índice](#indice)

---

<a id="seccion-10"></a>

## 10 · Historial, traslados y bajas

**068** Contrasta la distribución de tareas de las Semanas 6 y 7 con GitHub. Ordena mis Issues según las dependencias técnicas y explica por qué ese orden puede diferir del numérico.

**069** Revisa los archivos relacionados con la anulación de matrículas e indica dónde integrar la operación sin afectar los demás endpoints.

**070** Comprueba que el retiro de un estudiante se refleje tanto en el filtro de matrículas retiradas como en PostgreSQL.

**071** Indica cómo preparar datos de prueba para verificar el cambio de sección cuando el curso ya existe y todavía no tiene estudiantes.

**072** Explica cómo comprobar que una anulación conserva el expediente y registra el motivo, la fecha y el usuario responsable.

**073** Explica cómo comprobar que un estudiante matriculado en dos años distintos conserva un único expediente y su historial académico.

**074** Comprueba que el traslado de un estudiante mantenga el curso y el año lectivo y que actualice los listados de ambas secciones.

[↑ Volver al índice](#indice)

---

<a id="seccion-11"></a>

## 11 · Pruebas y criterios de aceptación

**075** Para la Issue #56, revisa las pruebas existentes y propone cómo verificar años futuros, matrículas vigentes duplicadas y reversión de transacciones fallidas.

**076** Revisa cómo se enlaza el historial de un estudiante con el formulario de matrícula de otro año.

**077** Diseña una prueba manual del proceso de matrícula que incluya creación de cursos y secciones, registro, búsqueda, cambio de sección, retiro, anulación y exportación.

**078** Compara las tareas de la Semana 8 del backlog con las Issues del milestone e identifica cualquier diferencia de alcance o asignación.

**079** Documenta en Markdown los resultados obtenidos durante las pruebas. Distingue los casos ejecutados de los que quedaron pendientes.

**080** Distingue qué demuestra una prueba de rollback con Prisma simulado y qué queda por verificar en una base de pruebas aislada.

**081** Explica qué efecto tiene declarar `es-HN` como idioma del documento HTML y cómo comprobarlo aunque la pantalla conserve el mismo aspecto.

**082** Incluye en el recorrido de pruebas la creación de cursos y secciones y comprueba que aparezcan como opciones al registrar una matrícula.

**083** Revisa las correcciones de validación de Nueva matrícula y determina si evitan solicitudes duplicadas antes de enviar el formulario.

**084** Revisa los mensajes de validación, los botones, la impresión y las exportaciones para detectar textos que todavía aparezcan en inglés.

[↑ Volver al índice](#indice)

---

<a id="seccion-12"></a>

## 12 · Edición de fichas y exportación de reportes

**085** Revisa qué falta para editar una ficha desde Buscar matrículas y desde el reporte de estudiantes reutilizando los componentes y endpoints existentes.

**086** Comprueba que la edición de datos personales conserve el flujo de Nueva matrícula y las validaciones de responsables compartidos.

**087** Al abrir una ficha desde el reporte de estudiantes, revisa por qué cambia la sección activa del menú. Propón cómo conservar el contexto de navegación al editar y regresar.

**088** Compara los campos devueltos por el GET de la ficha con los que admite el PATCH e identifica qué valores podrían perderse al editar.

**089** Prepara casos de prueba para verificar que los cambios de una ficha se conservan al volver a abrirla desde ambos accesos.

**090** Explica cómo comprobar que cancelar la confirmación de un responsable compartido deja intactos los datos de todos los estudiantes vinculados.

**091** Revisa el Excel de estudiantes y encargados. Comprueba que respete los filtros aplicados y que el encabezado institucional quede centrado sobre la tabla.

**092** Comprueba en la vista previa de Excel que la tabla ocupa una página de ancho y repite los encabezados cuando hay varias páginas de alto.

**093** Revisa la exportación PDF de ambos listados y comprueba la posición del logo, el encabezado, la numeración y el total en documentos de varias páginas.

[↑ Volver al índice](#indice)

---

<a id="seccion-13"></a>

## 13 · Revisión del esquema y del parentesco

**094** Audita todos los campos del esquema Prisma. Clasifica su uso en formularios, servicios, consultas, validaciones, impresión, exportaciones, pruebas y migraciones.

**095** Prueba el formato del PDF con nombres largos, tildes y varias páginas. Verifica que el total aparezca una sola vez al final.

**096** Investiga por separado el correo del alumno y el del responsable. Identifica dónde se capturan, guardan, recuperan y modifican.

**097** Distingue las columnas físicas de PostgreSQL de las propiedades de relación de Prisma antes de clasificar un campo como prescindible.

**098** Evalúa si conviene conservar `Alumno.correo` y qué datos o dependencias habría que comprobar antes de considerar su eliminación.

**099** Verifica dónde se almacena el parentesco y explica cómo corregir la edición visual de un valor que el formulario no envía al servidor.

**100** Prepara una guía para corregir el control de parentesco en Editar matrícula y mantener su selección en Nueva matrícula, sin modificar el esquema Prisma.

[↑ Volver al índice](#indice)

---

<a id="seccion-14"></a>

## 14 · Actualización del sistema y manuales

**101** Revisa los últimos cambios de `develop` e indica qué servicios de Docker necesitan reconstruirse para probar la versión actual.

**102** Revisa la configuración de usuarios iniciales y explica cómo incorporar una cuenta administrativa conservando las dos cuentas de matriculadores existentes.

**103** Indica cómo preparar las versiones PDF de los manuales y comprobar que se conserven las imágenes y la estructura del contenido.

**104** Explica cómo publicar los cambios de documentación en su rama y abrir un Pull Request con destino a `develop`.

[↑ Volver al índice](#indice)

---

<a id="seccion-15"></a>

## 15 · Integridad de los datos y auditoría

**105** Revisa qué campos del contacto de emergencia se guardan al matricular y cuáles se recuperan al consultar la ficha individual.

**106** Comprueba si la materia retrasada se puede consultar después de guardar la matrícula e identifica dónde se interrumpe el recorrido del dato.

**107** Verifica qué información de salud aparece en la ficha individual y cómo se evita que llegue a los listados generales.

**108** Explica cómo se transforma el campo `aldeaColonia` en la procedencia que muestra el reporte de encargados.

**109** Compara los campos opcionales de Prisma con los obligatorios del formulario y analiza cómo afectan a la edición de expedientes antiguos.

**110** Revisa qué información conserva el registro de auditoría al corregir un dato personal y si permite recuperar el valor anterior.

**111** Identifica las tablas y reglas que las migraciones crean mediante SQL y que no aparecen directamente en el esquema Prisma.

**112** Comprueba si el cálculo de edad de la ficha y el del listado usan la misma fecha de referencia cuando el estudiante cumple años.

**113** Explica qué datos de una matrícula anterior podrían verse distintos al corregir el expediente compartido del alumno.

[↑ Volver al índice](#indice)

---

> **Nota sobre la recopilación**
>
> Este documento resume una selección de todos mis prompts utilizados durante el desarrollo del Sistema de Matrícula Estudiantil.
