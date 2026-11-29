import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import Campo from '../ui/Campo';
import Tarjeta from '../ui/Tarjeta';
import TituloSeccion from '../ui/TituloSeccion';
import { fechaDeHoy } from './fechas';
import { rejilla } from './rejilla';
import { DEPARTAMENTOS, MUNICIPIOS } from './ubicaciones';
import { marcar, limpiarNombre } from './validacion';

// Los nombres coinciden con las tablas "responsable" y "alumno_responsable". No se pide salario.
export const responsableVacio = {
  nombreCompleto: '',
  parentesco: '',
  identidad: '',
  telefonoFijo: '',
  celular: '',
  correo: '',
  fechaNacimiento: '',
  ocupacion: '',
  direccion: '',
  departamento: 'Cortés',
  municipio: '',
  aldeaColonia: '',
};

// Valores del enum TipoResponsable de la base de datos
const PARENTESCOS = { MADRE: 'Madre', PADRE: 'Padre', TUTOR: 'Tutor(a)', OTRO: 'Otro' };

const listaVaciaVisible = { select: { displayEmpty: true } };

const sinSeleccion = (
  <MenuItem value="" disabled>
    Seleccionar
  </MenuItem>
);

// Parte II de la ficha de matrícula
export default function DatosResponsable({ responsable, errores = {}, onCambiar }) {
  const cambiar = (campo) => (e) => {
    const valor =
      campo === "nombreCompleto"
        ? limpiarNombre(e.target.value)
        : e.target.value;

    onCambiar({ ...responsable, [campo]: valor });
  };
  const municipios = MUNICIPIOS[responsable.departamento];
  const hoy = fechaDeHoy();
  const fechaFutura = responsable.fechaNacimiento > hoy;

  // Propiedades de un campo de texto con su longitud máxima
  const texto = (campo, maximo) => ({
    value: responsable[campo],
    onChange: cambiar(campo),
    slotProps: { htmlInput: { maxLength: maximo } },
  });

  return (
    <Tarjeta>
      <TituloSeccion
        numero="II."
        titulo="Datos del padre o encargado"
        subtitulo="Información de la persona responsable del estudiante"
      />

      <Box sx={rejilla(3)}>
        <Campo label="Nombre y apellido" placeholder="Nombres y apellidos" required {...texto('nombreCompleto', 100)} {...marcar(errores.nombreCompleto)} />
        <Campo
          label="Parentesco"
          select
          required
          value={responsable.parentesco}
          {...marcar(errores.parentesco)}
          onChange={cambiar('parentesco')}
          slotProps={listaVaciaVisible}
        >
          {sinSeleccion}
          {Object.entries(PARENTESCOS).map(([valor, etiqueta]) => (
            <MenuItem key={valor} value={valor}>
              {etiqueta}
            </MenuItem>
          ))}
        </Campo>
        <Campo label="N.º de identidad" placeholder="0000-0000-00000" required {...texto('identidad', 20)} {...marcar(errores.identidad)} />
        <Campo label="Teléfono fijo" type="tel" placeholder="0000-0000" {...texto('telefonoFijo', 20)} {...marcar(errores.telefonoFijo)} />
        <Campo label="Celular" type="tel" placeholder="0000-0000" required {...texto('celular', 20)} {...marcar(errores.celular)} />
        <Campo
          label="Correo electrónico"
          type="email"
          placeholder="nombre@dominio.com"
          {...texto('correo', 100)}
          {...marcar(errores.correo)}
        />
        <Campo
          label="Fecha de nacimiento"
          type="date"
          value={responsable.fechaNacimiento}
          onChange={cambiar('fechaNacimiento')}
          {...marcar(fechaFutura ? 'La fecha de nacimiento no puede ser futura.' : errores.fechaNacimiento)}
          slotProps={{ htmlInput: { min: '1900-01-01', max: hoy } }}
        />
        <Campo label="Ocupación" placeholder="Ocupación actual" {...texto('ocupacion', 60)} />
        <Campo label="Dirección actual" placeholder="Barrio, colonia o aldea" {...texto('direccion', 200)} />
      </Box>

      <Typography
        component="h4"
        sx={{ color: 'primary.dark', fontSize: 14, fontWeight: 700, mt: 2.75, pt: 2.375, mb: 1.75, borderTop: '1px solid #E9ECF0' }}
      >
        Lugar de procedencia
      </Typography>

      <Box sx={rejilla(3)}>
        <Campo
          label="Departamento"
          select
          value={responsable.departamento}
          // El municipio depende del departamento, así que se borra al cambiarlo
          onChange={(e) => onCambiar({ ...responsable, departamento: e.target.value, municipio: '' })}
          {...marcar(errores.departamento)}
          slotProps={listaVaciaVisible}
        >
          {sinSeleccion}
          {DEPARTAMENTOS.map((departamento) => (
            <MenuItem key={departamento} value={departamento}>
              {departamento}
            </MenuItem>
          ))}
        </Campo>
        {municipios ? (
          <Campo
            key="municipio-lista"
            label="Municipio"
            select
            value={responsable.municipio}
            onChange={cambiar('municipio')}
            {...marcar(errores.municipio)}
            slotProps={listaVaciaVisible}
          >
            {sinSeleccion}
            {municipios.map((municipio) => (
              <MenuItem key={municipio} value={municipio}>
                {municipio}
              </MenuItem>
            ))}
          </Campo>
        ) : (
          <Campo key="municipio-texto" label="Municipio" placeholder="Escriba el municipio" {...texto('municipio', 60)} {...marcar(errores.municipio)} />
        )}
        <Campo label="Comunidad (aldea o colonia)" placeholder="Escriba la comunidad" {...texto('aldeaColonia', 100)} />
      </Box>
    </Tarjeta>
  );
}
