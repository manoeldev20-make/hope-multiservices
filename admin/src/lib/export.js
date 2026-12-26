/**
 * Exports Excel et CSV. columns : [{ label, value: (ligne) => texte ou nombre }].
 * Le CSV utilise le point-virgule et le BOM UTF-8 pour s'ouvrir correctement dans Excel en français.
 */
/** Un texte saisi par un visiteur ne doit jamais être exécuté comme une formule par le tableur. */
const safe = (v) => (/^[=@\t\r]|^[+-](?![\d\s]+$)/.test(v) ? `'${v}` : v);

export function toCsv(columns, rows) {
  const cell = (v) => {
    if (typeof v === "number") return String(v);
    const text = safe(String(v ?? ""));
    return /[";\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  return "\uFEFF" + [columns.map((c) => c.label), ...rows.map((r) => columns.map((c) => c.value(r)))].map((l) => l.map(cell).join(";")).join("\r\n");
}

export async function download(format, name, columns, rows) {
  if (format === "xlsx") {
    const { default: writeExcelFile } = await import("write-excel-file/browser");
    const data = [
      columns.map((c) => ({ value: c.label, fontWeight: "bold" })),
      ...rows.map((r) => columns.map((c) => {
        const v = c.value(r);
        return typeof v === "number" ? { value: v, type: Number, format: "#,##0" } : { value: String(v ?? ""), type: String };
      })),
    ];
    await writeExcelFile(data, { columns: columns.map((c) => ({ width: Math.max(14, c.label.length + 4) })) }).toFile(`${name}.xlsx`);
    return;
  }
  const url = URL.createObjectURL(new Blob([toCsv(columns, rows)], { type: "text/csv;charset=utf-8" }));
  Object.assign(document.createElement("a"), { href: url, download: `${name}.csv` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
