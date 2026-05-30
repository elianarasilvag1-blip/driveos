import jsPDF from "jspdf";

export type ContractPdfMeta = {
  companyName: string;
  companyCnpj?: string | null;
  companyAddress?: string | null;
  contractNumber: number;
  studentName: string;
};

/** Converte markdown simples em linhas para o PDF (sem dependência extra). */
function markdownToLines(md: string): string[] {
  const lines: string[] = [];
  for (const raw of md.split("\n")) {
    let line = raw.trimEnd();
    if (!line.trim()) {
      lines.push("");
      continue;
    }
    if (line.startsWith("### ")) line = line.slice(4).toUpperCase();
    else if (line.startsWith("## ")) line = line.slice(3);
    else if (line.startsWith("# ")) line = line.slice(2);
    line = line.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(.+?)\*/g, "$1");
    line = line.replace(/^[-*]\s+/, "• ");
    lines.push(line);
  }
  return lines;
}

export function buildContractPdfBlob(meta: ContractPdfMeta, markdownBody: string): Blob {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 48;
  const maxW = pageW - margin * 2;
  let y = margin;

  const addPageIfNeeded = (needed: number) => {
    const pageH = doc.internal.pageSize.getHeight();
    if (y + needed > pageH - margin) {
      doc.addPage();
      y = margin;
    }
  };

  doc.setFillColor(20, 22, 30);
  doc.rect(0, 0, pageW, 72, "F");
  doc.setTextColor(200, 255, 120);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(meta.companyName, margin, 32);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(200, 200, 200);
  const sub = [meta.companyCnpj ? `CNPJ ${meta.companyCnpj}` : null, meta.companyAddress].filter(Boolean).join(" · ");
  if (sub) doc.text(sub, margin, 48);
  doc.text(`Contrato nº ${String(meta.contractNumber).padStart(4, "0")} · ${meta.studentName}`, margin, 60);

  y = 96;
  doc.setTextColor(30, 32, 40);
  doc.setFontSize(10);

  for (const line of markdownToLines(markdownBody)) {
    if (!line) {
      y += 8;
      continue;
    }
    const isHeading = line === line.toUpperCase() && line.length < 80 && !line.startsWith("•");
    if (isHeading && line.length < 60) {
      addPageIfNeeded(20);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text(line, margin, y);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      y += 18;
      continue;
    }
    const wrapped = doc.splitTextToSize(line, maxW) as string[];
    addPageIfNeeded(wrapped.length * 14 + 4);
    doc.text(wrapped, margin, y);
    y += wrapped.length * 14 + 4;
  }

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(140, 140, 140);
    doc.text(
      `DriveOS · Página ${i} de ${totalPages}`,
      pageW / 2,
      doc.internal.pageSize.getHeight() - 24,
      { align: "center" },
    );
  }

  return doc.output("blob");
}

export function downloadContractPdf(meta: ContractPdfMeta, markdownBody: string, filename: string) {
  const blob = buildContractPdfBlob(meta, markdownBody);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}
