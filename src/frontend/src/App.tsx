import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import ChecklistPage from "./pages/ChecklistPage";
import ExportPage from "./pages/ExportPage";
import HomePage from "./pages/HomePage";
import HotHoldingPage from "./pages/HotHoldingPage";
import ManageChecklistPage from "./pages/ManageChecklistPage";

export type Page =
  | "home"
  | "opening"
  | "closing"
  | "hot-holding"
  | "export"
  | "manage";

export default function App() {
  const [page, setPage] = useState<Page>("home");

  const navigate = (p: Page) => setPage(p);

  return (
    <div className="min-h-screen bg-background">
      <Toaster position="top-center" richColors />
      {page === "home" && <HomePage navigate={navigate} />}
      {(page === "opening" || page === "closing") && (
        <ChecklistPage type={page} navigate={navigate} />
      )}
      {page === "hot-holding" && <HotHoldingPage navigate={navigate} />}
      {page === "export" && <ExportPage navigate={navigate} />}
      {page === "manage" && <ManageChecklistPage navigate={navigate} />}
    </div>
  );
}
