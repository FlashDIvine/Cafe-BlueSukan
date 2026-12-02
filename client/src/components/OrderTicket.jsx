import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X } from 'lucide-react';
import { formatRupiah, formatLocationDisplay } from '../utils/formatters';
import {
  fetchOrderByCodeApi,
  fetchQrisSettingsApi,
  confirmQrisPaymentApi,
  cancelOrderApi,
} from '../services/api';
import '../styles/order-ticket.css';

const QRIS_STEPS = [
  { key: 'waiting_payment', label: 'Bayar' },
  { key: 'waiting_qris_verification', label: 'Cek kasir' },
  { key: 'paid_processing', label: 'Dibuat' },
  { key: 'completed', label: 'Siap' },
];

const CASH_STEPS = [
  { key: 'waiting_payment', label: 'Bayar' },
  { key: 'paid_processing', label: 'Dibuat' },
  { key: 'completed', label: 'Siap' },
];

export const OrderTicket = ({ order, onBackToMenu, onGoHome, onClose, onCancelOrder, onOrderUpdate }) => {
  const [localOrder, setLocalOrder] = useState(order);
  const [currentStatus, setCurrentStatus] = useState(order?.status || 'waiting_payment');
  const [countdown, setCountdown] = useState(null);
  const [isCountdownCancelled, setIsCountdownCancelled] = useState(false);
  const [qrisSettings, setQrisSettings] = useState(null);
  const [isConfirmingQris, setIsConfirmingQris] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  // Fetch Merchant QRIS settings
  useEffect(() => {
    let isMounted = true;
    fetchQrisSettingsApi()
      .then((data) => {
        if (isMounted && data) {
          setQrisSettings(data);
        }
      })
      .catch((err) => {
        console.error('Failed to load QRIS info:', err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Sync internal state when order prop changes (via SSE / parent refetch)
  useEffect(() => {
    if (order) {
      setLocalOrder(order);
      if (order.status && order.status !== currentStatus) {
        setCurrentStatus(order.status);
      }
    }
  }, [order]);

  // Fallback polling interval (every 15 seconds to fetch complete order as fallback to SSE)
  useEffect(() => {
    if (!order?.order_code || currentStatus === 'completed' || currentStatus === 'cancelled') {
      return;
    }

    const intervalId = setInterval(async () => {
      try {
        const freshOrder = await fetchOrderByCodeApi(order.order_code);
        if (freshOrder) {
          setLocalOrder(freshOrder);
          if (freshOrder.status && freshOrder.status !== currentStatus) {
            setCurrentStatus(freshOrder.status);
          }
          if (onOrderUpdate) {
            onOrderUpdate(freshOrder);
          }
        }
      } catch (err) {
        console.warn('Fallback polling order fetch failed:', err);
      }
    }, 15000);

    return () => clearInterval(intervalId);
  }, [order?.order_code, currentStatus, onOrderUpdate]);

  // Optional post-order countdown redirect when order is completed
  useEffect(() => {
    if (currentStatus === 'completed' && !isCountdownCancelled && countdown === null) {
      setCountdown(5);
    }
  }, [currentStatus, isCountdownCancelled, countdown]);

  useEffect(() => {
    if (countdown === null || isCountdownCancelled) return;

    if (countdown <= 0) {
      if (onGoHome) onGoHome();
      return;
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, isCountdownCancelled, onGoHome]);

  const isCanCancel = currentStatus === 'waiting_payment' || currentStatus === 'waiting_qris_verification';

  const handleConfirmQrisPayment = async () => {
    const code = (localOrder || order)?.order_code;
    if (!code) return;
    try {
      setIsConfirmingQris(true);
      await confirmQrisPaymentApi(code);
      setCurrentStatus('waiting_qris_verification');
    } catch (err) {
      alert(err.message || 'Gagal mengirim konfirmasi QRIS');
    } finally {
      setIsConfirmingQris(false);
    }
  };

  const handleCancelOrder = async () => {
    const currentActive = localOrder || order;
    if (!currentActive) return;
    const confirmMsg = `Yakin ingin membatalkan pesanan ${currentActive.order_code}?\n\nPesanan belum dikonfirmasi kasir dan tindakan ini tidak dapat diurungkan.`;
    if (!window.confirm(confirmMsg)) return;

    try {
      setIsCancelling(true);
      const identifier = currentActive.order_code || currentActive.id;
      const cancelled = await cancelOrderApi(identifier, true);
      setCurrentStatus('cancelled');
      if (onCancelOrder) {
        onCancelOrder(cancelled || { ...currentActive, status: 'cancelled' });
      }
    } catch (err) {
      alert(err.message || 'Gagal membatalkan pesanan');
    } finally {
      setIsCancelling(false);
    }
  };

  const activeData = localOrder || order;
  const isQrisOrder = activeData?.payment_method === 'qris';

  // Status badge & copy — sesuai status nyata di kode
  const getStatusPresentation = () => {
    switch (currentStatus) {
      case 'paid_processing':
        return {
          label: 'Sedang dibuat',
          desc: 'Pembayaran sudah dikonfirmasi kasir, pesananmu lagi dibuat.',
          className: 'badge-processing',
        };
      case 'completed':
        return {
          label: 'Siap diambil',
          desc: 'Pesananmu sudah jadi! Silakan ambil atau tunggu diantar.',
          className: 'badge-completed',
        };
      case 'cancelled':
        return {
          label: 'Dibatalkan',
          desc: 'Pesanan ini telah dibatalkan.',
          className: 'badge-cancelled',
        };
      case 'waiting_qris_verification':
        return {
          label: 'Menunggu konfirmasi kasir',
          desc: 'Menunggu kasir mengecek pembayaran QRIS. Pesanan baru mulai dibuat setelah kasir mengonfirmasi pembayaran.',
          className: 'badge-waiting-qris',
        };
      case 'waiting_payment':
      default:
        return {
          label: 'Belum bayar',
          desc: isQrisOrder
            ? 'Scan QRIS di bawah, bayar sesuai total, lalu tekan "Sudah bayar".'
            : 'Bayar langsung di kasir. Pesanan baru mulai dibuat setelah dibayar.',
          className: 'badge-waiting',
        };
    }
  };

  const statusInfo = getStatusPresentation();
  const displayCode = activeData?.order_code?.startsWith('#')
    ? activeData.order_code
    : '#' + (activeData?.order_code || 'BC-100');

  const steps = isQrisOrder ? QRIS_STEPS : CASH_STEPS;
  const activeStepIndex = steps.findIndex((s) => s.key === currentStatus);

  // Value encoded in the QR code for cashier scanning
  const qrPayload = JSON.stringify({
    order_code: activeData?.order_code,
    table: activeData?.table_number,
    total: activeData?.total_price,
    time: activeData?.created_at,
  });

  const handleClose = onClose || onGoHome || onBackToMenu;

  return (
    <div className="nota-warung-container">
      {/* 1. Header kecil "Tiket pesanan" & tombol tutup 44px */}
      <header className="nota-header">
        <span id="ticket-modal-title" className="nota-header-title">
          Tiket pesanan
        </span>
        {handleClose && (
          <button
            type="button"
            className="nota-close-btn"
            onClick={handleClose}
            aria-label="Tutup tiket pesanan"
          >
            <X size={18} />
          </button>
        )}
      </header>

      {/* 2. Kode pesanan besar dalam kotak berbingkai miring -2deg & nomor meja */}
      <div className="nota-code-section">
        <div className="nota-code-stamp">
          <h1 className="nota-order-code">{displayCode}</h1>
        </div>
        <div className="nota-table-row">
          <span className="navbar-pill-btn nota-table-pill">
            Meja {formatLocationDisplay(activeData?.table_number)}
          </span>
          <span className="nota-customer-name">
            {activeData?.customer_name || 'Pelanggan'}
          </span>
        </div>
      </div>

      {/* 3. Penanda langkah status (titik + garis) */}
      <section className="nota-status-section" aria-label="Status Pesanan">
        {currentStatus !== 'cancelled' ? (
          <ol className="nota-stepper" aria-label="Tahapan pesanan">
            {steps.map((step, idx) => {
              const isCompleted =
                currentStatus === 'completed'
                  ? idx < steps.length
                  : activeStepIndex > idx;
              const isActive =
                currentStatus !== 'completed' && activeStepIndex === idx;

              return (
                <li
                  key={step.key}
                  className={`nota-step-item ${isCompleted ? 'is-done' : ''} ${
                    isActive ? 'is-active' : ''
                  }`}
                >
                  <div className="nota-step-track">
                    {idx > 0 && (
                      <span
                        className={`nota-step-line ${
                          idx <= activeStepIndex || currentStatus === 'completed'
                            ? 'is-done'
                            : ''
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <span className="nota-step-dot" aria-hidden="true" />
                    {idx < steps.length - 1 && (
                      <span
                        className={`nota-step-line ${
                          idx < activeStepIndex || currentStatus === 'completed'
                            ? 'is-done'
                            : ''
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <span className="nota-step-label">{step.label}</span>
                </li>
              );
            })}
          </ol>
        ) : null}

        <div className={`nota-status-summary ${statusInfo.className}`}>
          <span className="nota-status-pill-text">{statusInfo.label}</span>
          <p className="nota-status-desc">{statusInfo.desc}</p>
        </div>
      </section>

      {activeData?.notes && (
        <div className="nota-notes-box">
          <span className="nota-notes-label">Catatan:</span> {activeData.notes}
        </div>
      )}

      {/* 4. Daftar pesanan: "2x nama ........ subtotal" + Total besar */}
      <section className="nota-items-section" aria-label="Daftar Pesanan">
        <div className="nota-items-list">
          {activeData?.items?.map((item, idx) => (
            <div key={idx} className="nota-item-row">
              <span className="nota-item-name">
                {item.quantity}x {item.name}
              </span>
              <span className="nota-dots" aria-hidden="true" />
              <span className="nota-item-price">
                {formatRupiah(item.subtotal || item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="nota-total-row">
          <span className="nota-total-label">Total</span>
          <span className="nota-dots" aria-hidden="true" />
          <span className="nota-total-val">{formatRupiah(activeData?.total_price || 0)}</span>
        </div>
      </section>

      {/* 5. Garis sobekan putus-putus dengan lubang setengah lingkaran di kiri-kanan */}
      <div className="nota-tear-line" aria-hidden="true">
        <span className="tear-cutout-left" />
        <span className="tear-dashed-line" />
        <span className="tear-cutout-right" />
      </div>

      {/* 6. QR tiket untuk kasir */}
      <div className="nota-qr-section">
        <div className="nota-qr-frame">
          <QRCodeSVG
            value={qrPayload}
            size={136}
            level="M"
            fgColor="#3A2418"
            bgColor="#FFFFFF"
          />
        </div>
        <p className="nota-qr-hint">Tunjukkan QR ini ke kasir.</p>
      </div>

      {/* 7. Bagian bayar QRIS (dalam bingkai putih bersudut membulat) */}
      {isQrisOrder && (
        <div className="nota-payment-box">
          <h2 className="nota-payment-title">Bayar pakai QRIS</h2>
          <ol className="nota-steps-list">
            <li>Scan kode QR di bawah dari aplikasi bank atau e-wallet.</li>
            <li>Pastikan nominal pas: <strong>{formatRupiah(activeData?.total_price || 0)}</strong>.</li>
            <li>Setelah transfer berhasil, tekan <strong>&ldquo;Sudah bayar&rdquo;</strong>.</li>
          </ol>

          <div className="nota-qris-white-frame">
            {qrisSettings?.qris_image ? (
              <div className="nota-merchant-qris-wrap">
                <img
                  src={qrisSettings.qris_image}
                  alt="Kode QR QRIS Toko"
                  className="nota-merchant-qris-img"
                  loading="lazy"
                />
                <span className="nota-merchant-name">
                  {qrisSettings.qris_merchant_name || "Angkringan Blue'sukan Kopi"}
                </span>
              </div>
            ) : (
              <p className="nota-qris-empty">
                Gambar QRIS belum tersedia. Tunjukkan tiket {displayCode} ke kasir.
              </p>
            )}
          </div>

          {/* Kotak Salin Kode */}
          <div className="nota-copy-code-box">
            <span className="nota-copy-label">Kode: <strong>{displayCode}</strong></span>
            <button
              type="button"
              className="btn-copy-code"
              onClick={() => {
                if (navigator?.clipboard) {
                  navigator.clipboard.writeText(activeData?.order_code || '');
                  alert(`Kode ${displayCode} disalin!`);
                }
              }}
            >
              Salin kode
            </button>
          </div>

          {/* Tombol Sudah bayar (hanya saat waiting_payment) */}
          {currentStatus === 'waiting_payment' && (
            <button
              type="button"
              className="btn-sudah-bayar"
              onClick={handleConfirmQrisPayment}
              disabled={isConfirmingQris}
            >
              {isConfirmingQris ? 'Mengirim konfirmasi...' : 'Sudah bayar'}
            </button>
          )}

          {/* Pesan setelah pelanggan klik "Sudah bayar" */}
          {currentStatus === 'waiting_qris_verification' && (
            <div className="nota-waiting-qris-box" role="status">
              <strong>Menunggu konfirmasi kasir.</strong>
              <span>Pesanan baru mulai dibuat setelah kasir mengonfirmasi pembayaranmu.</span>
            </div>
          )}
        </div>
      )}

      {/* 8. Bagian bayar tunai */}
      {!isQrisOrder && (
        <div className="nota-cash-section">
          <p className="nota-cash-instruction">
            Bayar tunai di kasir. Sebutkan kode <strong>{displayCode}</strong> atau tunjukkan layar ini.
          </p>
        </div>
      )}

      {/* Countdown ketika selesai */}
      {countdown !== null && !isCountdownCancelled && (
        <div className="nota-countdown-box">
          <span>Menutup tiket dalam {countdown} detik</span>
          <button type="button" onClick={() => setIsCountdownCancelled(true)}>
            Tetap di sini
          </button>
        </div>
      )}

      {/* 9. Tombol aksi bawah */}
      <div className="nota-bottom-actions">
        <button
          type="button"
          className="btn-hero-primary btn-nota-home"
          onClick={onGoHome || onBackToMenu}
        >
          Kembali ke beranda
        </button>

        <button
          type="button"
          className="btn-all-menus btn-nota-menu"
          onClick={onBackToMenu}
        >
          Kembali ke Menu
        </button>

        {isCanCancel && (
          <button
            type="button"
            className="btn-nota-cancel"
            onClick={handleCancelOrder}
            disabled={isCancelling}
          >
            {isCancelling ? 'Membatalkan...' : 'Batalkan pesanan'}
          </button>
        )}
      </div>
    </div>
  );
};
