import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { CanvasHud } from "./components/CanvasHud";
import { MobileDrawer } from "./components/MobileDrawer";
import { Viewport } from "./components/three/Viewport";

/**
 * Phase 1 — Interactive 3D digital twin of the shop.
 * Internal inventory-location tool for owner, family and workers.
 */
export default function App() {
  return (
    <div className="h-full flex flex-col overflow-hidden">
      <Header />
      <div className="flex-1 flex min-h-0">
        <Sidebar />
        <main className="relative flex-1 min-w-0 anim-fade-in">
          <Viewport />
          <CanvasHud />
          <MobileDrawer />
        </main>
      </div>
    </div>
  );
}
