import { useEffect } from "react";
import { HashRouter, Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { CanvasHud } from "./components/CanvasHud";
import { MobileDrawer } from "./components/MobileDrawer";
import { SearchPanel } from "./components/SearchPanel";
import { ErrorBoundary, Toasts, toast } from "./components/ui";
import { Viewport } from "./components/three/Viewport";
import { AdminPage } from "./admin/AdminPage";
import { ZONE_BY_ID } from "./data/zones";
import { useShopStore } from "./store/useShopStore";

/**
 * Phase 4 — scanning a rack QR with the phone's own camera app lands here.
 * Sets "I'm here" and returns the worker to the twin.
 */
function HereLink() {
  const { zoneId } = useParams();
  const navigate = useNavigate();
  const setHere = useShopStore((s) => s.setHere);

  useEffect(() => {
    const zone = zoneId ? ZONE_BY_ID.get(zoneId.toLowerCase()) : undefined;
    if (zone) {
      setHere(zone.id);
      toast(`You are here · તમે અહીં છો — ${zone.nameGu}`);
    } else {
      toast("That QR is not a shop location.", "err");
    }
    navigate("/", { replace: true });
  }, [zoneId, navigate, setHere]);

  return null;
}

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
          {/* QR deep link — the physical rack labels point here */}
          <Route path="/here/:zoneId" element={<HereLink />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
      <Toasts />
    </ErrorBoundary>
  );
}
