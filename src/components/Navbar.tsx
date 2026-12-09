import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';

interface NavbarProps {
  totalItems: number;
  onOpenCart: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  totalItems,
  onOpenCart,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E4E0D8] no-print">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-serif text-2xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
        >
          Krummel
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6B645C]"
        >
          <a
            href="#menu"
            className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Menu
          </a>
          <a
            href="#cakes"
            className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Cakes
          </a>
          <a
            href="#occasions"
            className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Occasions
          </a>
          <a
            href="#catering"
            className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Catering
          </a>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#9A4D1C] hover:bg-[#7C3B12] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A4D1C]"
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="tabular-nums">Bag ({totalItems})</span>
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E4E0D8] text-[#1C1917] hover:bg-[#F3F1EC] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E4E0D8] bg-[#FAF9F6] px-6 py-4 space-y-2">
          <a
            href="#menu"
            onClick={handleNavClick}
            className="block py-2 text-sm font-medium text-[#1C1917]"
          >
            Menu
          </a>
          <a
            href="#cakes"
            onClick={handleNavClick}
            className="block py-2 text-sm font-medium text-[#1C1917]"
          >
            Cakes
          </a>
          <a
            href="#occasions"
            onClick={handleNavClick}
            className="block py-2 text-sm font-medium text-[#1C1917]"
          >
            Occasions
          </a>
          <a
            href="#catering"
            onClick={handleNavClick}
            className="block py-2 text-sm font-medium text-[#1C1917]"
          >
            Catering
          </a>
        </div>
      )}
    </header>
  );
};
