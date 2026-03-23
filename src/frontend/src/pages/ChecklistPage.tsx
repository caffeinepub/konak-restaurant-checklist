import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { ArrowLeft, CheckCircle2, Thermometer } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { Page } from "../App";
import { useActor } from "../hooks/useActor";
import { type ChecklistItem, DEFAULT_BOOL_ITEMS } from "./ManageChecklistPage";

interface Props {
  type: "opening" | "closing";
  navigate: (p: Page) => void;
}

const FRIDGE_ITEMS = [
  {
    key: "coldRoom",
    label: "Coldroom fridge",
    min: -25,
    max: 10,
    defaultTemp: 2,
  },
  { key: "freezer", label: "Freezer 2", min: -25, max: 10, defaultTemp: -18 },
  {
    key: "sauceFridge",
    label: "Sauce fridge",
    min: -25,
    max: 10,
    defaultTemp: 2,
  },
  {
    key: "pizzaFridge",
    label: "Pizza fridge",
    min: -25,
    max: 10,
    defaultTemp: 2,
  },
  {
    key: "backOfGrillFridge",
    label: "Back of grill fridge",
    min: -25,
    max: 10,
    defaultTemp: 2,
  },
  {
    key: "meatFridge",
    label: "Meat fridge",
    min: -25,
    max: 10,
    defaultTemp: 2,
  },
  {
    key: "mezeFridge",
    label: "Meze fridge",
    min: -25,
    max: 10,
    defaultTemp: 2,
  },
] as const;

const ORIGINAL_BOOL_KEYS = [
  "fridge1",
  "fryer1",
  "attire",
  "foodPrep",
  "pestControl",
  "handWash",
  "hotWater",
  "probeThermometer",
] as const;
type OriginalBoolKey = (typeof ORIGINAL_BOOL_KEYS)[number];
type FridgeKey = (typeof FRIDGE_ITEMS)[number]["key"];
type FridgeChecked = Record<FridgeKey, boolean>;
type FridgeTemps = Record<FridgeKey, number>;

function loadBoolItems(): ChecklistItem[] {
  try {
    const raw = localStorage.getItem("konak_bool_items");
    if (raw) return JSON.parse(raw) as ChecklistItem[];
  } catch {
    /* ignore */
  }
  return DEFAULT_BOOL_ITEMS;
}

export default function ChecklistPage({ type, navigate }: Props) {
  const { actor } = useActor();
  const boolItems = useMemo(() => loadBoolItems(), []);

  const [checked, setChecked] = useState<Record<string, boolean>>(
    Object.fromEntries(boolItems.map((i) => [i.key, false])),
  );
  const [fridgeChecked, setFridgeChecked] = useState<FridgeChecked>(
    Object.fromEntries(
      FRIDGE_ITEMS.map((i) => [i.key, false]),
    ) as FridgeChecked,
  );
  const [fridgeTemps, setFridgeTemps] = useState<FridgeTemps>(
    Object.fromEntries(
      FRIDGE_ITEMS.map((i) => [i.key, i.defaultTemp]),
    ) as FridgeTemps,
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

  const title = type === "opening" ? "Opening Checks" : "Closing Checks";
  const totalItems = boolItems.length + FRIDGE_ITEMS.length;
  const checkedCount =
    boolItems.filter((i) => checked[i.key]).length +
    FRIDGE_ITEMS.filter((i) => fridgeChecked[i.key]).length;

  const toggleAllBool = () => {
    const allChecked =
      boolItems.every((i) => checked[i.key]) &&
      FRIDGE_ITEMS.every((i) => fridgeChecked[i.key]);
    setChecked(Object.fromEntries(boolItems.map((i) => [i.key, !allChecked])));
    setFridgeChecked(
      Object.fromEntries(
        FRIDGE_ITEMS.map((i) => [i.key, !allChecked]),
      ) as FridgeChecked,
    );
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
      // Always use the 8 original backend keys — use checked state if key exists, else false
      const boolFor = (key: OriginalBoolKey) => !!checked[key];

      const args: [
        string,
        boolean,
        boolean,
        boolean,
        boolean,
        boolean,
        boolean,
        boolean,
        boolean,
        boolean,
        bigint,
        boolean,
        bigint,
        boolean,
        bigint,
        boolean,
        bigint,
        boolean,
        bigint,
        boolean,
        bigint,
        boolean,
        bigint,
      ] = [
        staffName.trim(),
        boolFor("fridge1"),
        boolFor("fryer1"),
        boolFor("attire"),
        boolFor("foodPrep"),
        boolFor("pestControl"),
        boolFor("handWash"),
        boolFor("hotWater"),
        boolFor("probeThermometer"),
        fridgeChecked.coldRoom,
        BigInt(fridgeTemps.coldRoom),
        fridgeChecked.freezer,
        BigInt(fridgeTemps.freezer),
        fridgeChecked.sauceFridge,
        BigInt(fridgeTemps.sauceFridge),
        fridgeChecked.pizzaFridge,
        BigInt(fridgeTemps.pizzaFridge),
        fridgeChecked.backOfGrillFridge,
        BigInt(fridgeTemps.backOfGrillFridge),
        fridgeChecked.meatFridge,
        BigInt(fridgeTemps.meatFridge),
        fridgeChecked.mezeFridge,
        BigInt(fridgeTemps.mezeFridge),
      ];
      if (type === "opening") {
        await actor.submitOpeningChecklist(...args);
      } else {
        await actor.submitClosingChecklist(...args);
      }
      setSaved(true);
      toast.success("Record saved successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setSaved(false);
    setChecked(Object.fromEntries(boolItems.map((i) => [i.key, false])));
    setFridgeChecked(
      Object.fromEntries(
        FRIDGE_ITEMS.map((i) => [i.key, false]),
      ) as FridgeChecked,
    );
    setFridgeTemps(
      Object.fromEntries(
        FRIDGE_ITEMS.map((i) => [i.key, i.defaultTemp]),
      ) as FridgeTemps,
    );
    setStaffName("");
  };

  const getTempColor = (temp: number) => {
    if (temp <= 5) return "text-blue-500";
    if (temp <= 8) return "text-amber-500";
    return "text-red-500";
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-navbar border-b border-border px-4 py-4 flex items-center gap-3">
        <button
          type="button"
          data-ocid="checklist.back.button"
          onClick={() => navigate("home")}
          className="w-10 h-10 rounded-xl hover:bg-border flex items-center justify-center transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-foreground">{title}</h1>
          <p className="text-xs text-muted-foreground">{dateStr}</p>
        </div>
        <div className="ml-auto text-sm font-semibold text-primary">
          {checkedCount}/{totalItems}
        </div>
      </header>

      <main className="flex-1 px-4 py-6 max-w-lg mx-auto w-full">
        {saved ? (
          <motion.div
            data-ocid="checklist.success_state"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-16 gap-4"
          >
            <div className="w-20 h-20 rounded-full bg-success/20 flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10 text-success" />
            </div>
            <h2 className="text-xl font-bold text-foreground">Record Saved!</h2>
            <p className="text-muted-foreground text-sm text-center">
              {title} completed by {staffName}
            </p>
            <Button
              data-ocid="checklist.primary_button"
              onClick={resetForm}
              className="mt-4 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl min-h-[52px] px-8"
            >
              New Checklist
            </Button>
            <button
              type="button"
              data-ocid="checklist.back.link"
              onClick={() => navigate("home")}
              className="text-sm text-muted-foreground underline"
            >
              Back to Home
            </button>
          </motion.div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-5">
              <span className="text-sm text-muted-foreground">
                {checkedCount} of {totalItems} completed
              </span>
              <button
                type="button"
                data-ocid="checklist.toggle"
                onClick={toggleAllBool}
                className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors min-h-[44px] px-3"
              >
                {checkedCount === totalItems ? "Untick All" : "Tick All"}
              </button>
            </div>

            <div className="w-full h-2 bg-muted rounded-full mb-6 overflow-hidden">
              <motion.div
                className="h-full bg-primary rounded-full"
                animate={{ width: `${(checkedCount / totalItems) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>

            <div className="flex flex-col gap-3 mb-4">
              {boolItems.map((item, idx) => (
                <div
                  key={item.key}
                  data-ocid={`checklist.checkbox.${idx + 1}`}
                  className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                    checked[item.key]
                      ? "border-primary/30"
                      : "bg-card border-border"
                  } shadow-xs min-h-[60px]`}
                  style={{
                    background: checked[item.key]
                      ? "oklch(0.45 0.08 196 / 0.08)"
                      : undefined,
                  }}
                >
                  <Checkbox
                    id={`check-${item.key}`}
                    checked={!!checked[item.key]}
                    onCheckedChange={(v) =>
                      setChecked((prev) => ({ ...prev, [item.key]: !!v }))
                    }
                    className="w-6 h-6 rounded-md border-2 data-[state=checked]:bg-primary data-[state=checked]:border-primary flex-shrink-0"
                  />
                  <Label
                    htmlFor={`check-${item.key}`}
                    className={`text-base font-medium cursor-pointer flex-1 ${
                      checked[item.key]
                        ? "line-through text-muted-foreground"
                        : "text-foreground"
                    }`}
                  >
                    {item.label}
                  </Label>
                </div>
              ))}
            </div>

            {/* Fridge/Freezer items with temperature sliders */}
            <div className="mb-2">
              <div className="flex items-center gap-2 mb-3 mt-2">
                <Thermometer className="w-4 h-4 text-primary" />
                <span className="text-sm font-semibold text-foreground">
                  Fridge & Freezer Temperatures
                </span>
              </div>
              <div className="flex flex-col gap-4">
                {FRIDGE_ITEMS.map((item, idx) => (
                  <div
                    key={item.key}
                    data-ocid={`checklist.checkbox.${boolItems.length + idx + 1}`}
                    className={`p-4 rounded-xl border transition-all ${
                      fridgeChecked[item.key]
                        ? "border-primary/30"
                        : "bg-card border-border"
                    } shadow-xs`}
                    style={{
                      background: fridgeChecked[item.key]
                        ? "oklch(0.45 0.08 196 / 0.08)"
                        : undefined,
                    }}
                  >
                    <div className="flex items-center gap-4 mb-3">
                      <Checkbox
                        id={`check-${item.key}`}
                        checked={fridgeChecked[item.key]}
                        onCheckedChange={(v) =>
                          setFridgeChecked((prev) => ({
                            ...prev,
                            [item.key]: !!v,
                          }))
                        }
                        className="w-6 h-6 rounded-md border-2 data-[state=checked]:bg-primary data-[state=checked]:border-primary flex-shrink-0"
                      />
                      <Label
                        htmlFor={`check-${item.key}`}
                        className={`text-base font-medium cursor-pointer flex-1 ${
                          fridgeChecked[item.key]
                            ? "text-muted-foreground"
                            : "text-foreground"
                        }`}
                      >
                        {item.label}
                      </Label>
                      <span
                        className={`text-lg font-bold tabular-nums min-w-[52px] text-right ${getTempColor(
                          fridgeTemps[item.key],
                        )}`}
                      >
                        {fridgeTemps[item.key]}°C
                      </span>
                    </div>
                    <div className="px-1">
                      <Slider
                        data-ocid="checklist.toggle"
                        min={item.min}
                        max={item.max}
                        step={1}
                        value={[fridgeTemps[item.key]]}
                        onValueChange={([val]) =>
                          setFridgeTemps((prev) => ({
                            ...prev,
                            [item.key]: val,
                          }))
                        }
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs text-muted-foreground mt-1">
                        <span>{item.min}°C</span>
                        <span>{item.max}°C</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-6 mt-8">
              <Label
                htmlFor="staff-name"
                className="text-sm font-semibold text-foreground mb-2 block"
              >
                Completed by
              </Label>
              <Input
                id="staff-name"
                data-ocid="checklist.input"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                placeholder="Enter your name"
                className="h-14 text-base rounded-xl border-border bg-card px-4"
              />
            </div>

            <Button
              data-ocid="checklist.submit_button"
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
