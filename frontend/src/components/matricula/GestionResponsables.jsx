import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import Campo from '../ui/Campo';
import Tarjeta, { TarjetaEncabezado } from '../ui/Tarjeta';
import { PARENTESCOS } from '../listados/etiquetas';
import api from '../../services/api';

export default function GestionResponsables() {
  const [consulta, setConsulta] = useState('');
  const [alumnos, setAlumnos] = useState([]);
  const [alumno, setAlumno] = useState('');
  const [resultadosAbiertos, setResultadosAbiertos] = useState(false);
  const [vinculos, setVinculos] = useState([]);
  const [vinculo, setVinculo] = useState('');
  const [identidad, setIdentidad] = useState('');
  const [parentesco, setParentesco] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState(null);

  async function ejecutar(accion) {
    setOcupado(true);
    setAviso(null);
    try {
      await accion();
    } catch (error) {
      setAviso({ severity: 'error', texto: error.response?.data?.message || 'No se pudo completar la operación.' });
    } finally {
      setOcupado(false);
    }
  }

  function buscar(evento) {
    evento.preventDefault();
    setAlumno('');
    setVinculo('');
    setAlumnos([]);
    setResultadosAbiertos(false);
    setVinculos([]);
    ejecutar(async () => {
      const { data } = await api.get('/alumnos/buscar', { params: { q: consulta } });
      const activos = data.filter((fila) => fila.activo);
      setAlumnos(activos);
      setResultadosAbiertos(activos.length > 0);
      if (!activos.length) setAviso({ severity: 'info', texto: 'No se encontraron estudiantes activos.' });
    });
  }

  function elegirAlumno(evento) {
    const id = evento.target.value;
    setAlumno(id);
    setResultadosAbiertos(false);
    setVinculo('');
    setIdentidad('');
    setVinculos([]);
    ejecutar(async () => {
      const { data } = await api.get(`/alumnos/${id}/responsables`);
      setVinculos(data);
      if (!data.length) setAviso({ severity: 'info', texto: 'El estudiante no tiene responsables vinculados.' });
    });
  }

  function guardar(quitar) {
    const mensaje = quitar ? '¿Quitar este responsable de la ficha?' : '¿Cambiar el responsable de esta ficha?';
    if (!window.confirm(mensaje)) return;
    ejecutar(async () => {
      const { data } = await api.patch(`/alumnos/${alumno}/responsables/${vinculo}`, {
        identidad: quitar ? null : identidad,
        parentesco: quitar ? undefined : parentesco,
      });
      setVinculos(data);
      setVinculo('');
      setIdentidad('');
      setAviso({ severity: 'success', texto: 'Vínculo actualizado.' });
    });
  }

  return (
    <Tarjeta sx={{ mb: 2.25 }}>
      <TarjetaEncabezado titulo="Corregir responsable en una ficha" />
      <Box sx={{ p: 2, display: 'grid', gap: 2 }}>
        <Box component="form" onSubmit={buscar} sx={{ display: 'flex', gap: 1 }}>
          <Campo label="Nombre o identidad del estudiante" value={consulta} onChange={(e) => setConsulta(e.target.value)} disabled={ocupado} />
          <Button type="submit" disabled={ocupado || consulta.trim().length < 2}>Buscar</Button>
        </Box>
        {alumnos.length > 0 && (
          <Campo
            label="Estudiante"
            select
            value={alumno}
            onChange={elegirAlumno}
            disabled={ocupado}
            slotProps={{
              select: {
                open: resultadosAbiertos && !ocupado,
                onOpen: () => setResultadosAbiertos(true),
                onClose: () => setResultadosAbiertos(false),
              },
            }}
          >
            {alumnos.map((fila) => (
              <MenuItem key={fila.idAlumno} value={fila.idAlumno}>{fila.nombreCompleto} · {fila.identidad}</MenuItem>
            ))}
          </Campo>
        )}
        {vinculos.length > 0 && (
          <Campo label="Responsable actual" select value={vinculo} onChange={(e) => {
            setVinculo(e.target.value);
            setIdentidad('');
            setParentesco('');
          }} disabled={ocupado}>
            {vinculos.map((fila) => (
              <MenuItem key={fila.idResponsable} value={fila.idResponsable}>
                {fila.responsable.nombreCompleto} · {PARENTESCOS[fila.parentesco]}
              </MenuItem>
            ))}
          </Campo>
        )}
        {vinculo && (
          <>
            <Typography variant="body2">El cambio se aplica únicamente al estudiante seleccionado.</Typography>
            <Campo label="Identidad del nuevo responsable registrado" value={identidad} onChange={(e) => setIdentidad(e.target.value)} disabled={ocupado} />
            <Campo label="Parentesco del nuevo responsable" select value={parentesco}
              onChange={(e) => setParentesco(e.target.value)} disabled={ocupado}>
              {Object.entries(PARENTESCOS).map(([valor, etiqueta]) => (
                <MenuItem key={valor} value={valor}>{etiqueta}</MenuItem>
              ))}
            </Campo>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button onClick={() => guardar(false)} disabled={ocupado || !identidad.trim() || !parentesco}>Cambiar responsable</Button>
              <Button color="error" onClick={() => guardar(true)} disabled={ocupado}>Quitar responsable</Button>
            </Box>
          </>
        )}
        {aviso && <Alert severity={aviso.severity}>{aviso.texto}</Alert>}
      </Box>
    </Tarjeta>
  );
}
