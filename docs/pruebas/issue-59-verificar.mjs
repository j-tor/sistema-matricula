// Comprueba contra la API real los criterios de aceptación que se pueden verificar sin pantalla.
// Usar SOLO con una base de datos de prueba recién creada (migrada y con seed): inserta datos.
//   API_URL=http://localhost:3005 CLAVE=... node docs/pruebas/issue-59-verificar.mjs
const API = `${process.env.API_URL ?? 'http://localhost:3005'}/api`;
const CLAVE = process.env.CLAVE;
let token = '';
const resultados = [];
const comprobar = (criterio, texto, ok, detalle = '') => resultados.push({ criterio, texto, ok: Boolean(ok), detalle });

async function api(metodo, ruta, cuerpo, conToken = token) {
  const r = await fetch(API + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(conToken ? { Authorization: `Bearer ${conToken}` } : {}) },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  const texto = await r.text();
  let datos = texto;
  try { datos = JSON.parse(texto); } catch { /* no es JSON */ }
  return { s: r.status, d: datos };
}
const bien = (r) => r.s >= 200 && r.s < 300;
const exigir = (r, que) => { if (!bien(r)) throw new Error(`${que}: ${r.s} ${JSON.stringify(r.d)}`); return r.d; };

const entrar = async (username) => exigir(await api('POST', '/autenticacion/login', { username, password: CLAVE }, ''), `login ${username}`);

// 1. Dos matriculadores
const s1 = await entrar('prueba1');
const s2 = await entrar('prueba2');
const t1 = s1.token, t2 = s2.token;
comprobar(1, 'Dos matriculadores entran con sus credenciales', t1 && t2 && t1 !== t2);
comprobar(1, 'Una contraseña mala se rechaza', (await api('POST', '/autenticacion/login', { username: 'prueba1', password: 'mala' }, '')).s === 401);
token = t1;

const anio = exigir(await api('GET', '/anios-lectivos/actual'), 'año actual').anioActual;
const anios = exigir(await api('GET', '/anios-lectivos'), 'años');
comprobar(5, 'El año actual existe (creado automáticamente)', anios.some((a) => a.anio === anio), `actual=${anio}`);
await api('POST', '/anios-lectivos', { anio: anio - 1 });

const cursos = exigir(await api('GET', '/cursos'), 'cursos');
const septimo = cursos.find((c) => c.codigo === '7mo');
const idCurso = septimo.idCurso;
const crearSeccion = async (numero, a = anio) => api('POST', '/secciones', { idCurso, anio: a, numero });
const sec1 = exigir(await crearSeccion(1), 'sección 7mo-1');
const sec2 = exigir(await crearSeccion(2), 'sección 7mo-2');
const secPrev = exigir(await crearSeccion(1, anio - 1), 'sección año anterior');

// 5. Años futuros
const futuroSeccion = await crearSeccion(3, anio + 1);
comprobar(5, 'No se crean secciones en un año futuro', !bien(futuroSeccion), `${futuroSeccion.s} ${futuroSeccion.d?.message}`);
const futuroAnio = await api('POST', '/anios-lectivos', { anio: anio + 1 });
comprobar(5, 'El backend rechaza CREAR el año lectivo futuro', !bien(futuroAnio), `POST /anios-lectivos ${anio + 1} respondió ${futuroAnio.s}`);

const actual2 = exigir(await api('GET', '/anios-lectivos/actual'), 'año actual 2').anioActual;
comprobar(5, 'El año actual no cambia aunque exista un registro futuro', actual2 === anio, `actual=${actual2}`);
const futuroMat = await api('POST', '/matriculas', { anioLectivo: anio + 1, alumno: { nombreCompleto: 'Alumno Futuro', identidad: '0501-2012-99999', fechaNacimiento: '2012-03-15' }, emergencia: { emergenciaNombre: 'Contacto', emergenciaTelefono: '9999-2222' }, responsable: { parentesco: 'PADRE', nombreCompleto: 'Padre Futuro', identidad: '0501-1980-99999', celular: '9999-3333' }, salud: { padeceEnfermedad: false, tomaMedicamento: false, tieneProblemaFisico: false }, matricula: { idCurso, idSeccion: sec1.idSeccion, jornada: 'Matutina' } });
comprobar(5, 'No se matricula en un año futuro', !bien(futuroMat), `${futuroMat.s}`);

// 2 y 4. Ficha completa en una sola operación
const ficha = (n, idSeccion, a = anio) => ({
  anioLectivo: a,
  alumno: { nombreCompleto: `Alumno ${n}`, identidad: `0501-2012-0000${n.charCodeAt(0) % 10}`, fechaNacimiento: '2012-03-15', telefono: '9999-1111', direccion: 'Barrio Centro' },
  emergencia: { emergenciaNombre: 'Contacto Emergencia', emergenciaDireccion: 'Barrio Arriba', emergenciaTelefono: '9999-2222' },
  responsable: { parentesco: 'PADRE', nombreCompleto: `Padre ${n}`, identidad: `0501-1980-0000${n.charCodeAt(0) % 10}`, telefonoFijo: '2670-1111', celular: '9999-3333', correo: 'p@ejemplo.com', fechaNacimiento: '1980-01-01', ocupacion: 'Agricultor', direccion: 'Barrio Centro', departamento: 'Cortés', municipio: 'San Francisco de Yojoa', aldeaColonia: 'Río Lindo' },
  salud: { padeceEnfermedad: true, enfermedadDetalle: 'SECRETO-ASMA', tomaMedicamento: true, medicamentoDetalle: 'SECRETO-INHALADOR', tieneProblemaFisico: false },
  matricula: { idCurso, idSeccion, jornada: 'Matutina', materiaRetrasada: 'Matemáticas' },
});
const alta = await api('POST', '/matriculas', ficha('A', sec1.idSeccion));
comprobar(2, 'La ficha se guarda completa con una sola petición', bien(alta), `${alta.s} ${alta.d?.message ?? ''}`);
const altaB = exigir(await api('POST', '/matriculas', ficha('B', sec1.idSeccion), t2), 'alumno B');
const malo = ficha('C', sec1.idSeccion); malo.responsable.celular = 'x';
await api('POST', '/matriculas', malo);
const buscarC = exigir(await api('GET', '/alumnos/buscar?q=Alumno%20C'), 'buscar C');
comprobar(2, 'Si la ficha tiene un error no se guarda nada a medias', (buscarC.length ?? buscarC.alumnos?.length ?? 0) === 0, JSON.stringify(buscarC).slice(0, 80));

const listar = async (a = anio, estado = '') => exigir(await api('GET', `/matriculas?anio=${a}${estado}`), 'listado');
let lista = await listar();
const A = lista.find((m) => m.nombre === 'Alumno A');
const B = lista.find((m) => m.nombre === 'Alumno B');

const vista = exigir(await api('GET', `/matriculas/${A.idMatricula}/ficha`), 'ficha');
const campos = JSON.stringify(vista);
for (const campo of ['materiaRetrasada', 'enfermedadDetalle', 'emergenciaDireccion', 'telefonoFijo', 'fechaNacimiento', 'ocupacion', 'departamento']) {
  comprobar(4, `La ficha guardada devuelve «${campo}»`, campos.includes(`"${campo}"`));
}
comprobar(4, 'La ficha no tiene salario', !/salario|sueldo/i.test(campos));

// 3. Editar alumno y encargado juntos
const resp = vista.alumno.responsables[0].responsable;
const edicion = await api('PATCH', `/matriculas/${A.idMatricula}/ficha`, { alumno: { nombreCompleto: 'Alumno A Editado' }, responsable: { celular: '9999-4444' }, idResponsable: resp.idResponsable });
const v2 = exigir(await api('GET', `/matriculas/${A.idMatricula}/ficha`), 'ficha 2');
comprobar(3, 'Se editan alumno y encargado en una operación', bien(edicion) && v2.alumno.nombreCompleto === 'Alumno A Editado' && v2.alumno.responsables[0].responsable.celular === '9999-4444', `${edicion.s} ${edicion.d?.message ?? ''}`);
const edicionMala = await api('PATCH', `/matriculas/${A.idMatricula}/ficha`, { alumno: { nombreCompleto: 'Otro Nombre' }, responsable: { celular: 'mal' }, idResponsable: resp.idResponsable });
const v3 = exigir(await api('GET', `/matriculas/${A.idMatricula}/ficha`), 'ficha 3');
comprobar(3, 'Si la edición falla no queda nada a medias', !bien(edicionMala) && v3.alumno.nombreCompleto === 'Alumno A Editado');

// 9. Sin duplicados en el año
const dup = ficha('A', sec2.idSeccion); delete dup.alumno; delete dup.emergencia; dup.idAlumno = A.idAlumno;
dup.responsable = { idResponsable: resp.idResponsable, parentesco: 'PADRE' };
const rdup = await api('POST', '/matriculas', dup);
comprobar(9, 'No se admite otra matrícula vigente en el mismo año', !bien(rdup), `${rdup.s} ${rdup.d?.message}`);

// 8. Otro año sin duplicar expediente
const otro = { ...dup, anioLectivo: anio - 1, matricula: { ...dup.matricula, idSeccion: secPrev.idSeccion } };
const rotro = await api('POST', '/matriculas', otro);
const hist = exigir(await api('GET', `/alumnos/${A.idAlumno}/historial`), 'historial');
comprobar(8, 'Se matricula en otro año con el mismo expediente y se conserva el historial', bien(rotro) && (await listar(anio - 1)).some((m) => m.idAlumno === A.idAlumno), `${rotro.s}; historial ${JSON.stringify(hist).length} bytes`);

// 13. Dashboard antes y después
const dash = async () => exigir(await api('GET', `/dashboard?anio=${anio}`), 'dashboard');
comprobar(13, 'El dashboard cuenta las matrículas vigentes', (await dash()).totales.matriculados === 2);

// 7. Cambiar y retirar
const cambio = await api('PATCH', `/matriculas/${A.idMatricula}/cambiar-seccion`, { idSeccionDestino: sec2.idSeccion });
lista = await listar();
comprobar(7, 'Se cambia de 7mo-1 a 7mo-2 y el listado lo refleja', bien(cambio) && lista.find((m) => m.idAlumno === A.idAlumno)?.seccion === 2, `${cambio.s}`);
const retiro = await api('PATCH', `/matriculas/${B.idMatricula}/retirar`, { motivo: 'Matriculado por error' });
lista = await listar();
comprobar(7, 'Se retira sin borrar el expediente', bien(retiro) && !lista.some((m) => m.idAlumno === B.idAlumno) && bien(await api('GET', `/alumnos/${B.idAlumno}/historial`)), `${retiro.s}`);
const despues = await dash();
comprobar(13, 'El dashboard refleja el retiro', despues.totales.matriculados === 1, `matriculados=${despues.totales.matriculados}`);

// 6. Crear, editar y desactivar
const vacia = exigir(await crearSeccion(5), 'sección vacía');
const editada = await api('PATCH', `/secciones/${vacia.idSeccion}`, { numero: 6 });
const borrada = await api('DELETE', `/secciones/${vacia.idSeccion}`);
comprobar(6, 'Se crea, edita y elimina una sección sin historial', bien(editada) && borrada.d?.accion === 'eliminada', `${editada.s} ${JSON.stringify(borrada.d)}`);
const conHistorial = await api('DELETE', `/secciones/${sec1.idSeccion}`);
comprobar(6, 'Una sección con matrículas se desactiva, no se borra', conHistorial.d?.accion === 'desactivada', JSON.stringify(conHistorial.d).slice(0, 80));
const nuevoCurso = await api('POST', '/cursos', { codigo: '6to', nombre: 'Sexto', nivel: 'BASICA' });
const cursoEditado = nuevoCurso.d?.idCurso && await api('PATCH', `/cursos/${nuevoCurso.d.idCurso}`, { nombre: 'Sexto grado' });
comprobar(6, 'Se crean y editan cursos', bien(nuevoCurso) && cursoEditado && bien(cursoEditado), `${nuevoCurso.s}`);
comprobar(14, 'El historial sigue tras desactivar la sección', (await listar(anio, '&estado=TODOS')).length === 2);

// 14. Persistencia tras cerrar sesión
exigir(await api('POST', '/autenticacion/logout'), 'logout');
comprobar(14, 'La sesión cerrada deja de servir', (await api('GET', `/matriculas?anio=${anio}`)).s === 401);
token = (await entrar('prueba1')).token;
comprobar(14, 'Los datos siguen al volver a entrar', (await listar()).some((m) => m.nombre === 'Alumno A Editado'));

// 17 y 11. Sin salud ni salario en listados
const masivos = JSON.stringify([await listar(anio, '&estado=TODOS'), await dash(), exigir(await api('GET', '/reportes/encargados'), 'encargados')]);
comprobar(17, 'Listados, dashboard y reporte de encargados no traen salud', !/SECRETO|enfermedad|medicamento|problemaFisico/i.test(masivos));
comprobar(11, 'El reporte de encargados trae procedencia y no salario', /Río Lindo/.test(masivos) && !/salario|sueldo/i.test(masivos));

// 16. Mensajes de error en español
const errores = [rdup, futuroSeccion, await api('POST', '/matriculas', {}), await api('GET', '/matriculas?anio=abc'), await api('GET', '/matriculas/999999/ficha'), await api('POST', '/secciones', {})];
const textos = errores.map((e) => String(e.d?.message));
comprobar(16, 'Los errores de la API llegan en español', textos.every((m) => !/must|invalid|required|not found|already|failed/i.test(m)), textos.join(' | '));

for (const r of resultados.sort((a, b) => a.criterio - b.criterio)) {
  console.log(`${r.ok ? 'OK   ' : 'FALLA'} [${r.criterio}] ${r.texto}${r.ok || !r.detalle ? '' : ` -> ${r.detalle}`}`);
}
console.log(`\n${resultados.filter((r) => r.ok).length}/${resultados.length} comprobaciones correctas`);
