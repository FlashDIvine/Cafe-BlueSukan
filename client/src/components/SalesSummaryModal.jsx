import React, { useState, useEffect, useCallback } from 'react';
import {
  TrendingUp,
  X,
  Calendar,
  Award,
  CreditCard,
  QrCode,
  Banknote,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { formatRupiah } from '../utils/formatters';
import { fetchDailySalesSummaryApi } from '../services/api';

export const SalesSummaryModal = ({ isOpen, onClose }) => {
  const getTodayDateStr = () => {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  };

  const [selectedDate, setSelectedDate] = useState(getTodayDateStr);
  const [summaryData, setSummaryData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const loadSummary = useCallback(async (date) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await fetchDailySalesSummaryApi(date);
      setSummaryData(data);
    } catch (err) {
      console.error('Failed to load daily sales summary:', err);
      setErrorMessage(err.message || 'Gagal memuat ringkasan penjualan harian');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      loadSummary(selectedDate);
    }
  }, [isOpen, selectedDate, loadSummary]);

  // Handle escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalRevenue = summaryData?.total_revenue || 0;
  const cashAmount = summaryData?.payment_breakdown?.Cash || 0;
  const qrisAmount = summaryData?.payment_breakdown?.QRIS || 0;
  const debitAmount = summaryData?.payment_breakdown?.Debit || 0;

  const cashPct = totalRevenue > 0 ? Math.round((cashAmount / totalRevenue) * 100) : 0;
  const qrisPct = totalRevenue > 0 ? Math.round((qrisAmount / totalRevenue) * 100) : 0;
  const debitPct = totalRevenue > 0 ? Math.round((debitAmount / totalRevenue) * 100) : 0;

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="sales-summary-title">
      <div
        className="modal-content-card modal-content-card--wide modal-content-card--flush"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="cashier-modal-header">
          <div className="cashier-modal-title-group">
            <div className="sales-header-icon" aria-hidden="true">
              <TrendingUp size={20} strokeWidth={2.4} />
            </div>
            <div>
              <h2 id="sales-summary-title" className="cashier-modal-title">
                Laporan Penjualan Harian
              </h2>
              <span className="cashier-modal-subtitle">
                Omzet, metode bayar, dan menu terlaris
              </span>
            </div>
          </div>

          <div className="cashier-modal-header-actions">
            <button
              type="button"
              onClick={() => loadSummary(selectedDate)}
              className="cashier-modal-close-btn"
              title="Perbarui Data"
              aria-label="Perbarui data laporan"
            >
              <RefreshCw size={17} className={isLoading ? 'animate-spin' : ''} />
            </button>
            <button
              type="button"
              className="cashier-modal-close-btn"
              onClick={onClose}
              aria-label="Tutup modal"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Date Filter Bar */}
        <div className="sales-date-bar">
          <div className="sales-date-label">
            <Calendar size={15} aria-hidden="true" />
            <span>Pilih Tanggal Laporan:</span>
          </div>
          <div className="sales-date-controls">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="sales-date-input"
              aria-label="Tanggal laporan"
            />
            {selectedDate !== getTodayDateStr() && (
              <button
                type="button"
                onClick={() => setSelectedDate(getTodayDateStr())}
                className="sales-today-btn"
              >
                Hari Ini
              </button>
            )}
          </div>
        </div>

        {/* Modal Body */}
        <div className="sales-summary-body">
          {isLoading && !summaryData ? (
            <div className="sales-state-box">
              <div className="sales-spinner" />
              <span>Memuat data ringkasan harian...</span>
            </div>
          ) : errorMessage ? (
            <div className="sales-error-box">
              <AlertCircle size={28} />
              <p className="sales-error-text">{errorMessage}</p>
              <button
                type="button"
                onClick={() => loadSummary(selectedDate)}
                className="btn-primary"
              >
                Coba Lagi
              </button>
            </div>
          ) : (
            <>
              {/* 3 Key Metric Cards */}
              <div className="sales-metrics-grid">
                {/* 1. Total Omzet */}
                <div className="sales-metric-card omzet">
                  <span className="sales-metric-label">Total Omzet</span>
                  <span className="sales-metric-val">{formatRupiah(totalRevenue)}</span>
                  <span className="sales-metric-sub">Pesanan terkonfirmasi &amp; selesai</span>
                </div>

                {/* 2. Total Transaksi */}
                <div className="sales-metric-card orders">
                  <span className="sales-metric-label">Total Transaksi</span>
                  <span className="sales-metric-val">{summaryData?.total_orders || 0}</span>
                  <span className="sales-metric-sub">Pesanan terlayani</span>
                </div>

                {/* 3. Average Order Value (AOV) */}
                <div className="sales-metric-card aov">
                  <span className="sales-metric-label">Rata-rata Order</span>
                  <span className="sales-metric-val">
                    {formatRupiah(summaryData?.average_order_value || 0)}
                  </span>
                  <span className="sales-metric-sub">Average Order Value (AOV)</span>
                </div>
              </div>

              {/* Payment Methods Breakdown */}
              <div className="sales-section-card">
                <div className="sales-section-header">
                  <h3 className="sales-section-title">Distribusi Metode Pembayaran</h3>
                  <span className="sales-section-caption">Proporsi Omzet</span>
                </div>

                {/* Segmented Bar */}
                <div className="sales-progress-track">
                  {cashPct > 0 && (
                    <div
                      className="sales-progress-seg cash"
                      style={{ width: `${cashPct}%` }}
                      title={`Cash: ${cashPct}%`}
                    />
                  )}
                  {qrisPct > 0 && (
                    <div
                      className="sales-progress-seg qris"
                      style={{ width: `${qrisPct}%` }}
                      title={`QRIS: ${qrisPct}%`}
                    />
                  )}
                  {debitPct > 0 && (
                    <div
                      className="sales-progress-seg debit"
                      style={{ width: `${debitPct}%` }}
                      title={`Debit: ${debitPct}%`}
                    />
                  )}
                </div>

                {/* 3 Detail Columns */}
                <div className="sales-payment-grid">
                  {/* Cash */}
                  <div className="sales-pay-card cash">
                    <div className="sales-pay-card-head">
                      <Banknote size={14} aria-hidden="true" />
                      <span>Cash</span>
                      <span className="sales-pay-pct">({cashPct}%)</span>
                    </div>
                    <span className="sales-pay-amount">{formatRupiah(cashAmount)}</span>
                  </div>

                  {/* QRIS */}
                  <div className="sales-pay-card qris">
                    <div className="sales-pay-card-head">
                      <QrCode size={14} aria-hidden="true" />
                      <span>QRIS</span>
                      <span className="sales-pay-pct">({qrisPct}%)</span>
                    </div>
                    <span className="sales-pay-amount">{formatRupiah(qrisAmount)}</span>
                  </div>

                  {/* Debit */}
                  <div className="sales-pay-card debit">
                    <div className="sales-pay-card-head">
                      <CreditCard size={14} aria-hidden="true" />
                      <span>Debit</span>
                      <span className="sales-pay-pct">({debitPct}%)</span>
                    </div>
                    <span className="sales-pay-amount">{formatRupiah(debitAmount)}</span>
                  </div>
                </div>
              </div>

              {/* Top 5 Best Sellers */}
              <div className="sales-section-card">
                <div className="sales-section-title-wrap">
                  <Award size={17} aria-hidden="true" />
                  <h3 className="sales-section-title">5 Menu Terlaris Hari Ini</h3>
                </div>

                {summaryData?.top_items?.length > 0 ? (
                  <div className="sales-top-list">
                    {summaryData.top_items.map((item, index) => {
                      const rankClass =
                        index === 0 ? 'rank-1' : index === 1 ? 'rank-2' : index === 2 ? 'rank-3' : '';

                      return (
                        <div key={item.name + index} className="sales-top-row">
                          <div className="sales-top-left">
                            <div className={`sales-rank-badge ${rankClass}`}>
                              #{index + 1}
                            </div>
                            <span className="sales-top-name">{item.name}</span>
                          </div>

                          <div className="sales-top-right">
                            <span className="sales-qty-pill">{item.qty} porsi</span>
                            <span className="sales-rev-val">{formatRupiah(item.revenue)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="sales-empty-box">
                    Belum ada menu yang terjual pada tanggal ini.
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="cashier-modal-footer">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary btn-modal-close-full"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

