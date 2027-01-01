import { SwarmHeader } from "@/components/swarm/swarm-header";
import { Ambient } from "@/components/pages/ambient";
import { SiteFooter } from "@/components/pages/site-footer";
import "./pages.css";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site">
      <Ambient />
      <SwarmHeader />
      <main id="main" tabIndex={-1} className="site-main">{children}</main>
      <SiteFooter />
    </div>
  );
}
