# Ejecutar el sistema en Windows (sin Docker)

Requisitos en la computadora servidor: **Node.js**, **PostgreSQL** (con su usuario y contraseña) y **Git**.

1. Ejecutar `crear-acceso-directo.bat` una vez: crea en el escritorio «Sistema de Matricula» y «Detener Sistema de Matricula».
2. Abrir «Sistema de Matricula». La primera vez pide el usuario, la contraseña y el puerto de PostgreSQL, y tres usuarios: el administrador y 2 matriculadores (contraseñas de 8 caracteres o más). Solo el administrador puede cambiar contraseñas, desde la pantalla «Usuarios». Después crea la base `sistema_matricula`, las tablas y los datos iniciales, y abre el navegador.
3. Las demás computadoras del colegio entran desde el navegador a la dirección que muestra la ventana (`http://IP-DEL-SERVIDOR:5174`). Solo hay una base de datos, la del servidor.

Notas
- La configuración se guarda en `backend\.env` (no se sube a GitHub).
- Para que otras computadoras entren, ejecutar el acceso directo una vez como administrador: abre el puerto 5174 en el firewall.
- Tras actualizar el código con `git pull`, el sistema se vuelve a compilar solo al iniciar.
- «Detener Sistema de Matricula» apaga el backend (3005) y el frontend (5174).
