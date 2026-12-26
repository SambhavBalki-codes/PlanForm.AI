import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const INDIGO = [79, 70, 229], DARK = [30, 41, 59], GREY = [100, 116, 139], LIGHT = [241, 245, 249];
const M = 16, W = 210 - M * 2, BOTTOM = 280;

// The built-in PDF fonts cannot draw symbols such as the rupee sign
const clean = (t) => String(t ?? "")
  .replace(/\u20B9\s?/g, "INR ").replace(/[\u2010-\u2015\u2212]/g, "-").replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"')
  .replace(/\u2248/g, "~").replace(/\u2264/g, "<=").replace(/\u2265/g, ">=").replace(/\u2192/g, "->").replace(/\u2026/g, "...")
  .replace(/[\u2000-\u200A\u202F]/g, " ").replace(/[^\x20-\x7E\xA0-\xFF]/g, "");

const label = (s) => clean(s).replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
const money = (n) => "INR " + Math.round(n || 0).toLocaleString("en-IN");

async function toJpeg(url) {
  const bitmap = await createImageBitmap(await (await fetch(url, { cache: "reload" })).blob());
  const c = document.createElement("canvas");
  c.width = bitmap.width; c.height = bitmap.height;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(bitmap, 0, 0);
  return { data: c.toDataURL("image/jpeg", 0.9), w: c.width, h: c.height };
}

export async function downloadReport({ result, image, analysis, name, author, chain }) {
  const doc = new jsPDF();
  const { parsedLayout = {}, recommendations = [], aiExplanation = "" } = result;
  let y = 0;

  const font = (size, color = DARK, style = "normal") => {
    doc.setFont("helvetica", style); doc.setFontSize(size); doc.setTextColor(...color);
  };
  const room = (h) => { if (y + h > BOTTOM) { doc.addPage(); y = 20; } };
  const heading = (text, keep = 30) => {
    room(keep);
    doc.setFillColor(...INDIGO); doc.rect(M, y - 4.5, 1.5, 6, "F");
    font(14, DARK, "bold"); doc.text(text, M + 5, y); y += 8;
  };
  const picture = (img, maxH) => {
    const scale = Math.min(W / img.w, maxH / img.h);
    const w = img.w * scale, h = img.h * scale;
    room(h + 6);
    doc.addImage(img.data, "JPEG", M + (W - w) / 2, y, w, h);
    doc.setDrawColor(203, 213, 225); doc.rect(M + (W - w) / 2, y, w, h);
    y += h + 12;
  };
  const table = (head, body) => {
    autoTable(doc, {
      startY: y, head: [head], body, margin: { left: M, right: M, bottom: 20 }, theme: "grid",
      styles: { fontSize: 9, cellPadding: 3, textColor: DARK, lineColor: [226, 232, 240] },
      headStyles: { fillColor: INDIGO, textColor: 255 }, alternateRowStyles: { fillColor: LIGHT },
    });
    y = doc.lastAutoTable.finalY + 10;
  };
  const write = (text, { size = 10, color = DARK, style = "normal", indent = 0, bullet = false, gap = 2 } = {}) => {
    font(size, color, style);
    const lines = doc.splitTextToSize(clean(text), W - indent);
    lines.forEach((line, i) => {
      room(size * 0.5);
      font(size, color, style);
      if (bullet && i === 0) { doc.setFillColor(...INDIGO); doc.circle(M + indent - 3, y - 1.2, 0.8, "F"); }
      doc.text(line, M + indent, y); y += size * 0.5;
    });
    y += gap;
  };

  // Page 1: overview
  doc.setFillColor(...INDIGO); doc.rect(0, 0, 210, 38, "F");
  font(22, [255, 255, 255], "bold"); doc.text("PlanForm.AI", M, 17);
  font(11, [224, 231, 255]); doc.text("Floor Plan Analysis Report", M, 25);
  const date = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  doc.text(date, 210 - M, 17, { align: "right" });
  if (author) doc.text(clean(author), 210 - M, 25, { align: "right" });

  y = 50;
  write(name || "Floor plan", { size: 16, style: "bold", gap: 4 });
  const stats = [
    ["Walls", parsedLayout.wallSegments?.length || 0], ["Doors", parsedLayout.doorsData?.length || 0],
    ["Windows", parsedLayout.windowsData?.length || 0], ["Openings", parsedLayout.openingsData?.length || 0],
    ["Est. area", `${analysis.totalArea} sq ft`], ["Est. cost", money(analysis.totalCost)],
  ];
  stats.forEach(([title, value], i) => {
    const x = M + (i % 3) * (W / 3), top = y + Math.floor(i / 3) * 22;
    doc.setFillColor(...LIGHT); doc.roundedRect(x, top, W / 3 - 4, 18, 2, 2, "F");
    font(8, GREY); doc.text(title.toUpperCase(), x + 4, top + 6);
    font(13, INDIGO, "bold"); doc.text(String(value), x + 4, top + 13.5);
  });
  y += 54;

  if (image) {
    try {
      const plan = await toJpeg(image);
      heading("Uploaded floor plan");
      picture(plan, BOTTOM - y - 6);
    } catch { write("The floor plan image could not be added.", { color: GREY }); }
  }

  // 3D view and materials
  doc.addPage(); y = 20;
  const unique = [...new Map(recommendations.map((r) => [r.element, r])).values()];
  heading("Recommended materials", 50);
  table(["Element", "Material", "Cost / m2", "Strength", "Durability"], unique.map((r) => {
    const m = r.rankedOptions?.[0] || {};
    return [label(r.element), clean(m.name || "-"), money(m.cost), `${m.strength ?? "-"}/10`, `${m.durability ?? "-"}/10`];
  }));

  heading("Options compared", 60);
  unique.forEach((r) => {
    room(50);
    write(label(r.element), { size: 11, style: "bold" });
    if (r.tradeoffInsight) write(r.tradeoffInsight, { size: 9, color: GREY });
    table(["Rank", "Material", "Score", "Cost / m2"], (r.rankedOptions || []).slice(0, 3)
      .map((m, i) => [i + 1, clean(m.name), m.score, money(m.cost)]));
  });

  // AI report
  y += 4; heading("AI insights", 60);
  aiExplanation.split("\n").forEach((raw) => {
    const line = raw.replace(/\*\*|`/g, "").replace(/^>\s*/, "").trim();
    if (!line || /^[|\s:-]+$/.test(line)) return;
    if (line.startsWith("#")) { y += 2; room(20); write(line.replace(/^#+\s*/, ""), { size: 12, color: INDIGO, style: "bold" }); }
    else if (/^[-*\u2022]\s/.test(line)) write(line.slice(2), { indent: 6, bullet: true });
    else if (line.startsWith("|")) write(line.split("|").filter((c) => c.trim()).map((c) => c.trim()).join("  |  "), { size: 9 });
    else write(line);
  });

  if (chain?.transactionHash) {
    y += 6; heading("Blockchain record (Stellar testnet)");
    write("Transaction: " + chain.transactionHash, { size: 9 });
    room(6); font(9, INDIGO); doc.textWithLink("View on Stellar Expert", M, y, { url: chain.explorerUrl }); y += 8;
  }
  y += 4; room(14);
  write("Disclaimer: all figures are estimates based on an assumed drawing scale. A qualified engineer must check them before any construction decision.", { size: 8, color: GREY });

  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p); font(8, GREY);
    doc.text("PlanForm.AI", M, 290);
    doc.text(`Page ${p} of ${pages}`, 210 - M, 290, { align: "right" });
  }
  doc.save(`${clean(name || "floor-plan").replace(/[^\w-]+/g, "-")}-report.pdf`);
}