# Manual de usuario — Sistema de Matrícula Estudiantil

**CEMG Técnico «Dr. Jorge Fidel Durón»**, San Francisco de Yojoa, Cortés.

Las capturas usan datos ficticios.

## Contenido

1. [Usuarios y permisos](#1-usuarios-y-permisos)
2. [Entrar y salir](#2-entrar-y-salir)
3. [La pantalla principal](#3-la-pantalla-principal)
4. [Registrar una matrícula](#4-registrar-una-matrícula)
5. [Buscar y consultar matrículas](#5-buscar-y-consultar-matrículas)
6. [Imprimir la ficha](#6-imprimir-la-ficha)
7. [Corregir datos](#7-corregir-datos)
8. [Cursos y secciones](#8-cursos-y-secciones)
9. [Reportes](#9-reportes)
10. [Usuarios y contraseñas](#10-usuarios-y-contraseñas-solo-administrador)
11. [Preguntas frecuentes](#11-preguntas-frecuentes)

## 1. Usuarios y permisos

| Tarea | Administrador | Matriculador |
|-------|:---:|:---:|
| Matricular, buscar, editar e imprimir | Sí | Sí |
| Administrar cursos y secciones | Sí | Sí |
| Generar reportes | Sí | Sí |
| Cambiar contraseñas | Sí | No |

El sistema tiene un administrador y dos matriculadores.

## 2. Entrar y salir

![Inicio de sesión](img/01-inicio-sesion.png)

1. Abra el sistema en el navegador (la dirección la da quien lo instaló).
2. Escriba su **usuario** y **contraseña** y pulse **Ingresar**.
3. Para salir, pulse **Cerrar sesión** al final del menú. Hágalo siempre en una computadora compartida.

La sesión dura 8 horas. Después de **5 intentos fallidos**, ese usuario queda bloqueado durante **15 minutos**, en todas las computadoras.

## 3. La pantalla principal

![Inicio](img/02-inicio.png)

- El **menú** de la izquierda lleva a cada sección.
- El **año lectivo**, arriba a la derecha, decide qué año se consulta en todo el sistema.
- **Inicio** muestra el total de matriculados, los estudiantes por curso, bachillerato y sección, y las matrículas por matriculador. Solo cuenta las matrículas vigentes.

El sistema crea el año nuevo por sí solo. No se puede trabajar con años futuros.

## 4. Registrar una matrícula

Entre en **Nueva matrícula**. La ficha tiene cuatro partes y se guarda completa con un solo botón. Los campos con asterisco (\*) son obligatorios.

Formatos: identidad `0000-0000-00000`, teléfono `0000-0000`.

### 4.1. Datos del alumno

![Datos del alumno](img/03-nueva-alumno.png)

La edad se calcula sola a partir de la fecha de nacimiento.

### 4.2. Salud y contacto de emergencia

![Salud y emergencia](img/04-nueva-salud.png)

Si responde **Sí** en una pregunta de salud, escriba el detalle. Los datos de salud solo aparecen en la ficha del estudiante, nunca en listados ni reportes.

### 4.3. Padre o encargado

![Padre o encargado](img/05-nueva-encargado.png)

Si el encargado ya está registrado (por ejemplo, tiene otro hijo en el centro), búsquelo por su número de identidad para no escribirlo de nuevo.

### 4.4. Datos de matrícula

![Datos de matrícula](img/06-nueva-matricula.png)

Elija curso, sección y jornada. El **área** se asigna sola. En 10mo, 11vo y 12vo el **bachillerato** es obligatorio.

Pulse **Guardar matrícula**. Si falta algo, el sistema lo señala y no guarda nada hasta que se corrija.

## 5. Buscar y consultar matrículas

![Buscar matrículas](img/07-buscar.png)

Busque por nombre, identidad, curso o sección, y filtre por curso y estado. En cada fila puede:

- **Ver ficha**.
- **Editar** (lápiz).
- **Anular** (✕ roja): para una matrícula registrada por error.

A la derecha aparece el **historial** del estudiante.

### Matricular a un estudiante en otro año

1. Seleccione el estudiante.
2. Elija el año de destino en la barra superior.
3. Pulse **Matricular en otro año**. Se reutiliza su expediente; no lo registre como alumno nuevo.

Un estudiante solo puede tener una matrícula vigente por año.

## 6. Imprimir la ficha

![Ficha de matrícula](img/08-ficha.png)

Abra la ficha y pulse **Imprimir ficha**. Sale en tamaño carta, con espacios para las firmas. Para guardarla como PDF, elija «Guardar como PDF» en la ventana de impresión.

## 7. Corregir datos

### 7.1. Datos del alumno y del encargado

![Editar ficha](img/09-editar.png)

Pulse el lápiz, corrija y pulse **Guardar cambios**. Solo se pueden editar matrículas vigentes. Los datos personales del alumno cambian para todos los años.

La sección, el estado y el encargado vinculado se cambian con sus propias opciones.

### 7.2. Cambiar o quitar un encargado

En **Buscar matrículas**, bloque **Corregir responsable en una ficha**: busque al estudiante, elija el responsable actual y cámbielo o quítelo. El cambio afecta solo a ese estudiante.

### 7.3. Archivar o borrar fichas

En el bloque **Administrar fichas**:

- **Archivar** oculta una ficha; **Restaurar** la recupera.
- **Borrar** la elimina definitivamente y solo funciona si el estudiante no tiene ninguna matrícula.

## 8. Cursos y secciones

![Cursos y secciones](img/10-cursos.png)

Se muestran las secciones del año seleccionado, con su cantidad de estudiantes (por ejemplo, **7mo-1**).

| Crear curso | Crear sección |
|---|---|
| ![Crear curso](img/11-crear-curso.png) | ![Crear sección](img/12-crear-seccion.png) |

- **Editar** cambia los datos de un curso.
- La **✕** de una sección la elimina. No se puede si tiene estudiantes vigentes. Si solo tiene historial, se desactiva y se conserva.
- **Eliminar** un curso con secciones lo desactiva sin borrar su historial.

## 9. Reportes

### 9.1. Listado de estudiantes

![Listado de estudiantes](img/13-estudiantes.png)

Filtre por año, curso, sección y bachillerato. Luego use **Imprimir listado**, **Exportar a Excel** o **Descargar PDF**. Los tres respetan los filtros.

El botón **⋮** de cada estudiante ofrece:

![Acciones](img/14-acciones.png)

**Cambiar de sección.** Solo dentro del mismo curso, año y bachillerato.

![Cambiar de sección](img/15-cambiar-seccion.png)

**Retirar de esta sección.** Pide el motivo. La matrícula queda como «Retirada» y el expediente se conserva.

![Retirar](img/16-retirar.png)

### 9.2. Padres o encargados

![Padres o encargados](img/17-encargados.png)

Filtre por departamento, municipio, comunidad y parentesco. También se imprime y exporta.

## 10. Usuarios y contraseñas (solo administrador)

![Usuarios](img/18-usuarios.png)

1. Entre en **Usuarios**.
2. Pulse **Cambiar contraseña** en la fila del usuario.
3. Escriba **su contraseña de administrador** y la nueva dos veces (mínimo 8 caracteres).

![Cambiar contraseña](img/19-cambiar-contrasena.png)

El usuario afectado tendrá que entrar de nuevo con la contraseña nueva.

Guarde la contraseña del administrador en un lugar seguro: si se pierde, solo la puede restablecer un técnico.

## 11. Preguntas frecuentes

**Olvidé mi contraseña.** Pida al administrador que le asigne una nueva.

**Anular o retirar, ¿cuál uso?** *Anular* si la matrícula se registró por error. *Retirar* si el estudiante deja la sección.

**No aparece un curso o una sección al matricular.** Revise el año seleccionado y que exista una sección activa en **Cursos y secciones**.

**No puedo descargar el listado.** Los botones se desactivan cuando el filtro no tiene resultados.

**Dice «No se pudo conectar con el servidor».** Compruebe que la computadora principal esté encendida, con el sistema iniciado, y conectada a la red.
