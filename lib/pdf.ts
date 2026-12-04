import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import { Visita } from "./types";
import { formatearFechaHora } from "./format";

const MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

export function descargarReporteMensualPDF(params: {
  visitas: Visita[];
  mes: number;
  anio: number;
  nombreEstablecimiento: string;
}) {
  const { visitas, mes, anio, nombreEstablecimiento } = params;
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });

  const titulo = nombreEstablecimiento || "Registro de visitas";
  const nombreMes = MESES[mes - 1] ?? String(mes);
  const conSalida = visitas.filter((v) => v.fecha_hora_salida).length;
  const sinSalida = visitas.length - conSalida;

  doc.setFontSize(15);
  doc.setTextColor(22, 50, 79);
  doc.text(titulo, 14, 15);

  doc.setFontSize(11);
  doc.setTextColor(60, 60, 60);
  doc.text(`Historial de visitas — ${nombreMes} ${anio}`, 14, 22);

  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text(
    `Total: ${visitas.length}   |   Con salida: ${conSalida}   |   Sin salida registrada: ${sinSalida}   |   Emitido: ${formatearFechaHora(new Date().toISOString())}`,
    14,
    28
  );

  // Orden cronológico ascendente para el reporte impreso
  const ordenadas = [...visitas].sort(
    (a, b) =>
      new Date(a.fecha_hora_ingreso).getTime() -
      new Date(b.fecha_hora_ingreso).getTime()
  );

  autoTable(doc, {
    startY: 33,
    head: [
      [
        "Nº",
        "Ingreso",
        "Salida",
        "Visitante",
        "Dependencia",
        "Observaciones",
        "Reg. ingreso",
        "Reg. salida",
      ],
    ],
    body: ordenadas.map((v) => [
      v.numero_registro,
      formatearFechaHora(v.fecha_hora_ingreso),
      v.fecha_hora_salida
        ? formatearFechaHora(v.fecha_hora_salida)
        : "Sin registrar",
      v.nombre_apellido,
      v.dependencia_nombre,
      v.observaciones || "-",
      v.registrado_por_nombre,
      v.salida_registrada_por || "-",
    ]),
    styles: {
      fontSize: 8,
      cellPadding: 2.2,
      valign: "middle",
    },
    headStyles: {
      fillColor: [22, 50, 79],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [245, 248, 252],
    },
    columnStyles: {
      0: { cellWidth: 22 },
      1: { cellWidth: 32 },
      2: { cellWidth: 32 },
      5: { cellWidth: 45 },
    },
    margin: { left: 14, right: 14, bottom: 15 },
  });

  const totalPaginas = doc.getNumberOfPages();
  for (let i = 1; i <= totalPaginas; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(130, 130, 130);
    doc.text(
      `Página ${i} de ${totalPaginas}`,
      doc.internal.pageSize.getWidth() - 14,
      doc.internal.pageSize.getHeight() - 8,
      { align: "right" }
    );
  }

  const mesStr = String(mes).padStart(2, "0");
  doc.save(`visitas-${anio}-${mesStr}.pdf`);
}
