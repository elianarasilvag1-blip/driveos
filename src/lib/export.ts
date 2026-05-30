// Client-side export helpers — PDF (jsPDF) and Excel (SheetJS) carregados sob demanda
export type ExportColumn = { header: string; key: string };

export async function exportToExcel(
  filename: string,
  rows: Record<string, unknown>[],
  columns?: ExportColumn[],
) {
  const XLSX = await import("xlsx");
  const data = columns
    ? rows.map((r) => Object.fromEntries(columns.map((c) => [c.header, r[c.key]])))
    : rows;
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Relatório");
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

export async function exportToPDF(opts: {
  filename: string;
  title: string;
  subtitle?: string;
  company?: string;
  period?: string;
  columns: ExportColumn[];
  rows: Record<string, unknown>[];
  summary?: { label: string; value: string }[];
}) {
  const [{ default: jsPDF }, autoTableModule] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const autoTable = autoTableModule.default;

  const { filename, title, subtitle, company, period, columns, rows, summary } = opts;
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();

  doc.setFillColor(20, 22, 30);
  doc.rect(0, 0, pageW, 70, "F");
  doc.setTextColor(220, 255, 130);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text(title, 36, 38);
  doc.setTextColor(200, 200, 200);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  if (subtitle) doc.text(subtitle, 36, 56);
  if (company || period) {
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    const right = [company, period].filter(Boolean).join("  •  ");
    doc.text(right, pageW - 36, 38, { align: "right" });
    doc.setTextColor(180, 180, 180);
    doc.text(new Date().toLocaleString("pt-BR"), pageW - 36, 54, { align: "right" });
  }

  let cursorY = 96;

  if (summary && summary.length) {
    const cardW = (pageW - 72 - (summary.length - 1) * 12) / summary.length;
    summary.forEach((s, i) => {
      const x = 36 + i * (cardW + 12);
      doc.setFillColor(244, 246, 250);
      doc.roundedRect(x, cursorY, cardW, 56, 6, 6, "F");
      doc.setTextColor(110, 116, 130);
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.text(s.label.toUpperCase(), x + 12, cursorY + 18);
      doc.setTextColor(20, 22, 30);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text(s.value, x + 12, cursorY + 40);
    });
    cursorY += 76;
  }

  autoTable(doc, {
    startY: cursorY,
    head: [columns.map((c) => c.header)],
    body: rows.map((r) => columns.map((c) => String(r[c.key] ?? ""))),
    styles: { fontSize: 9, cellPadding: 6, textColor: [30, 32, 40] },
    headStyles: { fillColor: [30, 32, 40], textColor: [220, 255, 130], fontStyle: "bold" },
    alternateRowStyles: { fillColor: [248, 249, 252] },
    margin: { left: 36, right: 36 },
  });

  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setTextColor(150, 150, 150);
    doc.setFontSize(8);
    doc.text(`DriveOS  •  Página ${i} de ${total}`, pageW - 36, doc.internal.pageSize.getHeight() - 14, {
      align: "right",
    });
  }

  doc.save(`${filename}.pdf`);
}
