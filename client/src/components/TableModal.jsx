import React, { useState, useEffect } from 'react';
import { X, MapPin, Coffee, Trees, Building2, Minus, Plus } from 'lucide-react';
import { useOrder } from '../hooks/useOrder';
import {
  TABLE_AREAS,
  buildTableCode,
  parseTableCode,
  formatLocationDisplay,
} from '../utils/formatters';
import '../styles/modal.css';

function clampTableNum(val) {
  const n = parseInt(val, 10);
  if (isNaN(n) || n < 1) return 1;
  if (n > 99) return 99;
  return n;
}

export const TableModal = ({ isOpen, onClose }) => {
  const { tableNumber, setTableNumber, showToast } = useOrder();

  const initialParsed = parseTableCode(tableNumber);
  const [selectedArea, setSelectedArea] = useState(initialParsed?.area || 'IN');
  const [tableNumInput, setTableNumInput] = useState(
    initialParsed ? String(parseInt(initialParsed.number, 10)) : '1'
  );
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);

  // Pre-fill area & nomor dari parseTableCode(tableNumber) setiap kali modal dibuka
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      const parsed = parseTableCode(tableNumber);
      setSelectedArea(parsed?.area || 'IN');
      setTableNumInput(parsed ? String(parseInt(parsed.number, 10)) : '1');
    }
  }

  // Tutup modal dengan tombol Escape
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

  const validNum = clampTableNum(tableNumInput);
  const previewCode = buildTableCode(selectedArea, validNum);

  const handleStep = (delta) => {
    const next = Math.min(99, Math.max(1, validNum + delta));
    setTableNumInput(String(next));
  };

  const handleInputChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 2);
    setTableNumInput(digits);
  };

  const handleInputBlur = () => {
    setTableNumInput(String(clampTableNum(tableNumInput)));
  };

  const handleSave = (e) => {
    e.preventDefault();
    const code = buildTableCode(selectedArea, clampTableNum(tableNumInput));
    setTableNumber(code);
    showToast(`Meja diubah ke ${formatLocationDisplay(code)}`, 'success');
    onClose();
  };

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="table-modal-title"
    >
      <div className="modal-content-card table-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <MapPin size={18} className="modal-title-icon" aria-hidden="true" />
            <h2 id="table-modal-title" className="modal-title">Pilih Nomor Meja</h2>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave}>
          <div className="modal-body">
            {/* Langkah 1: Pilih Area */}
            <div className="table-picker-step">
              <span className="table-step-label">1. Pilih Area</span>
              <div className="table-area-grid">
                {TABLE_AREAS.map((area) => {
                  const isSelected = selectedArea === area.code;
                  return (
                    <button
                      key={area.code}
                      type="button"
                      className={`table-area-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => setSelectedArea(area.code)}
                      aria-pressed={isSelected}
                    >
                      <div className="table-area-icon-wrap" aria-hidden="true">
                        {area.code === 'IN' && <Coffee size={17} />}
                        {area.code === 'OUT' && <Trees size={17} />}
                        {area.code === 'LT2' && <Building2 size={17} />}
                      </div>
                      <strong className="table-area-title">{area.label}</strong>
                      <span className="table-area-code">{area.code}</span>
                      <span className="table-area-desc">{area.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Langkah 2: Pilih Nomor Meja */}
            <div className="table-picker-step">
              <label htmlFor="modal-table-number-input" className="table-step-label">
                2. Nomor Meja (1–99)
              </label>
              <div className="table-num-stepper">
                <button
                  type="button"
                  className="table-num-btn"
                  onClick={() => handleStep(-1)}
                  disabled={validNum <= 1}
                  aria-label="Kurangi nomor meja"
                >
                  <Minus size={18} />
                </button>
                <input
                  id="modal-table-number-input"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={2}
                  className="table-num-input"
                  value={tableNumInput}
                  onChange={handleInputChange}
                  onBlur={handleInputBlur}
                  aria-label="Nomor meja"
                />
                <button
                  type="button"
                  className="table-num-btn"
                  onClick={() => handleStep(1)}
                  disabled={validNum >= 99}
                  aria-label="Tambah nomor meja"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>

            {/* Langkah 3: Preview Kode Meja & Catatan */}
            <div className="table-preview-box">
              <span className="table-preview-caption">Kode meja terpilih</span>
              <strong className="table-preview-code">{formatLocationDisplay(previewCode)}</strong>
              <p className="table-preview-note">
                Sudah di meja? Scan QR di meja atau pilih kode mejamu.
              </p>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn-primary">
              Simpan Meja
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
