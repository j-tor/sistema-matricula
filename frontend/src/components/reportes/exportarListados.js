export const INSTITUTO = 'Centro de Educación Media Gubernamental Técnico «Dr. Jorge Fidel Durón»';

export async function generarExcel(titulo, columnas, filas, detalle = '') {
  const { default: ExcelJS } = await import('exceljs');
  const libro = new ExcelJS.Workbook();
  const hoja = libro.addWorksheet('Listado', { views: [{ state: 'frozen', ySplit: 4 }] });

  hoja.addRow([INSTITUTO]).font = { bold: true };
  hoja.addRow([titulo]).font = { bold: true, size: 14 };
  hoja.addRow([detalle]);
  for (let numero = 1; numero <= 3; numero += 1) {
    hoja.mergeCells(numero, 1, numero, columnas.length);
  }
  const encabezado = hoja.addRow(columnas);
  encabezado.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  encabezado.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0D4F8B' } };
  hoja.addRows(filas);
  const total = columnas.length > 1 ? ['Total de registros', filas.length] : [`Total de registros: ${filas.length}`];
  hoja.addRow(total).font = { bold: true };

  hoja.columns.forEach((columna, indice) => {
    let ancho = String(columnas[indice] ?? '').length;
    for (const fila of filas) {
      ancho = Math.max(ancho, String(fila[indice] ?? '').length);
    }
    columna.width = Math.max(12, Math.min(55, ancho + 3));
    columna.alignment = { vertical: 'top', wrapText: true };
  });

  const archivo = await libro.xlsx.writeBuffer();
  return new Blob([archivo], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

export async function generarPdf(titulo, columnas, filas, detalle = '') {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'letter' });
  const margen = 12;
  const ancho = doc.internal.pageSize.getWidth() - 2 * margen;
  doc.setFontSize(9);
  const lineasInstituto = doc.splitTextToSize(INSTITUTO, ancho);
  doc.setFontSize(10);
  const lineasDetalle = detalle ? doc.splitTextToSize(detalle, ancho) : [];
  const posicionTitulo = 13 + lineasInstituto.length * 4;
  const posicionDetalle = posicionTitulo + 6;
  const posicionTabla = posicionDetalle + lineasDetalle.length * 4 + 3;

  autoTable(doc, {
    head: [columnas],
    body: filas,
    foot: [[{ content: `Total de registros: ${filas.length}`, colSpan: columnas.length }]],
    showFoot: 'lastPage',
    margin: { top: posicionTabla, right: margen, bottom: margen, left: margen },
    styles: { fontSize: 9, overflow: 'linebreak' },
    headStyles: { fillColor: '#0d4f8b' },
    footStyles: { fillColor: '#edf3f8', textColor: '#10233a' },
    willDrawPage: () => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(lineasInstituto, margen, 13);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text(titulo, margen, posicionTitulo);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      if (lineasDetalle.length) doc.text(lineasDetalle, margen, posicionDetalle);
    },
  });
  return doc.output('blob');
}
