import { FileDown, Moon, Settings, Sun, Thermometer } from "lucide-react";
import { motion } from "motion/react";
import type { Page } from "../App";

interface Props {
  navigate: (p: Page) => void;
}

const cards = [
  {
    id: "opening" as Page,
    icon: Sun,
    title: "Opening Checks",
    desc: "Start-of-day food safety checklist",
    color: "from-amber-50 to-orange-50",
    iconColor: "text-amber-600",
    border: "border-amber-200",
  },
  {
    id: "hot-holding" as Page,
    icon: Thermometer,
    title: "Hot Holding",
    desc: "Record food temperatures every 2 hours",
    color: "from-rose-50 to-red-50",
    iconColor: "text-rose-600",
    border: "border-rose-200",
  },
  {
    id: "closing" as Page,
    icon: Moon,
    title: "Closing Checks",
    desc: "End-of-day food safety checklist",
    color: "from-indigo-50 to-blue-50",
    iconColor: "text-indigo-600",
    border: "border-indigo-200",
  },
];

export default function HomePage({ navigate }: Props) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Navbar */}
      <header className="bg-navbar border-b border-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-lg">K</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-primary leading-none">
              Konak
            </h1>
            <p className="text-xs text-muted-foreground">Restaurant</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {new Date().toLocaleDateString("en-GB", {
              weekday: "short",
              day: "numeric",
              month: "short",
            })}
          </span>
          <button
            type="button"
            data-ocid="manage.open_modal_button"
            onClick={() => navigate("manage")}
            title="Manage Checklists"
            className="w-9 h-9 rounded-xl hover:bg-muted flex items-center justify-center transition-colors ml-1"
          >
            <Settings className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 px-4 py-8 max-w-lg mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h2 className="text-2xl font-bold text-foreground mb-1">
            Daily Checks
          </h2>
          <p className="text-muted-foreground mb-8 text-sm">
            Select a checklist to complete
          </p>
        </motion.div>

        <div className="flex flex-col gap-4">
          {cards.map((card, i) => (
            <motion.button
              type="button"
              key={card.id}
              data-ocid={`${card.id}.primary_button`}
              onClick={() => navigate(card.id)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.08 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full text-left bg-gradient-to-r ${card.color} border ${card.border} rounded-2xl p-5 shadow-card hover:shadow-card-hover transition-shadow duration-200 flex items-center gap-5 min-h-[88px]`}
            >
              <div className="w-14 h-14 rounded-xl bg-white/70 flex items-center justify-center shadow-xs flex-shrink-0">
                <card.icon
                  className={`w-7 h-7 ${card.iconColor}`}
                  strokeWidth={1.8}
                />
              </div>
              <div>
                <div className="text-lg font-bold text-foreground">
                  {card.title}
                </div>
                <div className="text-sm text-muted-foreground mt-0.5">
                  {card.desc}
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8 flex justify-center"
        >
          <button
            type="button"
            data-ocid="export.link"
            onClick={() => navigate("export")}
            className="flex items-center gap-2 text-primary font-semibold text-sm px-4 py-3 rounded-xl hover:bg-primary/10 transition-colors min-h-[44px]"
          >
            <FileDown className="w-4 h-4" />
            Export Records
          </button>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="text-center py-4 text-xs text-muted-foreground border-t border-border">
        © {new Date().getFullYear()}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
