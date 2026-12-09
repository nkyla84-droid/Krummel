import React, { useState } from 'react';
import { Check, MessageCircle, Plus } from 'lucide-react';
import { KRUMMEL_CONTACT, OCCASION_TABS } from '../data/catalog';
import { CartItem, OccasionId, OccasionPackage } from '../types/bakery';
import { ResilientImage } from './ResilientImage';

interface OccasionsSectionProps {
  onAddToCart: (item: CartItem) => void;
}

export const OccasionsSection: React.FC<OccasionsSectionProps> = ({ onAddToCart }) => {
  const [activeTab, setActiveTab] = useState<OccasionId>('birthdays');
  const [addedPkgId, setAddedPkgId] = useState<string | null>(null);

  const currentOccasion =
    OCCASION_TABS.find((tab) => tab.id === activeTab) || OCCASION_TABS[0];

  const handleAddPackage = (pkg: OccasionPackage) => {
    onAddToCart({
      uid: `pkg-${pkg.id}`,
      category: 'package',
      title: `${currentOccasion.label}: ${pkg.name}`,
      details: `${pkg.serves} · ${pkg.includedItems.join(' + ')}`,
      unitPriceZar: pkg.priceZar,
      quantity: 1,
      step: 1,
      minQuantity: 1,
    });
    setAddedPkgId(pkg.id);
    setTimeout(() => setAddedPkgId(null), 1800);
  };

  const whatsappOccasionHref = `https://wa.me/${
    KRUMMEL_CONTACT.whatsappNumber
  }?text=${encodeURIComponent(
    `Hi Kyla! I would like to enquire about a bespoke ${currentOccasion.label} dessert spread from Krummel.`
  )}`;

  return (
    <section id="occasions" className="py-20 border-t border-[#E4E0D8] bg-[#F3F1EC]/60">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#9A4D1C] mb-2">
              Tailored Dessert Menus
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] tracking-tight mb-3">
              Curated for Every Occasion
            </h2>
            <p className="text-base text-[#6B645C] leading-relaxed">
              Dedicated spreads designed separately for birthdays, weddings, corporate events, and
              personal celebrations—ready to add directly to your bag or adapt to your guest list.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Occasion categories"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E4E0D8] rounded-lg self-start"
          >
            {OCCASION_TABS.map((tab) => {
              const isSelected = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isSelected}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#9A4D1C] text-white'
                      : 'text-[#6B645C] hover:text-[#1C1917] hover:bg-[#FAF9F6]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 bg-white rounded-xl border border-[#E4E0D8] overflow-hidden flex flex-col">
            <div className="aspect-[4/3] w-full overflow-hidden">
              <ResilientImage
                src={currentOccasion.image}
                alt={`${currentOccasion.label} baking curation by Krummel`}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
              <div>
                <p className="text-xs font-medium text-[#9A4D1C] mb-1">
                  {currentOccasion.label} · {currentOccasion.leadTime}
                </p>
                <h3 className="font-serif text-2xl font-semibold text-[#1C1917] mb-3">
                  {currentOccasion.headline}
                </h3>
                <p className="text-sm text-[#6B645C] leading-relaxed mb-4">
                  {currentOccasion.description}
                </p>
                <p className="text-xs text-[#44403C] pt-4 border-t border-[#E4E0D8]">
                  {currentOccasion.stylingNote}
                </p>
              </div>

              <a
                href={whatsappOccasionHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-[#1C1917] border border-[#E4E0D8] hover:border-[#9A4D1C] hover:text-[#9A4D1C] rounded-lg transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Discuss Custom {currentOccasion.label} Menu with Kyla</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 gap-6">
            {currentOccasion.packages.map((pkg) => {
              const isAdded = addedPkgId === pkg.id;
              return (
                <div
                  key={pkg.id}
                  className="bg-white rounded-xl border border-[#E4E0D8] p-6 sm:p-8 flex flex-col justify-between gap-6"
                >
                  <div>
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-2">
                      <div>
                        <p className="text-xs text-[#6B645C] mb-1">
                          {currentOccasion.label} Package · {pkg.serves}
                        </p>
                        <h4 className="font-serif text-2xl font-semibold text-[#1C1917]">
                          {pkg.name}
                        </h4>
                      </div>
                      <span className="font-mono text-xl font-semibold text-[#1C1917] tabular-nums shrink-0">
                        R{pkg.priceZar.toLocaleString('en-ZA')}
                      </span>
                    </div>

                    <p className="text-sm text-[#6B645C] mb-5">{pkg.summary}</p>

                    <div className="pt-4 border-t border-[#E4E0D8]">
                      <p className="text-xs font-semibold text-[#1C1917] mb-2">
                        Included in this spread
                      </p>
                      <ul className="space-y-1.5 text-sm text-[#44403C]">
                        {pkg.includedItems.map((line) => (
                          <li key={line} className="flex items-start gap-2">
                            <span className="text-[#9A4D1C] mt-0.5" aria-hidden="true">
                              ·
                            </span>
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E4E0D8]">
                    <span className="text-xs text-[#6B645C]">
                      Baked fresh to order by Kyla Nel
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddPackage(pkg)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-white bg-[#9A4D1C] hover:bg-[#7C3B12] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Added to Bag</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Add Package to Bag</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
