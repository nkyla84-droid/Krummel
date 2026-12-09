import React, { useState } from 'react';
import { Check, MessageCircle, Plus } from 'lucide-react';
import {
  BISCOFF_TRUFFLE_UNIT_PRICE,
  CATERING_IMAGE,
  KRUMMEL_CONTACT,
  TART_PRODUCTS,
} from '../data/catalog';
import { CartItem } from '../types/bakery';
import { ResilientImage } from './ResilientImage';

interface CateringSectionProps {
  onAddToCart: (item: CartItem) => void;
}

const TRADE_TRUFFLE_TIERS = [100, 150, 200, 300, 500];

export const CateringSection: React.FC<CateringSectionProps> = ({ onAddToCart }) => {
  const [companyName, setCompanyName] = useState('');
  const [truffleCount, setTruffleCount] = useState<number>(150);
  const [lemonTartCount, setLemonTartCount] = useState<number>(2);
  const [milkTartCount, setMilkTartCount] = useState<number>(2);
  const [serviceStyle, setServiceStyle] = useState<'Pre-Sliced Service Trays' | 'Whole Uncut Display'>(
    'Pre-Sliced Service Trays'
  );
  const [addedTrade, setAddedTrade] = useState(false);

  const lemonTartPrice = TART_PRODUCTS[0].sellingPriceZar;
  const milkTartPrice = TART_PRODUCTS[1].sellingPriceZar;

  const truffleTotal = truffleCount * BISCOFF_TRUFFLE_UNIT_PRICE;
  const tartTotal = lemonTartCount * lemonTartPrice + milkTartCount * milkTartPrice;
  const estimatedTradeTotal = truffleTotal + tartTotal;

  const handleAddTradeToBag = () => {
    const labelPrefix = companyName.trim() ? `${companyName.trim()} · ` : '';
    onAddToCart({
      uid: `catering-truffles`,
      category: 'truffles',
      title: 'Biscoff Truffles (Trade Tray)',
      details: `${labelPrefix}R10 / ball · Strictly ordered in increments of 50`,
      unitPriceZar: BISCOFF_TRUFFLE_UNIT_PRICE,
      quantity: truffleCount,
      step: 50,
      minQuantity: 50,
    });

    if (lemonTartCount > 0) {
      onAddToCart({
        uid: `catering-lemon-${serviceStyle}`,
        category: 'catering',
        title: `Catering Lemon Meringue Tarts`,
        details: `${labelPrefix}${serviceStyle}`,
        unitPriceZar: lemonTartPrice,
        quantity: lemonTartCount,
        step: 1,
        minQuantity: 1,
      });
    }

    if (milkTartCount > 0) {
      onAddToCart({
        uid: `catering-milk-${serviceStyle}`,
        category: 'catering',
        title: `Catering Silky Milk Tarts`,
        details: `${labelPrefix}${serviceStyle}`,
        unitPriceZar: milkTartPrice,
        quantity: milkTartCount,
        step: 1,
        minQuantity: 1,
      });
    }

    setAddedTrade(true);
    setTimeout(() => setAddedTrade(false), 1800);
  };

  const whatsappBriefHref = `https://wa.me/${
    KRUMMEL_CONTACT.whatsappNumber
  }?text=${encodeURIComponent(
    [
      'Hi Kyla! We would like to partner with Krummel for dessert catering.',
      companyName.trim() ? `Catering / Venue Partner: ${companyName.trim()}` : '',
      `• Biscoff Truffles: ${truffleCount} balls (R${truffleTotal.toLocaleString('en-ZA')})`,
      lemonTartCount > 0
        ? `• Lemon Meringue Tarts: ${lemonTartCount} (R${(
            lemonTartCount * lemonTartPrice
          ).toLocaleString('en-ZA')})`
        : '',
      milkTartCount > 0
        ? `• Silky Milk Tarts: ${milkTartCount} (R${(
            milkTartCount * milkTartPrice
          ).toLocaleString('en-ZA')})`
        : '',
      `• Presentation: ${serviceStyle}`,
      `Estimated Order Total: R${estimatedTradeTotal.toLocaleString('en-ZA')}`,
      'Please let us know availability and trade delivery options.',
    ]
      .filter(Boolean)
      .join('\n')
  )}`;

  return (
    <section id="catering" className="py-20 border-t border-[#E4E0D8]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#9A4D1C] mb-2">
                B2B Hospitality &amp; Catering Supply
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] tracking-tight mb-4">
                Partner With Krummel for Your Catering Menu
              </h2>
              <p className="text-base text-[#6B645C] leading-relaxed mb-6">
                Catering companies, wedding venues, and corporate event planners rely on Krummel as
                their dedicated pastry kitchen. Outsource your dessert station with reliable batch
                sizing, unbranded or co-branded tray delivery, and uniform Ina Paarman cake quality.
              </p>

              <div className="space-y-4 pt-4 border-t border-[#E4E0D8] text-sm text-[#44403C]">
                <div>
                  <p className="font-semibold text-[#1C1917]">
                    01. Service-Ready Bulk Truffle Trays
                  </p>
                  <p className="text-[#6B645C] mt-0.5">
                    Biscoff truffles supplied strictly in 50-ball batches (100, 150, 200, 300, 500+)
                    at R10 per ball on food-safe parchment trays.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-[#1C1917]">
                    02. Whole or Pre-Portioned Tart Runs
                  </p>
                  <p className="text-[#6B645C] mt-0.5">
                    Order Lemon Meringue, Milk Tart, Peppermint Crisp, or Biscoff Ganache tarts
                    whole for buffet carving or pre-sliced for fast plated service.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-[#1C1917]">
                    03. Direct Chef-to-Chef WhatsApp Scheduling
                  </p>
                  <p className="text-[#6B645C] mt-0.5">
                    Confirm recurring weekend allocations or single-event trade drops directly with
                    Kyla Nel on {KRUMMEL_CONTACT.displayPhone}.
                  </p>
                </div>
              </div>
            </div>

            <div className="aspect-[16/9] rounded-xl overflow-hidden border border-[#E4E0D8]">
              <ResilientImage
                src={CATERING_IMAGE}
                alt="Krummel catering dessert table with tiered cake, truffles, and tarts"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-xl border border-[#E4E0D8] p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-6">
              <div className="pb-4 border-b border-[#E4E0D8]">
                <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
                  Catering Partner Order Builder
                </h3>
                <p className="text-sm text-[#6B645C] mt-1">
                  Configure bulk quantities for your catering event and either add them to your Bag
                  or send a direct Trade Brief on WhatsApp.
                </p>
              </div>

              <div>
                <label
                  htmlFor="catering-company"
                  className="block text-xs font-semibold text-[#1C1917] mb-2"
                >
                  Catering Business / Venue Name (Optional)
                </label>
                <input
                  id="catering-company"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Oakridge Events & Catering"
                  className="w-full px-4 py-2.5 text-sm rounded-lg border border-[#E4E0D8] bg-[#FAF9F6] text-[#1C1917] placeholder:text-[#8C847B] focus:outline-none focus:border-[#9A4D1C]"
                />
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold text-[#1C1917]">
                    Biscoff Truffles (50-Unit Increments · R10/ball)
                  </span>
                  <span className="font-mono text-xs text-[#6B645C] tabular-nums">
                    R{truffleTotal.toLocaleString('en-ZA')}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {TRADE_TRUFFLE_TIERS.map((qty) => (
                    <button
                      key={qty}
                      type="button"
                      onClick={() => setTruffleCount(qty)}
                      className={`px-4 py-2 text-xs font-mono font-medium rounded-lg border transition-colors cursor-pointer tabular-nums ${
                        truffleCount === qty
                          ? 'bg-[#9A4D1C] text-white border-[#9A4D1C]'
                          : 'bg-[#FAF9F6] text-[#1C1917] border-[#E4E0D8] hover:border-[#9A4D1C]'
                      }`}
                    >
                      {qty} balls
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg border border-[#E4E0D8] bg-[#FAF9F6]">
                  <div className="flex items-baseline justify-between gap-2 mb-3">
                    <span className="text-xs font-semibold text-[#1C1917]">
                      Lemon Meringue Tarts
                    </span>
                    <span className="font-mono text-xs text-[#6B645C] tabular-nums">
                      R{lemonTartPrice} ea
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setLemonTartCount((c) => Math.max(0, c - 1))}
                      className="w-9 h-9 rounded-md border border-[#E4E0D8] bg-white text-[#1C1917] hover:bg-[#F3F1EC] font-medium cursor-pointer"
                      aria-label="Decrease lemon meringue tart quantity"
                    >
                      -
                    </button>
                    <span className="font-mono text-base font-semibold tabular-nums">
                      {lemonTartCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => setLemonTartCount((c) => c + 1)}
                      className="w-9 h-9 rounded-md border border-[#E4E0D8] bg-white text-[#1C1917] hover:bg-[#F3F1EC] font-medium cursor-pointer"
                      aria-label="Increase lemon meringue tart quantity"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-lg border border-[#E4E0D8] bg-[#FAF9F6]">
                  <div className="flex items-baseline justify-between gap-2 mb-3">
                    <span className="text-xs font-semibold text-[#1C1917]">
                      Silky Milk Tarts
                    </span>
                    <span className="font-mono text-xs text-[#6B645C] tabular-nums">
                      R{milkTartPrice} ea
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setMilkTartCount((c) => Math.max(0, c - 1))}
                      className="w-9 h-9 rounded-md border border-[#E4E0D8] bg-white text-[#1C1917] hover:bg-[#F3F1EC] font-medium cursor-pointer"
                      aria-label="Decrease milk tart quantity"
                    >
                      -
                    </button>
                    <span className="font-mono text-base font-semibold tabular-nums">
                      {milkTartCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => setMilkTartCount((c) => c + 1)}
                      className="w-9 h-9 rounded-md border border-[#E4E0D8] bg-white text-[#1C1917] hover:bg-[#F3F1EC] font-medium cursor-pointer"
                      aria-label="Increase milk tart quantity"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#1C1917] mb-2">
                  Tray Presentation Format
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(
                    ['Pre-Sliced Service Trays', 'Whole Uncut Display'] as const
                  ).map((style) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setServiceStyle(style)}
                      className={`px-4 py-2.5 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                        serviceStyle === style
                          ? 'border-[#9A4D1C] bg-[#9A4D1C]/5 text-[#1C1917]'
                          : 'border-[#E4E0D8] text-[#6B645C] hover:border-[#C7BFB3]'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-[#E4E0D8] space-y-4">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-[#6B645C]">Estimated Catering Order</span>
                <span className="font-mono text-2xl font-semibold text-[#1C1917] tabular-nums">
                  R{estimatedTradeTotal.toLocaleString('en-ZA')}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleAddTradeToBag}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#9A4D1C] hover:bg-[#7C3B12] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  {addedTrade ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Added Trade Order to Bag</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>Add Trade Order to Bag</span>
                    </>
                  )}
                </button>

                <a
                  href={whatsappBriefHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-[#1C1917] border border-[#E4E0D8] hover:border-[#9A4D1C] hover:text-[#9A4D1C] rounded-lg transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Send Trade Brief on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
