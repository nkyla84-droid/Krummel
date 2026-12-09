import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  ClipboardList,
  MessageCircle,
  Plus,
} from 'lucide-react';
import {
  BISCOFF_TRUFFLE_BATCH_OPTIONS,
  BISCOFF_TRUFFLE_INCREMENT,
  BISCOFF_TRUFFLE_UNIT_PRICE,
  HERO_IMAGE,
  KRUMMEL_CONTACT,
  TART_PRODUCTS,
  TRUFFLES_IMAGE,
} from './data/catalog';
import { CartItem } from './types/bakery';
import { Navbar } from './components/Navbar';
import { ResilientImage } from './components/ResilientImage';
import { CakeBuilder } from './components/CakeBuilder';
import { OccasionsSection } from './components/OccasionsSection';
import { CateringSection } from './components/CateringSection';
import { CartDrawer } from './components/CartDrawer';
import { StockTakeModal } from './components/StockTakeModal';

const CART_STORAGE_KEY = 'krummel_order_bag_v1';

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isStockTakeOpen, setIsStockTakeOpen] = useState(false);

  const [selectedTruffleBatch, setSelectedTruffleBatch] = useState<number>(50);
  const [truffleJustAdded, setTruffleJustAdded] = useState(false);
  const [addedTartId, setAddedTartId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  const handleAddToCart = (incoming: CartItem) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.uid === incoming.uid);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + incoming.quantity,
        };
        return updated;
      }
      return [...prev, incoming];
    });
  };

  const handleUpdateQuantity = (uid: string, nextQty: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.uid !== uid) return item;
        const clamped = Math.max(item.minQuantity, nextQty);
        const aligned =
          item.step > 1 ? Math.round(clamped / item.step) * item.step : clamped;
        return { ...item, quantity: Math.max(item.minQuantity, aligned) };
      })
    );
  };

  const handleRemoveItem = (uid: string) => {
    setCart((prev) => prev.filter((item) => item.uid !== uid));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleAddTruffles = () => {
    handleAddToCart({
      uid: 'signature-biscoff-truffles',
      category: 'truffles',
      title: 'Signature Biscoff Truffles',
      details: 'R10 / ball · Ordered strictly in multiples of 50',
      unitPriceZar: BISCOFF_TRUFFLE_UNIT_PRICE,
      quantity: selectedTruffleBatch,
      step: BISCOFF_TRUFFLE_INCREMENT,
      minQuantity: BISCOFF_TRUFFLE_INCREMENT,
    });
    setTruffleJustAdded(true);
    setTimeout(() => setTruffleJustAdded(false), 1800);
  };

  const handleAddTart = (tartId: string) => {
    const tart = TART_PRODUCTS.find((t) => t.id === tartId);
    if (!tart) return;
    handleAddToCart({
      uid: `tart-${tart.id}`,
      category: 'tart',
      title: tart.name,
      details: `${tart.size} · ${tart.serves}`,
      unitPriceZar: tart.sellingPriceZar,
      quantity: 1,
      step: 1,
      minQuantity: 1,
    });
    setAddedTartId(tart.id);
    setTimeout(() => setAddedTartId(null), 1800);
  };

  const totalBagLineCount = cart.reduce(
    (sum, item) => sum + (item.category === 'truffles' ? item.quantity / 50 : item.quantity),
    0
  );

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1C1917]">
      <Navbar
        totalItems={totalBagLineCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="pt-10 pb-16 lg:pt-14 lg:pb-20">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-between py-2 space-y-8">
                <div className="space-y-5">
                  <p className="text-xs font-medium tracking-wide text-[#9A4D1C]">
                    Artisanal Patisserie by Kyla Nel · South Africa
                  </p>
                  <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.08] tracking-tight text-[#1C1917]">
                    Biscoff truffles, classic tarts, and cakes baked to gather around.
                  </h1>
                  <p className="text-base text-[#6B645C] leading-relaxed max-w-lg">
                    Small-batch hand-rolled Biscoff truffles in sets of 50, custom celebration
                    cakes made to your flavour choice, and torched lemon meringue tarts—available
                    for private tables and B2B catering partners.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <a
                    href="#menu"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#9A4D1C] hover:bg-[#7C3B12] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Explore the Menu</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#catering"
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#1C1917] border border-[#E4E0D8] hover:border-[#9A4D1C] hover:text-[#9A4D1C] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Catering &amp; Events</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="h-full min-h-[320px] lg:min-h-[460px] rounded-xl overflow-hidden border border-[#E4E0D8] bg-[#F3F1EC]">
                  <ResilientImage
                    src={HERO_IMAGE}
                    alt="Krummel artisanal tiered cake, lemon meringue tart, and Biscoff truffles on travertine"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* 4-column summary strip directly below hero split */}
            <div className="mt-10 pt-8 border-t border-[#E4E0D8] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <p className="text-xs font-medium text-[#9A4D1C] mb-1">01. Biscoff Truffles</p>
                <p className="font-mono text-sm font-semibold text-[#1C1917] tabular-nums">
                  R10 / ball · Sets of 50
                </p>
                <p className="text-xs text-[#6B645C] mt-1">
                  Order strictly in 50, 100, 150, 200+ increments.
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#9A4D1C] mb-1">02. Cakes of Choice</p>
                <p className="font-mono text-sm font-semibold text-[#1C1917] tabular-nums">
                  From R585 · Baked to Order
                </p>
                <p className="text-xs text-[#6B645C] mt-1">
                  Vanilla, Chocolate, Red Velvet &amp; Carrot Pecan tiers.
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#9A4D1C] mb-1">03. Artisanal Tarts</p>
                <p className="font-mono text-sm font-semibold text-[#1C1917] tabular-nums">
                  From R300 · 23–24 cm
                </p>
                <p className="text-xs text-[#6B645C] mt-1">
                  Lemon Meringue, Silky Milk Tart, Peppermint Crisp &amp; Biscoff.
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#9A4D1C] mb-1">04. Direct WhatsApp</p>
                <p className="font-mono text-sm font-semibold text-[#1C1917] tabular-nums">
                  {KRUMMEL_CONTACT.displayPhone}
                </p>
                <p className="text-xs text-[#6B645C] mt-1">
                  Instant order checkout with Kyla Nel for private &amp; trade events.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Signature Menu: Biscoff Truffles + Artisanal Tarts */}
        <section id="menu" className="py-20 border-t border-[#E4E0D8] bg-[#F3F1EC]/50">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 space-y-20">
            {/* Biscoff Truffles Spotlight */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-6 rounded-xl overflow-hidden border border-[#E4E0D8] bg-white">
                <ResilientImage
                  src={TRUFFLES_IMAGE}
                  alt="Hand-rolled Biscoff truffles coated in speculoos crumble"
                  className="w-full h-full object-cover min-h-[320px]"
                />
              </div>

              <div className="lg:col-span-6 bg-white rounded-xl border border-[#E4E0D8] p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-baseline justify-between gap-4 mb-2">
                    <p className="text-xs font-medium tracking-wide text-[#9A4D1C]">
                      Krummel Signature Confection
                    </p>
                    <span className="font-mono text-sm font-semibold text-[#1C1917] tabular-nums">
                      R10 / ball
                    </span>
                  </div>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] tracking-tight mb-3">
                    Biscoff Truffles
                  </h2>
                  <p className="text-sm text-[#6B645C] leading-relaxed mb-6">
                    Rich speculoos centres dipped in silky chocolate, finished with warm Biscoff
                    glaze and fine biscuit crumb. Prepared strictly in batches of{' '}
                    <span className="font-semibold text-[#1C1917]">50, 100, 150, 200+</span>.
                  </p>

                  <div>
                    <span className="block text-xs font-semibold text-[#1C1917] mb-3">
                      Select Batch Quantity (Multiples of 50 only)
                    </span>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {BISCOFF_TRUFFLE_BATCH_OPTIONS.map((batch) => {
                        const active = selectedTruffleBatch === batch;
                        return (
                          <button
                            key={batch}
                            type="button"
                            onClick={() => setSelectedTruffleBatch(batch)}
                            className={`py-2.5 px-2 text-xs font-mono font-medium rounded-lg border transition-colors tabular-nums cursor-pointer ${
                              active
                                ? 'bg-[#9A4D1C] text-white border-[#9A4D1C]'
                                : 'bg-[#FAF9F6] text-[#1C1917] border-[#E4E0D8] hover:border-[#9A4D1C]'
                            }`}
                          >
                            {batch}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-[#E4E0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#6B645C] tabular-nums">
                      {selectedTruffleBatch} truffles × R{BISCOFF_TRUFFLE_UNIT_PRICE}.00
                    </p>
                    <p className="font-mono text-2xl font-semibold text-[#1C1917] tabular-nums">
                      R{(selectedTruffleBatch * BISCOFF_TRUFFLE_UNIT_PRICE).toLocaleString('en-ZA')}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddTruffles}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#9A4D1C] hover:bg-[#7C3B12] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {truffleJustAdded ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>Added {selectedTruffleBatch} Truffles</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" aria-hidden="true" />
                        <span>Add {selectedTruffleBatch} Truffles to Bag</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Lemon Meringue & Artisanal Tarts */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div className="max-w-2xl">
                  <p className="text-xs font-medium tracking-wide text-[#9A4D1C] mb-2">
                    Lemon Meringue &amp; South African Classics
                  </p>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] tracking-tight">
                    Artisanal Tarts
                  </h2>
                </div>
                <p className="text-sm text-[#6B645C]">
                  Whole tarts baked fresh to order
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {TART_PRODUCTS.map((tart) => {
                  const isAdded = addedTartId === tart.id;
                  return (
                    <article
                      key={tart.id}
                      className="bg-white rounded-xl border border-[#E4E0D8] overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
                    >
                      <div>
                        <div className="aspect-[4/3] w-full overflow-hidden bg-[#F3F1EC]">
                          <ResilientImage
                            src={tart.image}
                            alt={tart.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="p-5 space-y-3">
                          <div>
                            <p className="text-xs text-[#6B645C] mb-1">
                              {tart.size} · {tart.serves}
                            </p>
                            <div className="flex items-baseline justify-between gap-2">
                              <h3 className="font-serif text-xl font-semibold text-[#1C1917] leading-snug">
                                {tart.name}
                              </h3>
                              <span className="font-mono text-base font-semibold text-[#1C1917] tabular-nums shrink-0">
                                R{tart.sellingPriceZar}
                              </span>
                            </div>
                          </div>

                          <p className="text-xs text-[#6B645C] leading-relaxed">
                            {tart.description}
                          </p>
                        </div>
                      </div>

                      <div className="px-5 pb-5">
                        <button
                          type="button"
                          onClick={() => handleAddTart(tart.id)}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-[#9A4D1C] hover:bg-[#7C3B12] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Added to Bag</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Add Tart to Bag</span>
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Custom Cakes of Choice */}
        <CakeBuilder onAddToCart={handleAddToCart} />

        {/* Occasions: Birthdays, Weddings, Events, Celebrations */}
        <OccasionsSection onAddToCart={handleAddToCart} />

        {/* Catering Business Partnership Section */}
        <CateringSection onAddToCart={handleAddToCart} />
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E4E0D8] bg-white py-12 no-print">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-1.5">
            <p className="font-serif text-2xl font-semibold text-[#1C1917]">Krummel</p>
            <p className="text-sm text-[#6B645C]">
              Baked to order by {KRUMMEL_CONTACT.ownerName} · WhatsApp{' '}
              <span className="font-mono text-[#1C1917] tabular-nums">
                {KRUMMEL_CONTACT.displayPhone}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setIsStockTakeOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#1C1917] border border-[#E4E0D8] hover:border-[#9A4D1C] hover:text-[#9A4D1C] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <ClipboardList className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Baker Stock Take</span>
            </button>

            <a
              href={`https://wa.me/${KRUMMEL_CONTACT.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-[#9A4D1C] hover:bg-[#7C3B12] rounded-lg transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>WhatsApp Kyla</span>
            </a>
          </div>
        </div>
      </footer>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      <StockTakeModal
        isOpen={isStockTakeOpen}
        onClose={() => setIsStockTakeOpen(false)}
      />
    </div>
  );
}
