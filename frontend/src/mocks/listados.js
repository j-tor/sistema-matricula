// DATOS DE EJEMPLO (ficticios, basados en el diseño). Borrar cuando se conecte el backend.
// Los datos de salud NO van en los listados: solo aparecen en la ficha de un estudiante (#47).

const matricula = (idMatricula, nombre, identidad, sexoEdad, curso, seccion, jornada, estado, extra = {}) => ({
  idMatricula,
  nombre,
  identidad,
  edad: sexoEdad,
  curso,
  seccion,
  jornada,
  estado,
  anio: 2025,
  bachillerato: null,
  ...extra,
});

export const matriculasEjemplo = [
  matricula(1, 'María Fernanda López García', '0501-2010-01234', 15, '7mo', 1, 'Matutina', 'VIGENTE'),
  matricula(2, 'José Daniel Hernández Mejía', '0506-2009-00872', 16, '8vo', 2, 'Matutina', 'VIGENTE'),
  matricula(3, 'Ana Sofía Martínez Reyes', '0501-2008-01543', 17, '9no', 1, 'Vespertina', 'VIGENTE'),
  matricula(4, 'Carlos Eduardo Rivera Pineda', '0510-2007-00459', 18, '10mo', 1, 'Matutina', 'VIGENTE', {
    bachillerato: 'Informática',
  }),
  matricula(5, 'Daniela Alejandra Cruz Flores', '0501-2006-02118', 19, '11vo', 2, 'Vespertina', 'RETIRADA', {
    bachillerato: 'Electromecánica',
  }),
  matricula(6, 'Luis Fernando Ortiz Sabillón', '0501-2010-00987', 15, '7mo', 1, 'Matutina', 'VIGENTE'),
  matricula(7, 'Karla Vanessa Mejía Duarte', '0502-2010-00311', 14, '7mo', 1, 'Matutina', 'VIGENTE'),
  matricula(8, 'Brayan Josué Castro Núñez', '0501-2011-01820', 14, '7mo', 2, 'Vespertina', 'ANULADA'),
  matricula(9, 'Wendy Paola Amaya Zelaya', '0503-2009-00644', 16, '8vo', 1, 'Matutina', 'VIGENTE'),
  matricula(10, 'Kevin Alexander Paz Orellana', '0501-2007-01172', 18, '10mo', 1, 'Matutina', 'VIGENTE', {
    bachillerato: 'Informática',
  }),
  matricula(11, 'Gabriela Michelle Santos Lara', '0507-2006-00529', 19, '12vo', 1, 'Matutina', 'VIGENTE', {
    bachillerato: 'Innovación y Desarrollo Agropecuario',
  }),
  matricula(12, 'Josué Enrique Maldonado Ríos', '0501-2008-00276', 17, '9no', 1, 'Vespertina', 'VIGENTE'),
];

// Historial de ejemplo de un estudiante: la matrícula actual y las de años anteriores
export const historialEjemplo = (m) => [
  { anio: m.anio, seccion: `${m.curso}-${m.seccion}`, estado: m.estado, nota: 'Registrada el 20/01/2025' },
  { anio: m.anio - 1, seccion: 'Año anterior', estado: 'VIGENTE', nota: 'Promovido · Año finalizado' },
];

const encargado = (id, nombre, parentesco, telefono, departamento, municipio, comunidad, estudiantes) => ({
  id,
  nombre,
  parentesco,
  telefono,
  departamento,
  municipio,
  comunidad,
  estudiantes,
});

export const encargadosEjemplo = [
  encargado(1, 'Rosa Elena García', 'MADRE', '9982-1045', 'Cortés', 'San Francisco de Yojoa', 'Río Lindo', [
    'María Fernanda López García',
  ]),
  encargado(2, 'Juan Alberto Hernández', 'PADRE', '9765-3381', 'Cortés', 'Villanueva', 'Dos Caminos', [
    'José Daniel Hernández Mejía',
  ]),
  encargado(3, 'Suyapa Martínez Reyes', 'MADRE', '9451-6670', 'Cortés', 'San Pedro Sula', 'Colonia Satélite', [
    'Ana Sofía Martínez Reyes',
    'Josué Enrique Maldonado Ríos',
  ]),
  encargado(4, 'Marta Isabel Pineda', 'TUTOR', '8812-4093', 'Santa Bárbara', 'Azacualpa', 'El Mogote', [
    'Carlos Eduardo Rivera Pineda',
  ]),
  encargado(5, 'Óscar Armando Cruz', 'PADRE', '9640-2218', 'Cortés', 'San Francisco de Yojoa', 'Cañaveral', [
    'Daniela Alejandra Cruz Flores',
  ]),
  encargado(6, 'Dilcia Maribel Sabillón', 'MADRE', '3315-8802', 'Cortés', 'San Francisco de Yojoa', 'Santa Elena', [
    'Luis Fernando Ortiz Sabillón',
  ]),
  encargado(7, 'Nelson Javier Mejía', 'OTRO', '9528-0073', 'Yoro', 'Santa Rita', 'Barrio El Centro', [
    'Karla Vanessa Mejía Duarte',
  ]),
];

// Ficha completa de ejemplo. Solo se muestra al abrir un estudiante.
export const fichaEjemplo = (m) => {
  // Se usa el encargado de ejemplo vinculado al estudiante, si lo hay
  const vinculado = encargadosEjemplo.find((e) => e.estudiantes.includes(m.nombre));
  const parentescos = { MADRE: 'Madre', PADRE: 'Padre', TUTOR: 'Tutor(a)', OTRO: 'Otro' };

  return {
  expediente: `${m.anio}-${String(740 + m.idMatricula).padStart(5, '0')}`,
  fechaMatricula: '20 de enero de 2025',
  alumno: {
    // El año coincide con el que lleva la identidad de ejemplo
    fechaNacimiento: `14/05/${m.identidad.split('-')[1]}`,
    telefono: '9876-1240',
    direccion: 'Barrio El Centro, San Francisco de Yojoa',
  },
  salud: { enfermedad: 'No', medicamento: 'No', problemaFisico: 'No' },
  emergencia: { nombre: 'Contacto de ejemplo', telefono: '9999-0000' },
  responsable: {
    nombre: vinculado?.nombre ?? 'Encargado de ejemplo',
    parentesco: parentescos[vinculado?.parentesco] ?? 'Otro',
    identidad: '0501-1985-00678',
    celular: vinculado?.telefono ?? '9999-0001',
    ocupacion: 'Comerciante',
    direccion: 'Barrio El Centro, San Francisco de Yojoa',
    procedencia: vinculado
      ? `${vinculado.comunidad}, ${vinculado.municipio}, ${vinculado.departamento}`
      : 'San Francisco de Yojoa, Cortés',
  },
  };
};
