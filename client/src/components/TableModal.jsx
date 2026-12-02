import React, { useState, useEffect } from 'react';
import { X, MapPin, Coffee, Trees, Building2, Check } from 'lucide-react';
import { useOrder } from '../hooks/useOrder';
import { SEATING_AREAS } from '../utils/formatters';
import '../styles/modal.css';

export const TableModal = ({ isOpen, onClose }) => {
  const { tableNumber, setTableNumber, showToast } = useOrder();
  const [selectedArea, setSelectedArea] = useState(tableNumber || 'Indoor');
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);

  // Sinkronkan selectedArea dengan tableNumber setiap kali modal dibuka
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setSelectedArea(tableNumber || 'Indoor');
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

  const handleSave = (e) => {
    e.preventDefault();
    setTableNumber(selectedArea);
    showToast(`Lokasi duduk diubah ke ${selectedArea}`, 'success');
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
            <h2 id="table-modal-title" className="modal-title">Pilih Lokasi Duduk</h2>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave}>
          <div className="modal-body">
            <p className="modal-desc">
              Pilih area tempat Anda duduk di Angkringan Blue'sukan Kopi untuk mempermudah pesanan diantarkan ke meja Anda.
            </p>
            <div className="seating-selector-grid">
              {SEATING_AREAS.map((area) => {
                const isSelected = selectedArea === area.name;
                return (
                  <button
                    key={area.id}
                    type="button"
                    className={`seating-choice-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => setSelectedArea(area.name)}
                    aria-pressed={isSelected}
                  >
                    <div className="seating-choice-icon-wrap" aria-hidden="true">
                      {area.id === 'indoor' && <Coffee size={18} />}
                      {area.id === 'outdoor' && <Trees size={18} />}
                      {area.id === 'lt2' && <Building2 size={18} />}
                    </div>
                    <div className="seating-choice-text">
                      <strong className="seating-choice-title">{area.label}</strong>
                      <span className="seating-choice-desc">{area.desc}</span>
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
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn-primary">
              Simpan Lokasi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
