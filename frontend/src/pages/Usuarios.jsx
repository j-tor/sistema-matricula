import { useEffect, useState } from 'react';
import { Navigate, useOutletContext } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import PageIntro from '../components/layout/PageIntro';
import Campo from '../components/ui/Campo';
import Tarjeta from '../components/ui/Tarjeta';
import api from '../services/api';

const ROLES = { SUPERADMIN: 'Administrador', MATRICULADOR: 'Matriculador' };
const vacio = { contrasenaAdmin: '', contrasenaNueva: '', repetir: '' };
const formatoAcceso = new Intl.DateTimeFormat('es-HN', { dateStyle: 'medium', timeStyle: 'short' });

export default function Usuarios() {
  const { usuario: actual } = useOutletContext();
  const esAdmin = actual.rol === 'SUPERADMIN';
  const [usuarios, setUsuarios] = useState([]);
  const [errorLista, setErrorLista] = useState('');
  const [elegido, setElegido] = useState(null);
  const [form, setForm] = useState(vacio);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!esAdmin) return;
    const controller = new AbortController();
    api.get('/usuarios', { signal: controller.signal })
      .then(({ data }) => setUsuarios(data))
      .catch(() => {
        if (!controller.signal.aborted) setErrorLista('No se pudo cargar la lista de usuarios.');
      });
    return () => controller.abort();
  }, [esAdmin]);

  // El backend también lo impide; esto solo evita mostrar una pantalla que no funcionaría
  if (!esAdmin) return <Navigate to="/" replace />;

  const abrir = (usuario) => {
    setElegido(usuario);
    setForm(vacio);
    setError('');
    setAviso('');
  };
  const cerrar = () => !guardando && setElegido(null);
  const cambiar = (campo) => (evento) => setForm((previo) => ({ ...previo, [campo]: evento.target.value }));

  async function guardar(evento) {
    evento.preventDefault();
    if (!form.contrasenaAdmin) return setError('Escriba su contraseña de administrador.');
    if (form.contrasenaNueva.length < 8) return setError('La contraseña nueva debe tener al menos 8 caracteres.');
    if (form.contrasenaNueva !== form.repetir) return setError('Las contraseñas nuevas no coinciden.');

    setError('');
    setGuardando(true);
    try {
      const { data } = await api.patch(`/usuarios/${elegido.idUsuario}/contrasena`, {
        contrasenaAdmin: form.contrasenaAdmin,
        contrasenaNueva: form.contrasenaNueva,
      });
      setAviso(data.mensaje);
      setElegido(null);
    } catch (causa) {
      setError(causa.response?.data?.message ?? 'No se pudo cambiar la contraseña.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <>
      <PageIntro titulo="Usuarios y contraseñas" descripcion="Solo el administrador puede cambiar las contraseñas." />
      {aviso && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setAviso('')}>{aviso}</Alert>}
      {errorLista && <Alert severity="error" sx={{ mb: 2 }}>{errorLista}</Alert>}

      <Tarjeta>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                {['Nombre completo', 'Usuario', 'Rol', 'Estado', 'Último acceso', 'Acciones'].map((titulo) => (
                  <TableCell key={titulo}>{titulo}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {usuarios.map((usuario) => (
                <TableRow key={usuario.idUsuario}>
                  <TableCell>{usuario.nombreCompleto}</TableCell>
                  <TableCell>{usuario.username}</TableCell>
                  <TableCell>{ROLES[usuario.rol] ?? usuario.rol}</TableCell>
                  <TableCell>{usuario.activo ? 'Activo' : 'Inactivo'}</TableCell>
                  <TableCell>{usuario.ultimoAcceso ? formatoAcceso.format(new Date(usuario.ultimoAcceso)) : 'Nunca'}</TableCell>
                  <TableCell>
                    <Button size="small" variant="outlined" onClick={() => abrir(usuario)}>
                      Cambiar contraseña
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Tarjeta>

      <Dialog open={Boolean(elegido)} onClose={cerrar} slotProps={{ paper: { sx: { width: 440, p: 3.75 } } }}>
        <Box component="form" noValidate onSubmit={guardar} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography component="h2" sx={{ fontSize: 19, fontWeight: 600 }}>
            Cambiar contraseña de {elegido?.username}
          </Typography>
          {error && <Alert severity="error">{error}</Alert>}
          <Campo label="Su contraseña de administrador" required type="password" autoComplete="current-password" value={form.contrasenaAdmin} onChange={cambiar('contrasenaAdmin')} />
          <Campo label="Contraseña nueva" required type="password" autoComplete="new-password" ayuda="Mínimo 8 caracteres." value={form.contrasenaNueva} onChange={cambiar('contrasenaNueva')} />
          <Campo label="Repetir contraseña nueva" required type="password" autoComplete="new-password" value={form.repetir} onChange={cambiar('repetir')} />
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.25 }}>
            <Button variant="outlined" onClick={cerrar} disabled={guardando}>Cancelar</Button>
            <Button type="submit" variant="contained" disabled={guardando}>Guardar contraseña</Button>
          </Box>
        </Box>
      </Dialog>
    </>
  );
}
