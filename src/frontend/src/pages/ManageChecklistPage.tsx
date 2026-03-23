import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Page } from "../App";

interface Props {
  navigate: (p: Page) => void;
}

export interface ChecklistItem {
  key: string;
  label: string;
}

export const DEFAULT_BOOL_ITEMS: ChecklistItem[] = [
  { key: "fridge1", label: "Fridges/freezers working properly" },
  { key: "fryer1", label: "Fryers/ovens working properly" },
  { key: "attire", label: "Staff in clean work clothes" },
  { key: "foodPrep", label: "Food prep areas clean & disinfected" },
  { key: "pestControl", label: "No evidence of pest activity" },
  { key: "handWash", label: "Handwashing & cleaning materials available" },
  { key: "hotWater", label: "Hot running water available" },
  { key: "probeThermometer", label: "Probe thermometer & wipes available" },
];

export const DEFAULT_HOT_ITEMS: ChecklistItem[] = [
  { key: "lentilSoup", label: "Lentil Soup" },
  { key: "soupOfTheDay", label: "Soup of the Day" },
  { key: "halepSauce", label: "Halep Sauce" },
  { key: "basmatiRice", label: "Basmati Rice" },
  { key: "bulgur", label: "Bulgur" },
];

const BOOL_STORAGE_KEY = "konak_bool_items";
const HOT_STORAGE_KEY = "konak_hot_items";

function loadItems(key: string, defaults: ChecklistItem[]): ChecklistItem[] {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as ChecklistItem[];
  } catch {
    // ignore
  }
  return defaults;
}

function saveItems(key: string, items: ChecklistItem[]) {
  localStorage.setItem(key, JSON.stringify(items));
}

interface ItemListEditorProps {
  items: ChecklistItem[];
  onChange: (items: ChecklistItem[]) => void;
  onReset: () => void;
  storageKey: string;
}

function ItemListEditor({ items, onChange, onReset }: ItemListEditorProps) {
  const [newLabel, setNewLabel] = useState("");

  const updateLabel = (idx: number, label: string) => {
    const updated = items.map((item, i) =>
      i === idx ? { ...item, label } : item,
    );
    onChange(updated);
  };

  const deleteItem = (idx: number) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  const addItem = () => {
    if (!newLabel.trim()) {
      toast.error("Please enter a label");
      return;
    }
    const key = `custom_${Date.now()}`;
    onChange([...items, { key, label: newLabel.trim() }]);
    setNewLabel("");
  };

  return (
    <div className="flex flex-col gap-3">
      {items.map((item, idx) => (
        <div
          key={item.key}
          data-ocid={`manage.item.${idx + 1}`}
          className="flex items-center gap-2 bg-card border border-border rounded-xl p-3 shadow-xs"
        >
          <Input
            value={item.label}
            onChange={(e) => updateLabel(idx, e.target.value)}
            className="flex-1 h-10 text-sm border-border bg-background rounded-lg"
            data-ocid={"manage.input"}
          />
          <button
            type="button"
            data-ocid={`manage.delete_button.${idx + 1}`}
            onClick={() => deleteItem(idx)}
            className="w-10 h-10 rounded-lg flex items-center justify-center text-destructive hover:bg-destructive/10 transition-colors flex-shrink-0"
            title="Delete item"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}

      {/* Add new */}
      <div className="flex items-center gap-2 mt-1">
        <Input
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") addItem();
          }}
          placeholder="New item label..."
          className="flex-1 h-10 text-sm border-border bg-background rounded-lg"
          data-ocid="manage.input"
        />
        <button
          type="button"
          data-ocid="manage.primary_button"
          onClick={addItem}
          className="w-10 h-10 rounded-lg bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors flex-shrink-0"
          title="Add item"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <Button
        type="button"
        data-ocid="manage.secondary_button"
        variant="outline"
        onClick={onReset}
        className="mt-2 w-full h-11 rounded-xl border-border text-sm font-semibold gap-2"
      >
        <RotateCcw className="w-4 h-4" />
        Reset to Defaults
      </Button>
    </div>
  );
}

export default function ManageChecklistPage({ navigate }: Props) {
  const [boolItems, setBoolItems] = useState<ChecklistItem[]>(() =>
    loadItems(BOOL_STORAGE_KEY, DEFAULT_BOOL_ITEMS),
  );
  const [hotItems, setHotItems] = useState<ChecklistItem[]>(() =>
    loadItems(HOT_STORAGE_KEY, DEFAULT_HOT_ITEMS),
  );

  useEffect(() => {
    saveItems(BOOL_STORAGE_KEY, boolItems);
  }, [boolItems]);

  useEffect(() => {
    saveItems(HOT_STORAGE_KEY, hotItems);
  }, [hotItems]);

  const handleSave = () => {
    saveItems(BOOL_STORAGE_KEY, boolItems);
    saveItems(HOT_STORAGE_KEY, hotItems);
    toast.success("Checklist settings saved!");
    navigate("home");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-navbar border-b border-border px-4 py-4 flex items-center gap-3">
        <button
          type="button"
          data-ocid="manage.back.button"
          onClick={() => navigate("home")}
          className="w-10 h-10 rounded-xl hover:bg-border flex items-center justify-center transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-foreground">
            Manage Checklists
          </h1>
          <p className="text-xs text-muted-foreground">
            Edit, add or remove items
          </p>
        </div>
      </header>

      <main className="flex-1 px-4 py-6 max-w-lg mx-auto w-full">
        <Tabs defaultValue="checks" className="w-full">
          <TabsList data-ocid="manage.tab" className="w-full mb-6 rounded-xl">
            <TabsTrigger
              value="checks"
              className="flex-1 rounded-lg text-sm font-semibold"
            >
              Opening / Closing
            </TabsTrigger>
            <TabsTrigger
              value="hot"
              className="flex-1 rounded-lg text-sm font-semibold"
            >
              Hot Holding
            </TabsTrigger>
          </TabsList>

          <TabsContent value="checks">
            <p className="text-sm text-muted-foreground mb-4">
              These items appear on both the Opening and Closing checklists.
              Rename or remove items, or add new ones. Changes are saved to this
              device.
            </p>

            <ItemListEditor
              items={boolItems}
              onChange={setBoolItems}
              onReset={() => {
                setBoolItems(DEFAULT_BOOL_ITEMS);
                toast.success("Reset to defaults");
              }}
              storageKey={BOOL_STORAGE_KEY}
            />

            <div className="mt-5 p-4 rounded-xl bg-muted border border-border">
              <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
                Fridge & Freezer items — fixed
              </p>
              <ul className="text-sm text-muted-foreground space-y-1">
                {[
                  "Coldroom fridge",
                  "Freezer 2",
                  "Sauce fridge",
                  "Pizza fridge",
                  "Back of grill fridge",
                  "Meat fridge",
                  "Meze fridge",
                ].map((name) => (
                  <li key={name} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 flex-shrink-0" />
                    {name}
                  </li>
                ))}
              </ul>
              <p className="text-xs text-muted-foreground mt-2 italic">
                These items include temperature sliders and cannot be removed.
              </p>
            </div>
          </TabsContent>

          <TabsContent value="hot">
            <p className="text-sm text-muted-foreground mb-4">
              These food items appear on the Hot Holding temperature log.
              Rename, remove, or add new items as needed.
            </p>

            <ItemListEditor
              items={hotItems}
              onChange={setHotItems}
              onReset={() => {
                setHotItems(DEFAULT_HOT_ITEMS);
                toast.success("Reset to defaults");
              }}
              storageKey={HOT_STORAGE_KEY}
            />
          </TabsContent>
        </Tabs>

        <Button
          data-ocid="manage.save_button"
          onClick={handleSave}
          className="w-full h-14 text-base font-bold bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl shadow-card mt-6"
        >
          Save & Return
        </Button>
      </main>
    </div>
  );
}
