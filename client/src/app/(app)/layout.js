import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import MapView from "@/components/MapView";
import { ConfirmProvider } from "@/components/Confirm";

// shared shell: the map stays mounted while the panel changes between pages
export default function AppLayout({ children }) {
  return (
    <ConfirmProvider>
      <Navbar />
      <main>
        <Sidebar />
        <div id="panel">{children}</div>
        <MapView />
      </main>
    </ConfirmProvider>
  );
}
