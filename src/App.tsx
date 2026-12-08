import { useState } from "react";
import { MotionConfig } from "framer-motion";
import { ScrollProgress } from "./components/Motion3D";
import { Navbar } from "./components/Navbar";
import { MangoHero } from "./components/MangoHero";
import { MidSection } from "./components/MidSection";
import { Footer } from "./components/Footer";
import { MobileActionBar } from "./components/MobileActionBar";
import { AppSplash, willPlaySplash } from "./components/AppSplash";
import { CartItem, OrderDrawer } from "./components/OrderDrawer";
import { type HarvestBox, type RipenessId } from "./data/mangoes";
import { BUSINESS } from "./data/business";

export function App() {
  const [selectedRipeness, setSelectedRipeness] =
    useState<RipenessId>("staggered");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [fulfilmentMode, setFulfilmentMode] = useState<"delivery" | "pickup">(
    "delivery"
  );
  const [pincode, setPincode] = useState(BUSINESS.postalCode);
  // First visit of the session: the splash covers the page up front so the
  // hero holds its 3D stage until everything has been downloaded.
  const [splashActive, setSplashActive] = useState(willPlaySplash);

  const totalBoxes = cart.reduce((sum, item) => sum + item.qty, 0);

  const handleAddBox = (box: HarvestBox, ripeness: RipenessId) => {
    const key = `${box.id}__${ripeness}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { key, box, ripeness, qty: 1 }];
    });
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleQuickAddInDrawer = (box: HarvestBox) => {
    handleAddBox(box, selectedRipeness);
  };

  const handleAddBoxAndOpenDrawer = (box: HarvestBox, ripeness: RipenessId) => {
    handleAddBox(box, ripeness);
    // Let the button's "Added" confirmation register before the cart slides in.
    window.setTimeout(() => setDrawerOpen(true), 260);
  };

  const handleSelectPincodeAndOrder = (pin: string) => {
    setPincode(pin);
    setFulfilmentMode("delivery");
    setDrawerOpen(true);
  };

  const handleSchedulePickup = () => {
    setFulfilmentMode("pickup");
    setDrawerOpen(true);
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-[#FAF7F2] text-[#182016] paper-grain selection:bg-[#F59E0B]/20 selection:text-[#182016]">
      <ScrollProgress />

      {/* First-visit loading splash: preloads fonts, images and all 3D modules */}
      <AppSplash onVisibilityChange={setSplashActive} />

      {/* Top Header */}
      <Navbar
        cartCount={totalBoxes}
        onOpenDrawer={() => setDrawerOpen(true)}
        onMobileMenuChange={setMobileMenuOpen}
      />

      {/* Main 3 Sections */}
      <main>
        {/* Section 1: Hero */}
        <MangoHero
          id="top"
          defer3D={splashActive}
          onReserve={() => setDrawerOpen(true)}
          storeHref="#jogeshwari"
        />

        {/* Section 2: Mid Section (The Harvest & Service) */}
        <MidSection
          selectedRipeness={selectedRipeness}
          onChangeRipeness={setSelectedRipeness}
          onAddBox={handleAddBoxAndOpenDrawer}
          onSelectPincode={handleSelectPincodeAndOrder}
          onSchedulePickup={handleSchedulePickup}
        />
      </main>

      {/* Section 3: Footer */}
      <Footer onOpenReserve={() => setDrawerOpen(true)} />

      {/* Mobile 1-Tap Call / WhatsApp Floating Bar */}
      <MobileActionBar hidden={drawerOpen || mobileMenuOpen || splashActive} />

      {/* Slide Drawer for Ordering / Reserving */}
      <OrderDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        items={cart}
        mode={fulfilmentMode}
        onChangeMode={setFulfilmentMode}
        pincode={pincode}
        onChangePincode={setPincode}
        onUpdateQty={handleUpdateQty}
        onQuickAdd={handleQuickAddInDrawer}
        onClearCart={() => setCart([])}
      />

    </div>
    </MotionConfig>
  );
}

export default App;
