import Box from '@mui/material/Box';
import Campo from '../ui/Campo';
import Tarjeta from '../ui/Tarjeta';
import TituloSeccion from '../ui/TituloSeccion';
import { rejilla } from './rejilla';
import { marcar, limpiarNombre } from './validacion';

// En la base de datos el contacto de emergencia se guarda en la tabla "alumno"
export const emergenciaVacia = {
  emergenciaNombre: '',
  emergenciaDireccion: '',
  emergenciaTelefono: '',
};

export default function DatosEmergencia({ emergencia, errores = {}, onCambiar }) {
  const cambiar = (campo) => (e) => {
    const valor =
      campo === "emergenciaNombre"
        ? limpiarNombre(e.target.value)
        : e.target.value;

    onCambiar({ ...emergencia, [campo]: valor });
  };

  return (
    <Tarjeta>
      <TituloSeccion titulo="Contacto de emergencia" subtitulo="Persona a quien contactar en caso de emergencia" />
      <Box sx={rejilla(3)}>
        <Campo
          label="Nombre completo"
          placeholder="Nombres y apellidos"
          required
          value={emergencia.emergenciaNombre}
          {...marcar(errores.emergenciaNombre)}
          onChange={cambiar('emergenciaNombre')}
          slotProps={{ htmlInput: { maxLength: 100 } }}
        />
        <Campo
          label="Dirección"
          placeholder="Barrio, colonia o aldea"
          value={emergencia.emergenciaDireccion}
          onChange={cambiar('emergenciaDireccion')}
          slotProps={{ htmlInput: { maxLength: 200 } }}
        />
        <Campo
          label="Tel./Cel."
          type="tel"
          placeholder="0000-0000"
          required
          value={emergencia.emergenciaTelefono}
          {...marcar(errores.emergenciaTelefono)}
          onChange={cambiar('emergenciaTelefono')}
          slotProps={{ htmlInput: { maxLength: 20 } }}
        />
      </Box>
    </Tarjeta>
  );
}
