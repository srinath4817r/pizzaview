import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Utensils,
  PackageCheck,
  Truck,
  MapPin,
  Navigation,
  CreditCard,
  Smartphone,
  Banknote,
  CheckCircle2,
  Clock,
  Users,
} from 'lucide-react';
import type { BagLine, OrderMode } from './BagDrawer';
import type { AuthUser } from './AuthModal';
import {
  formatINR,
  FOOD_GST_RATE,
  FREE_DELIVERY_THRESHOLD_INR,
  STANDARD_DELIVERY_FEE_INR,
} from '../utils/currency';
import { BubbleButton } from './BubbleButton';

interface CheckoutModalProps {
  open: boolean;
  lines: BagLine[];
  orderMode: OrderMode;
  darkMode: boolean;
  user: AuthUser | null;
  onOrderModeChange: (m: OrderMode) => void;
  onClose: () => void;
  onOrderComplete: () => void;
}

type PaymentMethod = 'upi' | 'card' | 'cash';

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  open,
  lines,
  orderMode,
  darkMode,
  user,
  onOrderModeChange,
  onClose,
  onOrderComplete,
}) => {
  const [customerName, setCustomerName] = useState(user?.name ?? '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone ?? '');

  // Dine-In fields
  const [tableNo, setTableNo] = useState('Table 04');
  const [seatingZone, setSeatingZone] = useState<'Oven Bar' | 'Main Lounge' | 'Garden Patio'>('Oven Bar');
  const [guestCount, setGuestCount] = useState(2);

  // Dine-Out / Takeaway fields
  const [pickupSlot, setPickupSlot] = useState<'In 15 Mins' | 'In 25 Mins' | 'In 40 Mins'>('In 15 Mins');
  const [pickupType, setPickupType] = useState<'Counter Express' | 'Curbside Car Drop'>('Counter Express');

  // Delivery fields
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [pinCode, setPinCode] = useState('560038');
  const [coords, setCoords] = useState({ lat: 12.9716, lng: 77.5946 });
  const [locMsg, setLocMsg] = useState('Tap GPS to auto-detect delivery pin');

  // Payment
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [upiApp, setUpiApp] = useState<'GPay' | 'PhonePe' | 'Paytm'>('GPay');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const [receipt, setReceipt] = useState<{
    orderId: string;
    total: number;
    mode: OrderMode;
    detail: string;
  } | null>(null);

  useEffect(() => {
    if (open) {
      setError('');
      setReceipt(null);
      if (user) {
        if (!customerName) setCustomerName(user.name);
        if (!customerPhone) setCustomerPhone(user.phone);
      }
    }
  }, [open, user]);

  const subtotal = lines.reduce((sum, l) => sum + l.item.price * l.qty, 0);
  const gst = Math.round(subtotal * FOOD_GST_RATE);
  const deliveryFee =
    orderMode === 'delivery' && subtotal < FREE_DELIVERY_THRESHOLD_INR
      ? STANDARD_DELIVERY_FEE_INR
      : 0;
  const grandTotal = subtotal + gst + deliveryFee;

  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      setLocMsg('GPS unavailable — enter street address manually.');
      return;
    }
    setLocMsg('Locating device...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        });
        setLocMsg(`GPS pinned (${pos.coords.latitude.toFixed(4)}° N, ${pos.coords.longitude.toFixed(4)}° E)`);
      },
      () => {
        setLocMsg('GPS declined — using default Indiranagar studio zone.');
      },
      { timeout: 6000 }
    );
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!customerName.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (orderMode === 'delivery' && !street.trim()) {
      setError('Please enter your delivery street address.');
      return;
    }

    const orderId = `PV-${Math.floor(100000 + Math.random() * 900000)}`;
    const detail =
      orderMode === 'dine-in'
        ? `${tableNo} · ${seatingZone} (${guestCount} Guests)`
        : orderMode === 'dine-out'
        ? `${pickupType} · Ready ${pickupSlot}`
        : `${street}, ${city} ${pinCode} (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`;

    setReceipt({
      orderId,
      total: grandTotal,
      mode: orderMode,
      detail,
    });
    onOrderComplete();
  };

  const inputClass = `w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition ${
    darkMode
      ? 'bg-zinc-900 border-white/15 text-zinc-100 placeholder:text-zinc-500 focus:border-red-500'
      : 'bg-white border-black/12 text-[#111111] placeholder:text-neutral-400 focus:border-[#B91C1C]'
  }`;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[85] bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-2xl max-h-[92vh] rounded-3xl border shadow-2xl overflow-hidden flex flex-col ${
              darkMode
                ? 'bg-[#17181D] border-white/15 text-zinc-100'
                : 'bg-[#F5F5F3] border-black/10 text-[#111111]'
            }`}
          >
            {/* Header */}
            <div
              className={`px-6 py-4 border-b flex items-center justify-between ${
                darkMode ? 'border-white/10' : 'border-black/8'
              }`}
            >
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-red-500 font-bold">
                  PizzaView Kitchen Dispatch
                </span>
                <h3 className="text-lg font-semibold">
                  {receipt ? 'Order Fired in the Oven!' : 'Confirm Your Order'}
                </h3>
              </div>
              <BubbleButton
                onClick={onClose}
                className={`w-8 h-8 rounded-full border flex items-center justify-center ${
                  darkMode
                    ? 'bg-zinc-800 border-white/15 text-zinc-200'
                    : 'bg-white border-black/10 text-neutral-700'
                }`}
                aria-label="Close checkout"
              >
                <X className="w-4 h-4" />
              </BubbleButton>
            </div>

            {receipt ? (
              <div className="p-8 text-center space-y-4 overflow-y-auto">
                <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <span className="inline-block px-3 py-1 rounded-full bg-red-600/15 text-red-500 text-xs font-bold tracking-widest">
                  ORDER #{receipt.orderId}
                </span>
                <h4 className="font-display text-4xl uppercase">
                  900°F OVEN FIRED!
                </h4>
                <p className="text-sm text-neutral-400 max-w-md mx-auto">
                  Thank you, <strong className={darkMode ? 'text-white' : 'text-[#111111]'}>{customerName}</strong>! Your order has been sent straight to our wood-fired kitchen.
                </p>

                <div
                  className={`rounded-2xl border p-4 max-w-md mx-auto text-left text-xs space-y-2 ${
                    darkMode ? 'bg-zinc-900 border-white/10' : 'bg-white border-black/10'
                  }`}
                >
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Dining Mode</span>
                    <span className="font-semibold uppercase">{receipt.mode}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-neutral-400 shrink-0">Details</span>
                    <span className="font-medium text-right">{receipt.detail}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-dashed border-neutral-500/30">
                    <span className="text-neutral-400">Amount Paid</span>
                    <span className="font-bold text-base text-red-500">
                      {formatINR(receipt.total)}
                    </span>
                  </div>
                </div>

                <BubbleButton
                  onClick={onClose}
                  className="px-8 py-3 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold"
                >
                  Back to PizzaView
                </BubbleButton>
              </div>
            ) : (
              <form onSubmit={handlePlaceOrder} className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-6">
                {/* Order Mode Switcher */}
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-neutral-400 mb-2">
                    Select Dining Mode
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { key: 'dine-in' as OrderMode, label: 'Dine In', sub: 'Served at Table', icon: Utensils },
                      { key: 'dine-out' as OrderMode, label: 'Dine Out', sub: 'Express Takeaway', icon: PackageCheck },
                      { key: 'delivery' as OrderMode, label: 'Delivery', sub: '30-Min Hot Box', icon: Truck },
                    ].map(({ key, label, sub, icon: Icon }) => {
                      const active = orderMode === key;
                      return (
                        <BubbleButton
                          key={key}
                          onClick={() => onOrderModeChange(key)}
                          className={`p-3 rounded-2xl border text-left transition ${
                            active
                              ? 'bg-[#B91C1C] text-white border-[#B91C1C] shadow-md'
                              : darkMode
                              ? 'bg-zinc-900 border-white/10 text-zinc-300'
                              : 'bg-white border-black/10 text-neutral-700'
                          }`}
                        >
                          <Icon className="w-4 h-4 mb-1.5" />
                          <p className="text-xs font-bold">{label}</p>
                          <p className={`text-[10px] ${active ? 'text-red-100' : 'text-neutral-400'}`}>
                            {sub}
                          </p>
                        </BubbleButton>
                      );
                    })}
                  </div>
                </div>

                {/* Contact Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.14em] text-neutral-400 mb-1">
                      Guest Name
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your name"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.14em] text-neutral-400 mb-1">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Mode-Specific Details */}
                {orderMode === 'dine-in' && (
                  <div
                    className={`rounded-2xl border p-4 space-y-3 ${
                      darkMode ? 'bg-zinc-900/60 border-white/10' : 'bg-white border-black/8'
                    }`}
                  >
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-neutral-400 mb-1">
                          Table Number
                        </label>
                        <select
                          value={tableNo}
                          onChange={(e) => setTableNo(e.target.value)}
                          className={inputClass}
                        >
                          {Array.from({ length: 16 }, (_, i) => `Table ${String(i + 1).padStart(2, '0')}`).map(
                            (t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-neutral-400 mb-1">
                          Seating Zone
                        </label>
                        <select
                          value={seatingZone}
                          onChange={(e) =>
                            setSeatingZone(e.target.value as 'Oven Bar' | 'Main Lounge' | 'Garden Patio')
                          }
                          className={inputClass}
                        >
                          <option value="Oven Bar">Oven Bar</option>
                          <option value="Main Lounge">Main Lounge</option>
                          <option value="Garden Patio">Garden Patio</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-neutral-400 mb-1">
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3 h-3" /> Guests
                          </span>
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={12}
                          value={guestCount}
                          onChange={(e) => setGuestCount(Number(e.target.value) || 1)}
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {orderMode === 'dine-out' && (
                  <div
                    className={`rounded-2xl border p-4 space-y-3 ${
                      darkMode ? 'bg-zinc-900/60 border-white/10' : 'bg-white border-black/8'
                    }`}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-neutral-400 mb-1">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Pickup Window
                          </span>
                        </label>
                        <select
                          value={pickupSlot}
                          onChange={(e) =>
                            setPickupSlot(e.target.value as 'In 15 Mins' | 'In 25 Mins' | 'In 40 Mins')
                          }
                          className={inputClass}
                        >
                          <option value="In 15 Mins">In 15 Mins (Express)</option>
                          <option value="In 25 Mins">In 25 Mins</option>
                          <option value="In 40 Mins">In 40 Mins</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-neutral-400 mb-1">
                          Handoff Style
                        </label>
                        <select
                          value={pickupType}
                          onChange={(e) =>
                            setPickupType(e.target.value as 'Counter Express' | 'Curbside Car Drop')
                          }
                          className={inputClass}
                        >
                          <option value="Counter Express">Counter Express Pickup</option>
                          <option value="Curbside Car Drop">Curbside Car Drop</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {orderMode === 'delivery' && (
                  <div
                    className={`rounded-2xl border p-4 space-y-3 ${
                      darkMode ? 'bg-zinc-900/60 border-white/10' : 'bg-white border-black/8'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium inline-flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-red-500" />
                        <span>{locMsg}</span>
                      </span>
                      <BubbleButton
                        onClick={handleDetectGPS}
                        className="px-3 py-1.5 rounded-full bg-red-600/15 text-red-500 text-[11px] font-semibold inline-flex items-center gap-1"
                      >
                        <Navigation className="w-3 h-3" />
                        <span>Use GPS</span>
                      </BubbleButton>
                    </div>
                    <input
                      type="text"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="Flat / Building / Street Road"
                      className={inputClass}
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City"
                        className={inputClass}
                      />
                      <input
                        type="text"
                        value={pinCode}
                        onChange={(e) => setPinCode(e.target.value)}
                        placeholder="PIN Code"
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}

                {/* Chef Notes */}
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-neutral-400 mb-1">
                    Kitchen Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Extra crispy crust, extra oregano sachets..."
                    className={inputClass}
                  />
                </div>

                {/* Payment Method */}
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-neutral-400 mb-2">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { key: 'upi' as PaymentMethod, label: 'UPI', icon: Smartphone },
                      { key: 'card' as PaymentMethod, label: 'Card', icon: CreditCard },
                      {
                        key: 'cash' as PaymentMethod,
                        label: orderMode === 'dine-in' ? 'Pay at Table' : 'Cash',
                        icon: Banknote,
                      },
                    ].map(({ key, label, icon: Icon }) => (
                      <BubbleButton
                        key={key}
                        onClick={() => setPaymentMethod(key)}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 ${
                          paymentMethod === key
                            ? 'bg-[#B91C1C] text-white border-[#B91C1C]'
                            : darkMode
                            ? 'bg-zinc-900 border-white/10 text-zinc-300'
                            : 'bg-white border-black/10 text-neutral-700'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{label}</span>
                      </BubbleButton>
                    ))}
                  </div>
                  {paymentMethod === 'upi' && (
                    <div className="mt-2.5 flex gap-2">
                      {(['GPay', 'PhonePe', 'Paytm'] as const).map((app) => (
                        <BubbleButton
                          key={app}
                          onClick={() => setUpiApp(app)}
                          className={`px-3 py-1 rounded-full text-[11px] border ${
                            upiApp === app
                              ? darkMode
                                ? 'bg-white text-[#111111] border-white'
                                : 'bg-[#111111] text-white border-[#111111]'
                              : darkMode
                              ? 'border-white/15 text-zinc-400'
                              : 'border-black/12 text-neutral-600'
                          }`}
                        >
                          {app}
                        </BubbleButton>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bill Breakdown */}
                <div
                  className={`rounded-2xl border p-4 space-y-1.5 text-xs ${
                    darkMode ? 'bg-zinc-900/70 border-white/10' : 'bg-white border-black/8'
                  }`}
                >
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Item Subtotal</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Restaurant GST (5%)</span>
                    <span>{formatINR(gst)}</span>
                  </div>
                  {orderMode === 'delivery' && (
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Delivery Fee</span>
                      <span>{deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-dashed border-neutral-500/30 text-sm font-bold">
                    <span>Grand Total</span>
                    <span className="font-display text-2xl text-red-500">
                      {formatINR(grandTotal)}
                    </span>
                  </div>
                </div>

                {error && <p className="text-xs text-red-500 font-medium">{error}</p>}

                <BubbleButton
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-bold shadow-xl shadow-red-900/30"
                >
                  Place {orderMode === 'dine-in' ? 'Dine-In' : orderMode === 'dine-out' ? 'Takeaway' : 'Delivery'} Order · {formatINR(grandTotal)}
                </BubbleButton>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
