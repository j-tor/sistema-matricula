import { createPortal } from 'react-dom';
import EncabezadoImpresion from './EncabezadoImpresion';
import './impresion-listados.css';

export default function ListadoImpresion({ titulo, anio, curso, seccion, detalle, columnas, filas, clave, total, ejemplo }) {
  return createPortal(
    <article className="listado-impresion" aria-label={titulo}>
      <EncabezadoImpresion titulo={titulo} anio={anio} curso={curso} seccion={seccion} detalle={detalle} />
      {ejemplo && <p>Datos de ejemplo</p>}
      <table>
        <thead>
          <tr>{columnas.map(({ id, titulo: etiqueta }) => <th key={id} scope="col">{etiqueta}</th>)}</tr>
        </thead>
        <tbody>
          {filas.map((fila, indice) => (
            <tr key={clave(fila)}>
              {columnas.map(({ id, celda, valor }) => <td key={id}>{(celda ?? valor)(fila, indice)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="total-impresion">{total}: {filas.length}</p>
    </article>,
    document.body,
  );
}
