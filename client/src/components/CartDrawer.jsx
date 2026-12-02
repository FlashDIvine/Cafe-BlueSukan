import React, { useState } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  AlertCircle,
  ArrowRight,
  Coffee,
  Trees,
  Building2,
  Check,
  Banknote,
  QrCode,
} from 'lucide-react';
import { useOrder } from '../hooks/useOrder';
import {
  formatRupiah,
  formatLocationDisplay,
  TABLE_AREAS,
  buildTableCode,
  parseTableCode,
} from '../utils/formatters';
import { unlockAudioContext } from '../utils/bellSound';
import '../styles/cart-drawer.css';

export const CartDrawer = ({ isOpen, onClose, onProceedToCheckout }) => {
  const {
    cartItems,
    updateQty,
    removeFromCart,
    clearCart,
    totalItemsCount,
    grandTotalPrice,
    customerName,
    setCustomerName,
    tableNumber,
    setTableNumber,
    notes,
    setNotes,
    showToast,
  } = useOrder();

  const [paymentMethod, setPaymentMethod] = useState('qris');
  const [preferredArea, setPreferredArea] = useState(() => parseTableCode(tableNumber)?.area || 'IN');
  const [touched, setTouched] = useState({
    name: false,
    table: false,
  });

  if (!isOpen) return null;

  const parsedTable = parseTableCode(tableNumber);
  const activeArea = parsedTable?.area || preferredArea;
  const activeNum = parsedTable ? parseInt(parsedTable.number, 10) : null;

  const isNameValid = customerName.trim().length >= 2;
  const isTableValid = tableNumber.trim().length >= 1;
  const isCartValid = cartItems.length > 0;
  const canSubmit = isCartValid && isNameValid && isTableValid;

  const handleSelectArea = (areaCode) => {
    setPreferredArea(areaCode);
    setTableNumber(buildTableCode(areaCode, activeNum || 1));
  };

  const handleStepTableNum = (delta) => {
    const base = activeNum || 1;
    const next = Math.min(99, Math.max(1, base + delta));
    setTableNumber(buildTableCode(activeArea, next));
  };

  const handleNumInputChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 2);
    if (!digits) {
      setTableNumber('');
      return;
    }
    const num = Math.min(99, Math.max(1, parseInt(digits, 10)));
    setTableNumber(buildTableCode(activeArea, num));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({ name: true, table: true });

    if (!isCartValid) {
      showToast('Keranjang belanja Anda masih kosong', 'warning');
      return;
    }

    if (!isNameValid) {
      showToast('Mohon masukkan nama pemesan (minimal 2 karakter)', 'warning');
      return;
    }

    if (!isTableValid) {
      showToast('Mohon pilih area dan nomor meja terlebih dahulu', 'warning');
      return;
    }

    // Auto-unlock Web Audio context on user gesture so incoming bell/ring can sound
    unlockAudioContext();

    const orderPayload = {
      customer_name: customerName.trim(),
      table_number: tableNumber.trim(),
      notes: notes.trim() || null,
      payment_method: paymentMethod,
      total_price: grandTotalPrice,
      items: cartItems.map((item) => ({
        menu_id: item.menuId,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        subtotal: item.subtotal,
      })),
    };

    if (onProceedToCheckout) {
      onProceedToCheckout(orderPayload);
    } else {
      showToast('Pesanan siap diproses!', 'success');
    }
  };

  const handleClear = () => {
    if (window.confirm('Kosongkan semua item di keranjang?')) {
      clearCart();
      showToast('Keranjang telah dikosongkan', 'info');
    }
  };

  return (
    <div className="drawer-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title">
      <div className="drawer-container" onClick={(e) => e.stopPropagation()}>
        {/* Pegangan kecil di tengah atas */}
        <div className="drawer-pull-bar-wrap" aria-hidden="true">
          <div className="drawer-pull-bar" />
        </div>

        {/* Header: Judul Caprasimo, chip meja (.navbar-pill-btn), tombol tutup 44px */}
        <div className="drawer-header">
          <div className="drawer-header-left">
            <h2 id="cart-drawer-title" className="drawer-header-title">Keranjang Pesanan</h2>
          </div>

          <div className="drawer-header-right">
            <span className="navbar-pill-btn drawer-table-chip">
              {formatLocationDisplay(tableNumber)}
            </span>
            <button
              type="button"
              className="drawer-close-btn"
              onClick={onClose}
              aria-label="Tutup keranjang"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Body Nota */}
        <div className="drawer-scroll-body">
          {cartItems.length === 0 ? (
            <div className="cart-drawer-empty">
              <div className="cart-drawer-empty-icon" aria-hidden="true">
                <ShoppingBag size={26} />
              </div>
              <h3 className="cart-drawer-empty-title">Keranjang masih kosong nih</h3>
              <p className="cart-drawer-empty-desc">
                Yuk pilih kopi hangat, camilan, atau gabin eskrim dulu dari daftar menu.
              </p>
              <button type="button" className="btn-hero-primary" onClick={onClose}>
                <span>Lihat menu</span>
              </button>
            </div>
          ) : (
            <>
              {/* Section 1: Daftar Pesanan (Tanpa gambar, dotted leader) */}
              <section aria-label="Daftar Pesanan">
                <div className="drawer-section-header">
                  <h3 className="drawer-section-title">Daftar pesanan</h3>
                  <button
                    type="button"
                    className="btn-clear-cart"
                    onClick={handleClear}
                    title="Kosongkan Keranjang"
                  >
                    Kosongkan
                  </button>
                </div>

                <div className="cart-items-list">
                  {cartItems.map((item) => {
                    const isAtStockLimit = item.quantity >= item.maxStock;
                    return (
                      <div key={item.menuId} className="cart-item-card">
                        {/* Baris atas: nama ........ harga satuan */}
                        <div className="cart-item-leader-row">
                          <span className="cart-item-name">{item.name}</span>
                          <span className="cart-item-dots" aria-hidden="true" />
                          <span className="cart-item-unit-price">{formatRupiah(item.price)}</span>
                        </div>

                        {/* Baris bawah: stepper - qty + & hapus di kiri, subtotal miring di kanan */}
                        <div className="cart-item-bottom-row">
                          <div className="cart-item-controls">
                            <div className="cart-stepper" role="group" aria-label={`Jumlah ${item.name}`}>
                              <button
                                type="button"
                                className="cart-stepper-btn"
                                onClick={() => updateQty(item.menuId, item.quantity - 1)}
                                aria-label={`Kurangi kuantitas ${item.name}`}
                              >
                                <Minus size={13} />
                              </button>
                              <span className="cart-stepper-qty">{item.quantity}</span>
                              <button
                                type="button"
                                className="cart-stepper-btn"
                                onClick={() => updateQty(item.menuId, item.quantity + 1)}
                                disabled={isAtStockLimit}
                                aria-label={`Tambah kuantitas ${item.name}`}
                              >
                                <Plus size={13} />
                              </button>
                            </div>

                            <button
                              type="button"
                              className="btn-remove-item"
                              onClick={() => removeFromCart(item.menuId)}
                              aria-label={`Hapus ${item.name} dari keranjang`}
                              title="Hapus menu"
                            >
                              <Trash2 size={15} />
                            </button>

                            {isAtStockLimit && (
                              <span className="cart-stock-limit-note">Maks. {item.maxStock}</span>
                            )}
                          </div>

                          <span className="price-label cart-item-subtotal-tag">
                            {formatRupiah(item.subtotal)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Section 2: Data Pemesan */}
              <form id="checkout-form" onSubmit={handleSubmit} className="checkout-form-container">
                <h3 className="drawer-section-title drawer-section-title-identity">
                  Data pemesan
                </h3>

                {/* Input Nama Pemesan */}
                <div className="form-group">
                  <div className="form-label-row">
                    <label htmlFor="customer-name-input" className="form-label">
                      Nama pemesan <span className="required-star">*</span>
                    </label>
                  </div>
                  <input
                    id="customer-name-input"
                    type="text"
                    className={`form-input ${touched.name && !isNameValid ? 'input-error' : ''}`}
                    placeholder="Tulis namamu (mis. Budi)"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                    autoComplete="name"
                    required
                  />
                  {touched.name && !isNameValid && (
                    <div className="form-error-msg" role="alert">
                      <AlertCircle size={13} />
                      <span>Nama pemesan wajib diisi (minimal 2 huruf)</span>
                    </div>
                  )}
                </div>

                {/* Pilihan Nomor Meja (Area IN/OUT/LT2 + Stepper Nomor 1-99) */}
                <div className="form-group">
                  <div className="form-label-row">
                    <label className="form-label">
                      Nomor meja <span className="required-star">*</span>
                    </label>
                    <span className="table-badge-tip">Scan QR atau pilih</span>
                  </div>

                  <div className="seating-selector-grid">
                    {TABLE_AREAS.map((area) => {
                      const isSelected = Boolean(parsedTable) && parsedTable.area === area.code;
                      return (
                        <button
                          key={area.code}
                          type="button"
                          className={`seating-choice-card ${isSelected ? 'selected' : ''}`}
                          onClick={() => handleSelectArea(area.code)}
                          aria-pressed={isSelected}
                        >
                          <div className="seating-choice-icon-wrap">
                            {area.code === 'IN' && <Coffee size={17} />}
                            {area.code === 'OUT' && <Trees size={17} />}
                            {area.code === 'LT2' && <Building2 size={17} />}
                          </div>
                          <div className="seating-choice-text">
                            <strong className="seating-choice-title">{area.label}</strong>
                            <span className="seating-choice-desc">{area.code} • {area.desc}</span>
                          </div>
                          {isSelected && (
                            <div className="seating-choice-check" aria-hidden="true">
                              <Check size={12} strokeWidth={3} />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="drawer-table-num-row">
                    <label htmlFor="drawer-table-num-input" className="drawer-table-num-label">
                      Nomor ({activeArea})
                    </label>
                    <div className="drawer-table-stepper">
                      <button
                        type="button"
                        className="cart-stepper-btn"
                        onClick={() => handleStepTableNum(-1)}
                        disabled={(activeNum || 1) <= 1}
                        aria-label="Kurangi nomor meja"
                      >
                        <Minus size={14} />
                      </button>
                      <input
                        id="drawer-table-num-input"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={2}
                        className="drawer-table-num-input"
                        placeholder="01"
                        value={activeNum ? String(activeNum) : ''}
                        onChange={handleNumInputChange}
                        aria-label="Nomor meja"
                      />
                      <button
                        type="button"
                        className="cart-stepper-btn"
                        onClick={() => handleStepTableNum(1)}
                        disabled={(activeNum || 0) >= 99}
                        aria-label="Tambah nomor meja"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  {!isTableValid && (
                    <p className="drawer-table-help-note">
                      Belum ada kode meja — scan QR di meja atau pilih area &amp; nomor di atas.
                    </p>
                  )}

                  {touched.table && !isTableValid && (
                    <div className="form-error-msg" role="alert">
                      <AlertCircle size={13} />
                      <span>Mohon pilih area dan nomor meja terlebih dahulu</span>
                    </div>
                  )}
                </div>

                {/* Pilihan Cara Bayar: QRIS atau Tunai */}
                <div className="form-group">
                  <div className="form-label-row">
                    <label className="form-label">
                      Cara bayar <span className="required-star">*</span>
                    </label>
                    <span className="table-badge-tip">Pilih salah satu</span>
                  </div>

                  <div className="payment-selector-grid">
                    <button
                      type="button"
                      className={`payment-choice-card ${paymentMethod === 'qris' ? 'selected' : ''}`}
                      onClick={() => setPaymentMethod('qris')}
                      aria-pressed={paymentMethod === 'qris'}
                    >
                      <div className="payment-choice-icon-wrap">
                        <QrCode size={17} />
                      </div>
                      <div className="payment-choice-text">
                        <strong className="payment-choice-title">QRIS</strong>
                        <span className="payment-choice-desc">Scan QR dari HP</span>
                      </div>
                      {paymentMethod === 'qris' && (
                        <div className="payment-choice-check" aria-hidden="true">
                          <Check size={12} strokeWidth={3} />
                        </div>
                      )}
                    </button>

                    <button
                      type="button"
                      className={`payment-choice-card ${paymentMethod === 'cash' ? 'selected' : ''}`}
                      onClick={() => setPaymentMethod('cash')}
                      aria-pressed={paymentMethod === 'cash'}
                    >
                      <div className="payment-choice-icon-wrap">
                        <Banknote size={17} />
                      </div>
                      <div className="payment-choice-text">
                        <strong className="payment-choice-title">Tunai</strong>
                        <span className="payment-choice-desc">Bayar langsung di kasir</span>
                      </div>
                      {paymentMethod === 'cash' && (
                        <div className="payment-choice-check" aria-hidden="true">
                          <Check size={12} strokeWidth={3} />
                        </div>
                      )}
                    </button>
                  </div>
                </div>

                {/* Catatan Tambahan */}
                <div className="form-group">
                  <div className="form-label-row">
                    <label htmlFor="order-notes-input" className="form-label">
                      Catatan
                    </label>
                    <span className="form-optional-tag">Opsional</span>
                  </div>
                  <textarea
                    id="order-notes-input"
                    className="form-textarea"
                    placeholder="Mis. gula aren kurangi manis, topping untuk eskrim coklat..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={2}
                  />
                </div>
              </form>

              {/* Pemisah Tepi Sobekan Bergerigi + Total Nota */}
              <div className="drawer-total-receipt-block">
                <div className="drawer-tear-edge" aria-hidden="true" />
                <section className="bill-summary-box" aria-label="Rincian Pembayaran">
                  <div className="bill-row total-row">
                    <span className="bill-total-label">Total ({totalItemsCount} item)</span>
                    <span className="bill-total-value">{formatRupiah(grandTotalPrice)}</span>
                  </div>
                  <p className="bill-info-notice">
                    {paymentMethod === 'qris'
                      ? 'Kode QRIS dan nomor tiket muncul setelah pesanan dikirim.'
                      : 'Setelah kirim, tunjukkan tiket pesanan ke kasir untuk bayar tunai.'}
                  </p>
                </section>
              </div>
            </>
          )}
        </div>

        {/* Sticky Footer CTA: Biru Enamel, Pill, Lebar Penuh */}
        {cartItems.length > 0 && (
          <div className="drawer-footer">
            <button
              type="submit"
              form="checkout-form"
              className="btn-hero-primary btn-checkout-submit"
              disabled={!canSubmit}
              aria-label="Kirim pesanan dan lihat tiket"
            >
              <div className="checkout-btn-left">
                <ShoppingBag size={18} />
                <span>Kirim pesanan</span>
              </div>
              <div className="checkout-btn-right">
                <span>{formatRupiah(grandTotalPrice)}</span>
                <ArrowRight size={18} />
              </div>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
