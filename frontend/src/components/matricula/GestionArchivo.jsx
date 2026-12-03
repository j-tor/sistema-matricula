import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Campo from '../ui/Campo';
import Tarjeta, { TarjetaEncabezado } from '../ui/Tarjeta';
import api from '../../services/api';

export default function GestionArchivo() {
  const [consulta, setConsulta] = useState('');
  const [estado, setEstado] = useState('activo');
  const [fichas, setFichas] = useState([]);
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
    setFichas([]);
    ejecutar(async () => {
      const { data } = await api.get('/alumnos/buscar', { params: { q: consulta, estado } });
      setFichas(data);
      if (!data.length) setAviso({ severity: 'info', texto: 'No se encontraron fichas.' });
    });
  }

  function cambiar(ficha, borrar) {
    const accion = borrar ? 'borrar definitivamente' : ficha.activo ? 'archivar' : 'restaurar';
    const motivo = borrar ? ' Confirme que la ficha se creó por error.' : '';
    if (!window.confirm(`¿Desea ${accion} la ficha de ${ficha.nombreCompleto}?${motivo}`)) return;
    ejecutar(async () => {
      const ruta = `/alumnos/${ficha.idAlumno}`;
      if (borrar) await api.delete(ruta);
      else await api.patch(`${ruta}/archivo`, { archivado: ficha.activo });
      setFichas((actuales) => actuales.filter(({ idAlumno }) => idAlumno !== ficha.idAlumno));
      setAviso({ severity: 'success', texto: 'Ficha actualizada.' });
    });
  }

  return (
    <Tarjeta sx={{ mb: 2.25 }}>
      <TarjetaEncabezado titulo="Administrar fichas" />
      <Box sx={{ p: 2, display: 'grid', gap: 2 }}>
        <Box component="form" onSubmit={buscar} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <Campo label="Nombre o identidad" value={consulta} onChange={(e) => setConsulta(e.target.value)} disabled={ocupado} />
          <Campo label="Estado de la ficha" select value={estado} onChange={(e) => {
            setEstado(e.target.value);
            setFichas([]);
            setAviso(null);
          }} disabled={ocupado}>
            <MenuItem value="activo">Activas</MenuItem>
            <MenuItem value="archivado">Archivadas</MenuItem>
          </Campo>
          <Button type="submit" disabled={ocupado || consulta.trim().length < 2}>Buscar fichas</Button>
        </Box>
        {fichas.map((ficha) => (
          <Box key={ficha.idAlumno} sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
            <b>{ficha.nombreCompleto} · {ficha.identidad}</b>
            <Button onClick={() => cambiar(ficha, false)} disabled={ocupado}>{ficha.activo ? 'Archivar' : 'Restaurar'}</Button>
            <Button onClick={() => cambiar(ficha, true)} color="error" disabled={ocupado}>Borrar</Button>
          </Box>
        ))}
        {aviso && <Alert severity={aviso.severity}>{aviso.texto}</Alert>}
      </Box>
    </Tarjeta>
  );
}
