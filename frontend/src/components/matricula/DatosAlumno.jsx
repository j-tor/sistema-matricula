import Box from '@mui/material/Box';
import Campo from '../ui/Campo';
import { calcularEdad, fechaDeHoy } from './fechas';
import { rejilla } from './rejilla';
import { marcar, limpiarNombre } from './validacion';

// Los nombres coinciden con la tabla "alumno" de la base de datos
export const alumnoVacio = {
  nombreCompleto: '',
  identidad: '',
  fechaNacimiento: '',
  telefono: '',
  direccion: '',
};

const textoEdad = (edad) => {
  if (edad === null) return '';
  return edad === 1 ? '1 año' : `${edad} años`;
};

export default function DatosAlumno({ alumno, errores = {}, onCambiarAlumno }) {
  const cambiar = (campo) => (e) => {
    const valor =
      campo === "nombreCompleto"
        ? limpiarNombre(e.target.value)
        : e.target.value;
    onCambiarAlumno({ ...alumno, [campo]: valor });
  };
  const hoy = fechaDeHoy();
  const fechaFutura = alumno.fechaNacimiento > hoy;

  return (
    <>

      <Box sx={rejilla(3)}>
        <Campo
          label="Nombre completo"
          placeholder="Nombres y apellidos"
          required
          value={alumno.nombreCompleto}
          {...marcar(errores.nombreCompleto)}
          onChange={cambiar('nombreCompleto')}
          slotProps={{ htmlInput: { maxLength: 100 } }}
        />
        <Campo
          label="N.º de identidad"
          placeholder="0000-0000-00000"
          required
          value={alumno.identidad}
          {...marcar(errores.identidad)}
          onChange={cambiar('identidad')}
          slotProps={{ htmlInput: { maxLength: 20 } }}
        />
        <Campo
          label="Fecha de nacimiento"
          type="date"
          required
          value={alumno.fechaNacimiento}
          onChange={cambiar('fechaNacimiento')}
          {...marcar(fechaFutura ? 'La fecha de nacimiento no puede ser futura.' : errores.fechaNacimiento)}
          slotProps={{ htmlInput: { min: '1900-01-01', max: hoy } }}
        />
        <Campo
          label="Edad"
          placeholder="—"
          value={textoEdad(calcularEdad(alumno.fechaNacimiento))}
          ayuda="Se calcula automáticamente"
          slotProps={{ input: { readOnly: true, sx: { bgcolor: 'superficie.hundida', color: 'text.secondary' } } }}
        />
        <Campo
          label="Teléfono/Cel."
          type="tel"
          placeholder="0000-0000"
          value={alumno.telefono}
          onChange={cambiar('telefono')}
          {...marcar(errores.telefono)}
          slotProps={{ htmlInput: { maxLength: 20 } }}
        />

        <Campo
          label="Dirección actual"
          placeholder="Barrio, colonia o aldea"
          value={alumno.direccion}
          onChange={cambiar('direccion')}
          slotProps={{ htmlInput: { maxLength: 200 } }}
        />
      </Box>
    </>
  );
}
