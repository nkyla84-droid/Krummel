import React, { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { CAKE_FINISHES, CAKE_FLAVOURS, CAKE_SIZES } from '../data/catalog';
import { CartItem } from '../types/bakery';
import { ResilientImage } from './ResilientImage';

interface CakeBuilderProps {
  onAddToCart: (item: CartItem) => void;
}

export const CakeBuilder: React.FC<CakeBuilderProps> = ({ onAddToCart }) => {
  const [selectedFlavourId, setSelectedFlavourId] = useState(CAKE_FLAVOURS[0].id);
  const [selectedSizeId, setSelectedSizeId] = useState(CAKE_SIZES[0].id);
  const [selectedFinishId, setSelectedFinishId] = useState(CAKE_FINISHES[0].id);
  const [inscription, setInscription] = useState('');
  const [justAdded, setJustAdded] = useState(false);

  const flavour =
    CAKE_FLAVOURS.find((item) => item.id === selectedFlavourId) || CAKE_FLAVOURS[0];
  const size = CAKE_SIZES.find((item) => item.id === selectedSizeId) || CAKE_SIZES[0];
  const finish =
    CAKE_FINISHES.find((item) => item.id === selectedFinishId) || CAKE_FINISHES[0];

  const sellingPrice = Math.round(
    flavour.baseSellingPriceZar * size.multiplier + finish.sellingAddOnZar
  );

  const handleAddCake = () => {
    const notePart = inscription.trim() ? ` · Inscription: "${inscription.trim()}"` : '';
    onAddToCart({
      uid: `cake-${flavour.id}-${size.id}-${finish.id}-${inscription.trim() || 'plain'}`,
      category: 'cake',
      title: `${flavour.name} Cake`,
      details: `${size.label} (${size.dimensions}) · ${finish.label}${notePart}`,
      unitPriceZar: sellingPrice,
      quantity: 1,
      step: 1,
      minQuantity: 1,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <section id="cakes" className="py-20 border-t border-[#E4E0D8]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium tracking-wide text-[#9A4D1C] mb-2">
            Custom Celebration Cakes
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] tracking-tight mb-3">
            Cakes of Choice
          </h2>
          <p className="text-base text-[#6B645C] leading-relaxed">
            Every sponge is baked fresh to order using trusted heritage recipes and finished in
            handmade buttercream or dark chocolate ganache.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col bg-[#F3F1EC] rounded-xl overflow-hidden border border-[#E4E0D8]">
            <div className="relative aspect-[4/3] w-full overflow-hidden">
              <ResilientImage
                src={flavour.image}
                alt={`${flavour.name} celebration cake by Krummel`}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-baseline justify-between gap-4 mb-2">
                  <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
                    {flavour.name}
                  </h3>
                  <span className="font-mono text-lg font-medium text-[#1C1917] tabular-nums shrink-0">
                    R{sellingPrice.toLocaleString('en-ZA')}
                  </span>
                </div>
                <p className="text-xs text-[#6B645C] mb-3">
                  {flavour.frosting} · {size.serves}
                </p>
                <p className="text-sm text-[#44403C] leading-relaxed">
                  {flavour.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E4E0D8] text-xs text-[#6B645C]">
                Baked fresh in small batches by Kyla Nel · Custom inscriptions included
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-xl border border-[#E4E0D8] p-6 sm:p-8 flex flex-col justify-between space-y-8">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-[#1C1917] mb-3">
                  1. Choose Flavour
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {CAKE_FLAVOURS.map((item) => {
                    const active = item.id === selectedFlavourId;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedFlavourId(item.id)}
                        className={`text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                          active
                            ? 'border-[#9A4D1C] bg-[#9A4D1C]/5'
                            : 'border-[#E4E0D8] hover:border-[#C7BFB3] bg-white'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-sm font-semibold text-[#1C1917]">
                            {item.name}
                          </span>
                          <span className="font-mono text-xs text-[#6B645C] tabular-nums shrink-0">
                            From R{item.baseSellingPriceZar}
                          </span>
                        </div>
                        <p className="text-xs text-[#6B645C] mt-1">{item.frosting}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1C1917] mb-3">
                  2. Select Size &amp; Tier
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {CAKE_SIZES.map((item) => {
                    const active = item.id === selectedSizeId;
                    const tierPrice = Math.round(flavour.baseSellingPriceZar * item.multiplier);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedSizeId(item.id)}
                        className={`text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                          active
                            ? 'border-[#9A4D1C] bg-[#9A4D1C]/5'
                            : 'border-[#E4E0D8] hover:border-[#C7BFB3] bg-white'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-sm font-semibold text-[#1C1917]">
                            {item.label}
                          </span>
                          <span className="font-mono text-xs font-medium text-[#1C1917] tabular-nums shrink-0">
                            R{tierPrice.toLocaleString('en-ZA')}
                          </span>
                        </div>
                        <p className="text-xs text-[#6B645C] mt-1">
                          {item.dimensions} · {item.serves}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1C1917] mb-3">
                  3. Select Artisanal Finish
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {CAKE_FINISHES.map((item) => {
                    const active = item.id === selectedFinishId;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedFinishId(item.id)}
                        className={`text-left px-4 py-3 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                          active
                            ? 'border-[#9A4D1C] bg-[#9A4D1C]/5'
                            : 'border-[#E4E0D8] hover:border-[#C7BFB3] bg-white'
                        }`}
                      >
                        <span className="text-sm font-medium text-[#1C1917]">
                          {item.label}
                        </span>
                        <span className="font-mono text-xs text-[#6B645C] tabular-nums shrink-0">
                          {item.sellingAddOnZar === 0 ? 'Included' : `+R${item.sellingAddOnZar}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="cake-inscription"
                  className="block text-sm font-semibold text-[#1C1917] mb-2"
                >
                  4. Optional Cake Plaque or Inscription
                </label>
                <input
                  id="cake-inscription"
                  type="text"
                  maxLength={60}
                  value={inscription}
                  onChange={(e) => setInscription(e.target.value)}
                  placeholder="e.g. Happy 30th Sarah, or Mr & Mrs Botha"
                  className="w-full px-4 py-2.5 text-sm rounded-lg border border-[#E4E0D8] bg-[#FAF9F6] text-[#1C1917] placeholder:text-[#8C847B] focus:outline-none focus:border-[#9A4D1C]"
                />
              </div>
            </div>

            <div className="pt-6 border-t border-[#E4E0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#6B645C]">
                  {size.label} · {size.serves}
                </p>
                <p className="font-mono text-2xl font-semibold text-[#1C1917] tabular-nums">
                  R{sellingPrice.toLocaleString('en-ZA')}
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddCake}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#9A4D1C] hover:bg-[#7C3B12] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Add Custom Cake to Bag</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
