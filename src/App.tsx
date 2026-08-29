import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { CanvasHud } from "./components/CanvasHud";
import { MobileDrawer } from "./components/MobileDrawer";
import { SearchPanel } from "./components/SearchPanel";
import { ErrorBoundary, Toasts } from "./components/ui";
import { Viewport } from "./components/three/Viewport";
import { AdminPage } from "./admin/AdminPage";

/** Worker-facing main page — the Phase-1 twin plus Phase-2 search. */
function WorkerPage() {
  return (
    <div className="h-full flex flex-col overflow-hidden">
      <Header />
      <div className="flex-1 flex min-h-0">
        <Sidebar />
        <main className="relative flex-1 min-w-0 anim-fade-in">
          {/* mobile search floats above the 3D viewport */}
          <SearchPanel variant="float" />
          <ErrorBoundary message="3D Shop could not be loaded.">
            <Viewport />
          </ErrorBoundary>
          <CanvasHud />
          <MobileDrawer />
        </main>
      </div>
    </div>
  );
}

/**
 * Phase 2 routing. HashRouter keeps /#/admin deep-linkable on any static
 * host (no server rewrites required). `/` stays the worker twin.
 */
export default function App() {
  return (
    <ErrorBoundary>
      <HashRouter>
        <Routes>
          <Route path="/" element={<WorkerPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
      <Toasts />
    </ErrorBoundary>
  );
}
