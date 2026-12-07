import { Boxes } from "./components/Boxes";
import { Delivery } from "./components/Delivery";
import { Features } from "./components/Features";
import { FAQ } from "./components/FAQ";
import { FloatingWhatsApp } from "./components/FloatingWhatsApp";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { Nav } from "./components/Nav";
import { Story } from "./components/Story";
import { Ticker } from "./components/Ticker";
import { Visit } from "./components/Visit";

export default function App() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-cream-100 text-ink-900">
      <Nav />
      <main>
        <Hero />
        <Ticker />
        <Features />
        <Story />
        <Boxes />
        <Delivery />
        <FAQ />
        <Visit />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
