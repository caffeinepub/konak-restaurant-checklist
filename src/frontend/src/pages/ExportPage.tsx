import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, FileDown, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Page } from "../App";
import type { Form, Record_ } from "../backend.d";
import { useActor } from "../hooks/useActor";

interface Props {
  navigate: (p: Page) => void;
}

function formatDate(ts: bigint): string {
  return new Date(Number(ts / 1_000_000n)).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function boolIcon(v: boolean): string {
  return v ? "✓" : "✗";
}

function exportAsPDF(
  opening: Form[],
  closing: Form[],
  hotHolding: Record_[],
  startDate: string,
  endDate: string,
) {
  const generatedAt = new Date().toLocaleString("en-GB");

  const buildChecklistRows = (records: Form[]) =>
    records.map((r, i) => [
      String(i + 1),
      formatDate(r.timestamp),
      r.staffName,
      boolIcon(r.fridge1),
      boolIcon(r.fryer1),
      boolIcon(r.attire),
      boolIcon(r.foodPrep),
      boolIcon(r.pestControl),
      boolIcon(r.handWash),
      boolIcon(r.hotWater),
      boolIcon(r.probeThermometer),
      `${r.coldRoom.temperature}°C`,
      `${r.freezer.temperature}°C`,
      `${r.sauceFridge.temperature}°C`,
      `${r.pizzaFridge.temperature}°C`,
      `${r.backOfGrillFridge.temperature}°C`,
      `${r.meatFridge.temperature}°C`,
      `${r.mezeFridge.temperature}°C`,
    ]);

  const buildHotHoldingRows = (records: Record_[]) =>
    records.map((r, i) => [
      String(i + 1),
      formatDate(r.timestamp),
      r.staffName,
      `${r.lentilSoup}°C`,
      `${r.soupOfTheDay}°C`,
      `${r.halepSauce}°C`,
      `${r.basmatiRice}°C`,
      `${r.bulgur}°C`,
    ]);

  const checklistHead = [
    "#",
    "Date & Time",
    "Completed By",
    "Fridges/Freezers",
    "Fryers/Ovens",
    "Staff Attire",
    "Food Prep",
    "Pest Control",
    "Handwashing",
    "Hot Water",
    "Probe Therm",
    "Coldroom",
    "Freezer 2",
    "Sauce Fridge",
    "Pizza Fridge",
    "Grill Fridge",
    "Meat Fridge",
    "Meze Fridge",
  ];

  const hotHoldingHead = [
    "#",
    "Date & Time",
    "Recorded By",
    "Lentil Soup",
    "Soup of Day",
    "Halep Sauce",
    "Basmati Rice",
    "Bulgur",
  ];

  const css = `
    @page { size: A4 landscape; margin: 15mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: Arial, sans-serif; }
    body { color: #1a1a1a; background: #fff; }
    .page-header { text-align: center; margin-bottom: 20px; border-bottom: 3px solid #2c5f2e; padding-bottom: 14px; }
    .page-header h1 { font-size: 24px; font-weight: 900; color: #2c5f2e; letter-spacing: 2px; }
    .page-header p { font-size: 13px; color: #555; margin-top: 4px; }
    .meta { font-size: 11px; color: #666; margin-bottom: 24px; text-align: center; }
    .section { margin-bottom: 32px; page-break-inside: avoid; }
    .section-header { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
    .section-header h2 { font-size: 15px; font-weight: 800; color: #2c5f2e; text-transform: uppercase; letter-spacing: 0.5px; }
    .section-header .count { font-size: 12px; color: #888; font-weight: normal; }
    .divider { border: none; border-top: 2px solid #2c5f2e; margin-bottom: 10px; }
    table { width: 100%; border-collapse: collapse; font-size: 10px; }
    th { background: #2c5f2e; color: #fff; font-weight: 700; padding: 7px 6px; text-align: left; white-space: nowrap; }
    td { padding: 6px 6px; border-bottom: 1px solid #e5e5e5; white-space: nowrap; }
    tr:nth-child(even) td { background: #f5faf5; }
    tr:nth-child(odd) td { background: #fff; }
    .no-records { color: #999; font-style: italic; font-size: 12px; padding: 10px 0; }
    .footer { text-align: center; font-size: 10px; color: #aaa; margin-top: 30px; border-top: 1px solid #eee; padding-top: 10px; }
  `;

  const renderTable = (
    head: string[],
    rows: string[][],
    noRecordsMsg = "No records in this period",
  ) => {
    if (rows.length === 0) {
      return `<p class="no-records">${noRecordsMsg}</p>`;
    }
    const headerHtml = head.map((h) => `<th>${h}</th>`).join("");
    const bodyHtml = rows
      .map(
        (row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`,
      )
      .join("");
    return `<table><thead><tr>${headerHtml}</tr></thead><tbody>${bodyHtml}</tbody></table>`;
  };

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Konak Restaurant - Food Safety Records</title>
  <style>${css}</style>
</head>
<body>
  <div class="page-header">
    <h1>KONAK RESTAURANT</h1>
    <p>Food Safety Records</p>
  </div>
  <p class="meta">Period: <strong>${startDate}</strong> to <strong>${endDate}</strong> &nbsp;|&nbsp; Generated: <strong>${generatedAt}</strong></p>

  <div class="section">
    <div class="section-header">
      <h2>Opening Checks</h2>
      <span class="count">${opening.length} record${opening.length !== 1 ? "s" : ""}</span>
    </div>
    <hr class="divider" />
    ${renderTable(checklistHead, buildChecklistRows(opening))}
  </div>

  <div class="section">
    <div class="section-header">
      <h2>Closing Checks</h2>
      <span class="count">${closing.length} record${closing.length !== 1 ? "s" : ""}</span>
    </div>
    <hr class="divider" />
    ${renderTable(checklistHead, buildChecklistRows(closing))}
  </div>

  <div class="section">
    <div class="section-header">
      <h2>Hot Holding Records</h2>
      <span class="count">${hotHolding.length} record${hotHolding.length !== 1 ? "s" : ""}</span>
    </div>
    <hr class="divider" />
    ${renderTable(hotHoldingHead, buildHotHoldingRows(hotHolding))}
  </div>

  <div class="footer">Konak Restaurant &mdash; Food Safety Management System &mdash; konak-records-${startDate}-${endDate}.pdf</div>
  <script>window.onload = function() { window.print(); };<\/script>
</body>
</html>`;

  const win = window.open("", "_blank");
  if (!win) {
    toast.error("Pop-up blocked. Please allow pop-ups and try again.");
    return;
  }
  win.document.write(html);
  win.document.close();
}

export default function ExportPage({ navigate }: Props) {
  const { actor } = useActor();
  const today = new Date().toISOString().split("T")[0];
  const weekAgo = new Date(Date.now() - 7 * 86400000)
    .toISOString()
    .split("T")[0];
  const [startDate, setStartDate] = useState(weekAgo);
  const [endDate, setEndDate] = useState(today);
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    if (!startDate || !endDate) {
      toast.error("Please select both start and end dates");
      return;
    }
    if (!actor) {
      toast.error("Not connected. Please wait.");
      return;
    }
    setLoading(true);
    try {
      const startMs = new Date(startDate).getTime();
      const endMs = new Date(`${endDate}T23:59:59`).getTime();
      const startNs = BigInt(startMs) * 1_000_000n;
      const endNs = BigInt(endMs) * 1_000_000n;

      const report = await actor.getReport(startNs, endNs);
      exportAsPDF(
        report.openingChecklists,
        report.closingChecklists,
        report.hotHoldingRecords,
        startDate,
        endDate,
      );
      toast.success("PDF ready — use Save as PDF in the print dialog");
    } catch (err) {
      console.error(err);
      toast.error("Export failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-navbar border-b border-border px-4 py-4 flex items-center gap-3">
        <button
          type="button"
          data-ocid="export.back.button"
          onClick={() => navigate("home")}
          className="w-10 h-10 rounded-xl hover:bg-border flex items-center justify-center transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-foreground">Export Records</h1>
          <p className="text-xs text-muted-foreground">Download as PDF</p>
        </div>
      </header>

      <main className="flex-1 px-4 py-8 max-w-lg mx-auto w-full">
        <div className="bg-card border border-border rounded-2xl p-6 shadow-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <FileDown className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="font-bold text-foreground">Export as PDF</h2>
              <p className="text-xs text-muted-foreground">
                Opening, Closing & Hot Holding records
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div>
              <Label
                htmlFor="start-date"
                className="text-sm font-semibold text-foreground mb-2 block"
              >
                Start Date
              </Label>
              <Input
                id="start-date"
                data-ocid="export.input"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-14 text-base rounded-xl border-border bg-background"
              />
            </div>

            <div>
              <Label
                htmlFor="end-date"
                className="text-sm font-semibold text-foreground mb-2 block"
              >
                End Date
              </Label>
              <Input
                id="end-date"
                data-ocid="export.input"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="h-14 text-base rounded-xl border-border bg-background"
              />
            </div>

            <Button
              data-ocid="export.submit_button"
              onClick={handleExport}
              disabled={loading}
              className="w-full h-14 text-base font-bold bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl shadow-card mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Preparing PDF...
                </>
              ) : (
                <>
                  <FileDown className="w-5 h-5 mr-2" />
                  Export PDF
                </>
              )}
            </Button>
          </div>
        </div>

        <p className="text-xs text-muted-foreground text-center mt-6">
          Opens a print dialog — choose <strong>Save as PDF</strong> to
          download. Includes all Opening Checks, Closing Checks, and Hot Holding
          records within the selected date range.
        </p>
      </main>
    </div>
  );
}
