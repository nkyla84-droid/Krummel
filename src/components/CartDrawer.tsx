import React, { useState } from 'react';
import { Check, Copy, MessageCircle, ShoppingBag, Trash2, X } from 'lucide-react';
import { KRUMMEL_CONTACT } from '../data/catalog';
import { CartItem } from '../types/bakery';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (uid: string, nextQty: number) => void;
  onRemoveItem: (uid: string) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [occasion, setOccasion] = useState('Birthday');
  const [eventDate, setEventDate] = useState('');
  const [fulfillment, setFulfillment] = useState<'Collection' | 'Delivery'>('Collection');
  const [notes, setNotes] = useState('');
  const [copied, setCopied] = useState(false);
  const [orderSubmitted, setOrderSubmitted] = useState(false);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPriceZar * item.quantity,
    0
  );

  const buildWhatsappMessage = () => {
    const itemLines = items.map((item, idx) => {
      const lineTotal = item.unitPriceZar * item.quantity;
      const qtyDisplay =
        item.category === 'truffles' ? `${item.quantity} balls` : `${item.quantity}x`;
      return `${idx + 1}. ${item.title} (${qtyDisplay}) — R${lineTotal.toLocaleString('en-ZA')}\n   ${item.details}`;
    });

    return [
      `Hi ${KRUMMEL_CONTACT.ownerName}! I'd like to place an order with Krummel:`,
      '',
      ...itemLines,
      '',
      `Total: R${subtotal.toLocaleString('en-ZA')}`,
      '',
      `Name: ${customerName.trim() || 'Not specified'}`,
      `Contact: ${customerPhone.trim() || 'Not specified'}`,
      `Occasion: ${occasion}`,
      `Requested Date: ${eventDate || 'To be confirmed'}`,
      `Fulfilment: ${fulfillment}`,
      notes.trim() ? `Notes / Address: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  };

  const whatsappText = buildWhatsappMessage();
  const whatsappUrl = `https://wa.me/${KRUMMEL_CONTACT.whatsappNumber}?text=${encodeURIComponent(
    whatsappText
  )}`;

  const canCheckout = items.length > 0 && customerName.trim().length > 0;

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(whatsappText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be blocked in restricted contexts
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Krummel Order Bag and WhatsApp Checkout"
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
    >
      <div className="bg-[#FAF9F6] w-full max-w-lg h-full flex flex-col border-l border-[#E4E0D8] shadow-2xl">
        <div className="px-6 py-5 bg-white border-b border-[#E4E0D8] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#9A4D1C]" aria-hidden="true" />
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
              Your Krummel Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E4E0D8] text-[#6B645C] hover:text-[#1C1917] hover:bg-[#F3F1EC] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {items.length === 0 ? (
            <div className="text-center py-16 px-4 bg-white rounded-xl border border-[#E4E0D8]">
              <ShoppingBag
                className="w-8 h-8 text-[#9A4D1C] mx-auto mb-3"
                aria-hidden="true"
              />
              <p className="font-serif text-xl font-semibold text-[#1C1917] mb-1">
                Your order bag is empty
              </p>
              <p className="text-sm text-[#6B645C]">
                Add Biscoff truffles in batches of 50, customize an Ina Paarman celebration cake, or
                select a tart to begin your WhatsApp order.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {items.map((item) => {
                  const lineTotal = item.unitPriceZar * item.quantity;
                  return (
                    <div
                      key={item.uid}
                      className="bg-white rounded-xl border border-[#E4E0D8] p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-sm font-semibold text-[#1C1917]">
                            {item.title}
                          </h3>
                          <p className="text-xs text-[#6B645C] mt-0.5 leading-relaxed">
                            {item.details}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.uid)}
                          aria-label={`Remove ${item.title}`}
                          className="text-[#8C847B] hover:text-red-700 transition-colors p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#E4E0D8]">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(
                                item.uid,
                                Math.max(item.minQuantity, item.quantity - item.step)
                              )
                            }
                            disabled={item.quantity <= item.minQuantity}
                            className="px-2.5 py-1 text-xs font-mono rounded border border-[#E4E0D8] bg-[#FAF9F6] text-[#1C1917] disabled:opacity-40 hover:bg-[#F3F1EC] cursor-pointer"
                          >
                            -{item.step}
                          </button>
                          <span className="font-mono text-xs font-semibold tabular-nums px-1">
                            {item.category === 'truffles'
                              ? `${item.quantity} balls`
                              : item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(item.uid, item.quantity + item.step)
                            }
                            className="px-2.5 py-1 text-xs font-mono rounded border border-[#E4E0D8] bg-[#FAF9F6] text-[#1C1917] hover:bg-[#F3F1EC] cursor-pointer"
                          >
                            +{item.step}
                          </button>
                        </div>

                        <span className="font-mono text-sm font-semibold text-[#1C1917] tabular-nums">
                          R{lineTotal.toLocaleString('en-ZA')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-white rounded-xl border border-[#E4E0D8] p-5 space-y-4">
                <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                  WhatsApp Checkout Details
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="block text-xs font-medium text-[#44403C] mb-1"
                    >
                      Your Name *
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#E4E0D8] bg-[#FAF9F6] focus:outline-none focus:border-[#9A4D1C]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="block text-xs font-medium text-[#44403C] mb-1"
                    >
                      Phone / WhatsApp Number
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="e.g. 082 123 4567"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#E4E0D8] bg-[#FAF9F6] focus:outline-none focus:border-[#9A4D1C]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="checkout-occasion"
                      className="block text-xs font-medium text-[#44403C] mb-1"
                    >
                      Occasion Type
                    </label>
                    <select
                      id="checkout-occasion"
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#E4E0D8] bg-[#FAF9F6] focus:outline-none focus:border-[#9A4D1C]"
                    >
                      <option value="Birthday">Birthday</option>
                      <option value="Wedding">Wedding</option>
                      <option value="Corporate / Event">Corporate / Event</option>
                      <option value="Celebration">Celebration / Shower</option>
                      <option value="B2B Catering Partner">B2B Catering Partner</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="checkout-date"
                      className="block text-xs font-medium text-[#44403C] mb-1"
                    >
                      Requested Date
                    </label>
                    <input
                      id="checkout-date"
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#E4E0D8] bg-[#FAF9F6] focus:outline-none focus:border-[#9A4D1C]"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#44403C] mb-1.5">
                    Fulfilment
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Collection', 'Delivery'] as const).map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setFulfillment(option)}
                        className={`py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                          fulfillment === option
                            ? 'border-[#9A4D1C] bg-[#9A4D1C]/5 text-[#1C1917]'
                            : 'border-[#E4E0D8] text-[#6B645C]'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="checkout-notes"
                    className="block text-xs font-medium text-[#44403C] mb-1"
                  >
                    Delivery Address or Special Notes
                  </label>
                  <textarea
                    id="checkout-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Suburb, dietary notes, or ribbon colours..."
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#E4E0D8] bg-[#FAF9F6] focus:outline-none focus:border-[#9A4D1C]"
                  />
                </div>
              </div>

              {orderSubmitted && (
                <div className="bg-[#F3F1EC] rounded-xl border border-[#E4E0D8] p-4 text-xs text-[#1C1917] space-y-2">
                  <p className="font-semibold">
                    Order summary prepared for Kyla Nel ({KRUMMEL_CONTACT.displayPhone})
                  </p>
                  <p className="text-[#6B645C]">
                    If WhatsApp did not open automatically, tap Copy Order Summary below and paste
                    it directly into WhatsApp.
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 bg-white border-t border-[#E4E0D8] space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-[#6B645C]">Estimated Order Total</span>
              <span className="font-mono text-2xl font-semibold text-[#1C1917] tabular-nums">
                R{subtotal.toLocaleString('en-ZA')}
              </span>
            </div>

            {!canCheckout && (
              <p className="text-xs text-[#9A4D1C]">
                Please enter your name above to unlock WhatsApp checkout.
              </p>
            )}

            <div className="flex gap-2">
              {canCheckout ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOrderSubmitted(true)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#9A4D1C] hover:bg-[#7C3B12] rounded-lg transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Checkout via WhatsApp</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#9A4D1C]/50 rounded-lg cursor-not-allowed whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Checkout via WhatsApp</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyMessage}
                title="Copy WhatsApp order message"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 text-xs font-medium text-[#1C1917] border border-[#E4E0D8] hover:bg-[#F3F1EC] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[#9A4D1C]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={onClearCart}
              className="w-full text-center text-xs text-[#6B645C] hover:text-[#1C1917] py-1 cursor-pointer"
            >
              Clear bag
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
