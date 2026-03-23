import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { ArrowLeft, CheckCircle2, Minus, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { Page } from "../App";
import { useActor } from "../hooks/useActor";
import { type ChecklistItem, DEFAULT_HOT_ITEMS } from "./ManageChecklistPage";

interface Props {
  navigate: (p: Page) => void;
}

const ORIGINAL_HOT_KEYS = [
  "lentilSoup",
  "soupOfTheDay",
  "halepSauce",
  "basmatiRice",
  "bulgur",
] as const;
type OriginalHotKey = (typeof ORIGINAL_HOT_KEYS)[number];

type TempState = Record<string, number>;

const MIN_TEMP = 60;
const MAX_TEMP = 75;
const DEFAULT_TEMP = 65;
const SAFE_THRESHOLD = 63;

function loadHotItems(): ChecklistItem[] {
  try {
    const raw = localStorage.getItem("konak_hot_items");
    if (raw) return JSON.parse(raw) as ChecklistItem[];
  } catch {
    /* ignore */
  }
  return DEFAULT_HOT_ITEMS;
}

export default function HotHoldingPage({ navigate }: Props) {
  const { actor } = useActor();
  const items = useMemo(() => loadHotItems(), []);

  const [temps, setTemps] = useState<TempState>(
    Object.fromEntries(items.map((i) => [i.key, DEFAULT_TEMP])),
  );
  const [staffName, setStaffName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const now = new Date();
  const dateStr = now.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const adjust = (key: string, delta: number) => {
    setTemps((prev) => ({
      ...prev,
      [key]: Math.min(
        MAX_TEMP,
        Math.max(MIN_TEMP, (prev[key] ?? DEFAULT_TEMP) + delta),
      ),
    }));
  };

  const handleSave = async () => {
    if (!staffName.trim()) {
      toast.error("Please enter your name");
      return;
    }
    if (!actor) {
      toast.error("Not connected. Please wait.");
      return;
    }
    setSaving(true);
    try {
      // Map original 5 keys to backend — use current temp if tracked, else default
      const tempFor = (key: OriginalHotKey) =>
        BigInt(temps[key] ?? DEFAULT_TEMP);

      await actor.submitHotHoldingRecord(
        staffName.trim(),
        tempFor("lentilSoup"),
        tempFor("soupOfTheDay"),
        tempFor("halepSauce"),
        tempFor("basmatiRice"),
        tempFor("bulgur"),
      );
      setSaved(true);
      toast.success("Hot holding record saved!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-navbar border-b border-border px-4 py-4 flex items-center gap-3">
        <button
          type="button"
          data-ocid="hotholding.back.button"
          onClick={() => navigate("home")}
          className="w-10 h-10 rounded-xl hover:bg-border flex items-center justify-center transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-foreground">Hot Holding</h1>
          <p className="text-xs text-muted-foreground">{dateStr}</p>
        </div>
      </header>

      <main className="flex-1 px-4 py-6 max-w-lg mx-auto w-full">
        {saved ? (
          <motion.div
            data-ocid="hotholding.success_state"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-16 gap-4"
          >
            <div className="w-20 h-20 rounded-full bg-success/20 flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10 text-success" />
            </div>
            <h2 className="text-xl font-bold text-foreground">Record Saved!</h2>
            <p className="text-muted-foreground text-sm text-center">
              Hot holding recorded by {staffName}
            </p>
            <Button
              data-ocid="hotholding.primary_button"
              onClick={() => {
                setSaved(false);
                setTemps(
                  Object.fromEntries(items.map((i) => [i.key, DEFAULT_TEMP])),
                );
                setStaffName("");
              }}
              className="mt-4 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl min-h-[52px] px-8"
            >
              New Record
            </Button>
            <button
              type="button"
              data-ocid="hotholding.back.link"
              onClick={() => navigate("home")}
              className="text-sm text-muted-foreground underline"
            >
              Back to Home
            </button>
          </motion.div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-6">
              Record food temperatures (60–75°C). Safe zone: ≥63°C
            </p>

            <div className="flex flex-col gap-4 mb-8">
              {items.map((item, idx) => {
                const temp = temps[item.key] ?? DEFAULT_TEMP;
                const isSafe = temp >= SAFE_THRESHOLD;
                return (
                  <motion.div
                    key={item.key}
                    data-ocid={`hotholding.item.${idx + 1}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.06 }}
                    className="bg-card border border-border rounded-2xl p-5 shadow-xs"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-base font-bold text-foreground">
                        {item.label}
                      </span>
                      <span
                        className={`text-3xl font-bold tabular-nums ${
                          isSafe ? "text-success" : "text-destructive"
                        }`}
                      >
                        {temp}°C
                      </span>
                    </div>

                    <div className="flex items-center gap-3 mb-3">
                      <button
                        type="button"
                        data-ocid={`hotholding.toggle.${idx + 1}`}
                        onClick={() => adjust(item.key, -1)}
                        className="w-11 h-11 rounded-xl border border-border bg-background flex items-center justify-center hover:bg-muted transition-colors flex-shrink-0"
                        aria-label="Decrease temperature"
                      >
                        <Minus className="w-5 h-5" />
                      </button>
                      <div className="flex-1">
                        <Slider
                          value={[temp]}
                          min={MIN_TEMP}
                          max={MAX_TEMP}
                          step={1}
                          onValueChange={([v]) =>
                            setTemps((p) => ({ ...p, [item.key]: v }))
                          }
                          className="w-full"
                        />
                      </div>
                      <button
                        type="button"
                        data-ocid={`hotholding.toggle.${idx + 1}`}
                        onClick={() => adjust(item.key, 1)}
                        className="w-11 h-11 rounded-xl border border-border bg-background flex items-center justify-center hover:bg-muted transition-colors flex-shrink-0"
                        aria-label="Increase temperature"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{MIN_TEMP}°C</span>
                      <span
                        className={`font-semibold text-xs px-2 py-0.5 rounded-full ${
                          isSafe
                            ? "bg-success/15 text-success"
                            : "bg-destructive/15 text-destructive"
                        }`}
                      >
                        {isSafe ? "✓ Safe" : "⚠ Danger Zone"}
                      </span>
                      <span>{MAX_TEMP}°C</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="mb-6">
              <Label
                htmlFor="staff-name"
                className="text-sm font-semibold text-foreground mb-2 block"
              >
                Recorded by
              </Label>
              <Input
                id="staff-name"
                data-ocid="hotholding.input"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                placeholder="Enter your name"
                className="h-14 text-base rounded-xl border-border bg-card px-4"
              />
            </div>

            <Button
              data-ocid="hotholding.submit_button"
              onClick={handleSave}
              disabled={saving}
              className="w-full h-14 text-base font-bold bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl shadow-card"
            >
              {saving ? "Saving..." : "Save Record"}
            </Button>
          </>
        )}
      </main>
    </div>
  );
}
