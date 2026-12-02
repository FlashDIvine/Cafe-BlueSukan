import React, { useState, useEffect, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  X,
  QrCode,
  Download,
  Copy,
  Check,
  Printer,
  Minus,
  Plus,
  Coffee,
  Trees,
  Building2,
  Link2,
} from 'lucide-react';
import { TABLE_AREAS, buildTableCode } from '../utils/formatters';

function clampNum(val, min = 1, max = 99) {
  const n = parseInt(val, 10);
  if (isNaN(n) || n < min) return min;
  if (n > max) return max;
  return n;
}

function drawRoundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export const TableQrModal = ({ isOpen, onClose }) => {
  const [baseUrl, setBaseUrl] = useState(() => {
    if (typeof window !== 'undefined' && window.location?.origin) {
      return window.location.origin.replace(/\/+$/, '');
    }
    return '';
  });
  const [mode, setMode] = useState('single'); // 'single' | 'batch'

  // Mode Satuan (PNG)
  const [singleArea, setSingleArea] = useState('IN');
  const [singleNumInput, setSingleNumInput] = useState('1');
  const [copied, setCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const singleQrWrapRef = useRef(null);

  // Mode Cetak Banyak (A4)
  const [batchArea, setBatchArea] = useState('IN');
  const [startNumInput, setStartNumInput] = useState('1');
  const [endNumInput, setEndNumInput] = useState('10');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const cleanBaseUrl = baseUrl.trim().replace(/\/+$/, '');
  const makeTableUrl = (code) => (cleanBaseUrl ? `${cleanBaseUrl}/?table=${code}` : `/?table=${code}`);

  const singleAreaObj = TABLE_AREAS.find((a) => a.code === singleArea) || TABLE_AREAS[0];
  const singleNum = clampNum(singleNumInput, 1, 99);
  const singleCode = buildTableCode(singleArea, singleNum);
  const singleUrl = makeTableUrl(singleCode);

  const batchAreaObj = TABLE_AREAS.find((a) => a.code === batchArea) || TABLE_AREAS[0];
  const startNum = clampNum(startNumInput, 1, 99);
  const rawEndNum = clampNum(endNumInput, startNum, 99);
  const maxAllowedEnd = Math.min(99, startNum + 29);
  const effectiveEndNum = Math.min(rawEndNum, maxAllowedEnd);
  const isRangeCapped = rawEndNum > maxAllowedEnd;

  const batchItems = [];
  for (let n = startNum; n <= effectiveEndNum; n++) {
    const code = buildTableCode(batchArea, n);
    batchItems.push({
      code,
      url: makeTableUrl(code),
    });
  }

  const handleCopyLink = async () => {
    if (!navigator?.clipboard) return;
    try {
      await navigator.clipboard.writeText(singleUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownloadPng = async () => {
    const svgEl = singleQrWrapRef.current?.querySelector('svg');
    if (!svgEl) return;

    setIsDownloading(true);
    let svgBlobUrl = null;

    try {
      if (document.fonts?.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // Proceed with fallback font if needed
        }
      }

      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(svgEl);
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      svgBlobUrl = URL.createObjectURL(svgBlob);

      const qrImage = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Gagal memuat SVG QR'));
        img.src = svgBlobUrl;
      });

      const W = 900;
      const H = 1260;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      // 1. Kertas hangat --paper
      ctx.fillStyle = '#FBF4E2';
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      drawRoundedRect(ctx, 20, 20, W - 40, H - 40, 44);
      ctx.clip();

      ctx.fillStyle = '#FBF4E2';
      ctx.fillRect(20, 20, W - 40, H - 40);

      // 2. Header biru enamel + garis aksen kuning
      ctx.fillStyle = '#3560AD';
      ctx.fillRect(20, 20, W - 40, 148);
      ctx.fillStyle = '#E6AC3C';
      ctx.fillRect(20, 168, W - 40, 12);

      ctx.fillStyle = '#F7EFDD';
      ctx.font = '400 50px "Caprasimo", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText("Blue'sukan Kopi", W / 2, 96);

      // 3. Kode Meja besar (Caprasimo)
      ctx.fillStyle = '#3A2418';
      ctx.font = '400 120px "Caprasimo", Georgia, serif';
      ctx.fillText(singleCode, W / 2, 272);

      // 4. Pill Area kuning
      const areaLabel = `${singleAreaObj.label} • ${singleAreaObj.desc}`;
      ctx.font = '700 30px "Karla", sans-serif';
      const pillTextW = ctx.measureText(areaLabel).width;
      const pillW = Math.min(W - 120, pillTextW + 64);
      const pillH = 56;
      const pillX = (W - pillW) / 2;
      const pillY = 342;

      drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 28);
      ctx.fillStyle = '#E6AC3C';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#3A2418';
      ctx.stroke();

      ctx.fillStyle = '#3A2418';
      ctx.fillText(areaLabel, W / 2, pillY + pillH / 2 + 1);

      // 5. Wadah Putih QR (#FFFFFF)
      const qrBoxSize = 570;
      const qrBoxX = (W - qrBoxSize) / 2;
      const qrBoxY = 446;

      drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 32);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#3A2418';
      ctx.stroke();

      const qrDrawSize = 500;
      ctx.drawImage(
        qrImage,
        qrBoxX + (qrBoxSize - qrDrawSize) / 2,
        qrBoxY + (qrBoxSize - qrDrawSize) / 2,
        qrDrawSize,
        qrDrawSize
      );

      // 6. Instruksi Scan & URL
      ctx.fillStyle = '#3A2418';
      ctx.font = '700 36px "Karla", sans-serif';
      ctx.fillText('Scan untuk pesan dari meja', W / 2, 1094);

      ctx.fillStyle = '#7A6354';
      ctx.font = '600 22px "Karla", sans-serif';
      const displayUrl = singleUrl.length > 54 ? `${singleUrl.slice(0, 51)}...` : singleUrl;
      ctx.fillText(displayUrl, W / 2, 1152);

      ctx.restore();

      // Border luar stiker
      drawRoundedRect(ctx, 20, 20, W - 40, H - 40, 44);
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#3A2418';
      ctx.stroke();

      const pngUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = `QR-Meja-${singleCode}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      alert(err.message || 'Gagal mengunduh gambar PNG');
    } finally {
      if (svgBlobUrl) URL.revokeObjectURL(svgBlobUrl);
      setIsDownloading(false);
    }
  };

  return (
    <div
      className="modal-overlay table-qr-modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="table-qr-modal-title"
    >
      <div
        className="modal-content-card modal-content-card--wide modal-content-card--flush table-qr-modal-window"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header (disembunyikan saat print) */}
        <div className="cashier-modal-header no-print">
          <div className="cashier-modal-title-group">
            <div className="sales-header-icon" aria-hidden="true">
              <QrCode size={18} />
            </div>
            <div>
              <h2 id="table-qr-modal-title" className="cashier-modal-title">
                Generator &amp; Cetak QR Meja
              </h2>
              <span className="cashier-modal-subtitle">
                Buat stiker QR (?table=...) satuan PNG atau cetak massal A4
              </span>
            </div>
          </div>
          <button
            type="button"
            className="cashier-modal-close-btn"
            onClick={onClose}
            aria-label="Tutup modal QR meja"
          >
            <X size={18} />
          </button>
        </div>

        <div className="table-qr-body">
          {/* Alamat Web (Base URL) */}
          <div className="table-qr-controls no-print">
            <div className="form-group">
              <label htmlFor="table-qr-base-url" className="form-label table-qr-base-label">
                <Link2 size={14} aria-hidden="true" />
                <span>Alamat Web (Base URL)</span>
              </label>
              <input
                id="table-qr-base-url"
                type="url"
                className="form-input"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="https://cafe-bluesukan.vercel.app"
              />
            </div>

            {/* 2 Mode Tabs */}
            <div className="table-qr-tabs" role="tablist" aria-label="Mode QR Meja">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'single'}
                className={`table-qr-tab-btn ${mode === 'single' ? 'active' : ''}`}
                onClick={() => setMode('single')}
              >
                <Download size={15} aria-hidden="true" />
                <span>Satuan (PNG)</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'batch'}
                className={`table-qr-tab-btn ${mode === 'batch' ? 'active' : ''}`}
                onClick={() => setMode('batch')}
              >
                <Printer size={15} aria-hidden="true" />
                <span>Cetak Banyak (A4)</span>
              </button>
            </div>
          </div>

          {mode === 'single' ? (
            /* ─── MODE SATUAN (PNG) ────────────────────────────────────── */
            <div className="table-qr-single-view">
              <div className="table-qr-controls no-print">
                <div className="table-qr-area-row">
                  {TABLE_AREAS.map((area) => {
                    const isSelected = singleArea === area.code;
                    return (
                      <button
                        key={area.code}
                        type="button"
                        className={`table-qr-area-btn ${isSelected ? 'selected' : ''}`}
                        onClick={() => setSingleArea(area.code)}
                        aria-pressed={isSelected}
                      >
                        {area.code === 'IN' && <Coffee size={15} aria-hidden="true" />}
                        {area.code === 'OUT' && <Trees size={15} aria-hidden="true" />}
                        {area.code === 'LT2' && <Building2 size={15} aria-hidden="true" />}
                        <span>{area.label} ({area.code})</span>
                      </button>
                    );
                  })}
                </div>

                <div className="table-qr-num-row">
                  <label htmlFor="single-qr-num" className="table-qr-num-label">
                    Nomor Meja (1–99)
                  </label>
                  <div className="cart-stepper">
                    <button
                      type="button"
                      className="cart-stepper-btn"
                      onClick={() => setSingleNumInput(String(Math.max(1, singleNum - 1)))}
                      disabled={singleNum <= 1}
                      aria-label="Kurangi nomor meja"
                    >
                      <Minus size={15} />
                    </button>
                    <input
                      id="single-qr-num"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={2}
                      className="table-qr-num-input"
                      value={singleNumInput}
                      onChange={(e) => setSingleNumInput(e.target.value.replace(/\D/g, '').slice(0, 2))}
                      onBlur={() => setSingleNumInput(String(clampNum(singleNumInput, 1, 99)))}
                      aria-label="Nomor meja satuan"
                    />
                    <button
                      type="button"
                      className="cart-stepper-btn"
                      onClick={() => setSingleNumInput(String(Math.min(99, singleNum + 1)))}
                      disabled={singleNum >= 99}
                      aria-label="Tambah nomor meja"
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Preview Kartu Stiker Meja Vintage */}
              <div className="table-qr-single-preview-wrap">
                <div className="table-qr-sticker table-qr-sticker--single">
                  <div className="table-qr-sticker-head">
                    <span>Blue&rsquo;sukan Kopi</span>
                  </div>
                  <div className="table-qr-sticker-body">
                    <strong className="table-qr-sticker-code">{singleCode}</strong>
                    <span className="table-qr-sticker-area">{singleAreaObj.desc}</span>
                    <div className="table-qr-sticker-qr-frame" ref={singleQrWrapRef}>
                      <QRCodeSVG
                        value={singleUrl}
                        size={192}
                        level="M"
                        marginSize={2}
                        fgColor="#3A2418"
                        bgColor="#FFFFFF"
                      />
                    </div>
                    <p className="table-qr-sticker-foot">Scan untuk pesan dari meja</p>
                  </div>
                </div>

                <p className="table-qr-url-preview no-print">{singleUrl}</p>

                <div className="table-qr-single-actions no-print">
                  <button
                    type="button"
                    className="btn-primary table-qr-download-btn"
                    onClick={handleDownloadPng}
                    disabled={isDownloading}
                  >
                    <Download size={16} aria-hidden="true" />
                    <span>{isDownloading ? 'Membuat PNG...' : `Download PNG (${singleCode})`}</span>
                  </button>
                  <button
                    type="button"
                    className="btn-secondary table-qr-copy-btn"
                    onClick={handleCopyLink}
                  >
                    {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                    <span>{copied ? 'Link tersalin!' : 'Salin Link'}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* ─── MODE CETAK BANYAK (A4) ───────────────────────────────── */
            <div className="table-qr-batch-view">
              <div className="table-qr-controls no-print">
                <div className="table-qr-area-row">
                  {TABLE_AREAS.map((area) => {
                    const isSelected = batchArea === area.code;
                    return (
                      <button
                        key={area.code}
                        type="button"
                        className={`table-qr-area-btn ${isSelected ? 'selected' : ''}`}
                        onClick={() => setBatchArea(area.code)}
                        aria-pressed={isSelected}
                      >
                        {area.code === 'IN' && <Coffee size={15} aria-hidden="true" />}
                        {area.code === 'OUT' && <Trees size={15} aria-hidden="true" />}
                        {area.code === 'LT2' && <Building2 size={15} aria-hidden="true" />}
                        <span>{area.label} ({area.code})</span>
                      </button>
                    );
                  })}
                </div>

                <div className="table-qr-range-row">
                  <div className="form-group table-qr-range-field">
                    <label htmlFor="batch-start-num" className="form-label">Nomor Awal</label>
                    <input
                      id="batch-start-num"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={2}
                      className="form-input"
                      value={startNumInput}
                      onChange={(e) => setStartNumInput(e.target.value.replace(/\D/g, '').slice(0, 2))}
                      onBlur={() => setStartNumInput(String(clampNum(startNumInput, 1, 99)))}
                    />
                  </div>
                  <div className="form-group table-qr-range-field">
                    <label htmlFor="batch-end-num" className="form-label">Nomor Akhir</label>
                    <input
                      id="batch-end-num"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={2}
                      className="form-input"
                      value={endNumInput}
                      onChange={(e) => setEndNumInput(e.target.value.replace(/\D/g, '').slice(0, 2))}
                      onBlur={() => setEndNumInput(String(clampNum(endNumInput, startNum, 99)))}
                    />
                  </div>
                  <button
                    type="button"
                    className="btn-primary table-qr-print-btn"
                    onClick={() => window.print()}
                  >
                    <Printer size={16} aria-hidden="true" />
                    <span>Cetak / Simpan PDF ({batchItems.length} stiker)</span>
                  </button>
                </div>

                {isRangeCapped && (
                  <p className="table-qr-cap-note">
                    Maksimal 30 meja sekali cetak (ditampilkan {startNum}–{effectiveEndNum}).
                  </p>
                )}
              </div>

              {/* Grid Stiker Siap Cetak A4 */}
              <div className="table-qr-batch-grid">
                {batchItems.map((item) => (
                  <div key={item.code} className="table-qr-sticker">
                    <div className="table-qr-sticker-head">
                      <span>Blue&rsquo;sukan Kopi</span>
                    </div>
                    <div className="table-qr-sticker-body">
                      <strong className="table-qr-sticker-code">{item.code}</strong>
                      <span className="table-qr-sticker-area">{batchAreaObj.desc}</span>
                      <div className="table-qr-sticker-qr-frame">
                        <QRCodeSVG
                          value={item.url}
                          size={140}
                          level="M"
                          marginSize={2}
                          fgColor="#3A2418"
                          bgColor="#FFFFFF"
                        />
                      </div>
                      <p className="table-qr-sticker-foot">Scan untuk pesan dari meja</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="cashier-modal-footer no-print">
          <button
            type="button"
            className="btn-secondary btn-modal-close-full"
            onClick={onClose}
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
