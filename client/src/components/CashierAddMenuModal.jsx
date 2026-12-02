import React, { useState } from 'react';
import { X, Plus, Search, Check } from 'lucide-react';
import { formatRupiah } from '../utils/formatters';

export const CashierAddMenuModal = ({ isOpen, onClose, allMenus, currentItems, onAddMenuItem }) => {
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  const filteredMenus = allMenus.filter((menu) => {
    const matchesSearch =
      search.trim() === '' ||
      menu.name.toLowerCase().includes(search.toLowerCase()) ||
      menu.category_name?.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const handleSelect = (menu) => {
    onAddMenuItem(menu);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="add-menu-modal-title">
      <div
        className="modal-content-card modal-content-card--md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title-wrap">
            <Plus size={18} className="modal-title-icon" aria-hidden="true" />
            <h3 id="add-menu-modal-title" className="modal-title">Tambah Menu ke Pesanan</h3>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        <div className="pos-search-wrapper add-menu-search-wrap">
          <Search size={16} className="pos-search-icon" aria-hidden="true" />
          <input
            type="text"
            className="pos-search-input"
            placeholder="Cari nama menu..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
            aria-label="Cari nama menu"
          />
        </div>

        <div className="add-menu-list">
          {filteredMenus.map((menu) => {
            const isOutOfStock = !menu.is_available || menu.stock <= 0;
            const alreadyInOrder = currentItems.some((it) => (it.menu_id || it.menuId) === menu.id);

            return (
              <div
                key={menu.id}
                className={`add-menu-item-row ${isOutOfStock ? 'is-out' : ''}`}
              >
                <div className="add-menu-item-info">
                  <span className="add-menu-item-name">{menu.name}</span>
                  <span className="add-menu-item-meta">
                    {formatRupiah(menu.price)} • Sisa stok: {menu.stock}
                  </span>
                </div>

                <button
                  type="button"
                  className="btn-add-item-modal"
                  disabled={isOutOfStock}
                  onClick={() => handleSelect(menu)}
                >
                  {alreadyInOrder ? (
                    <>
                      <Check size={14} />
                      <span>Tambah Lagi</span>
                    </>
                  ) : (
                    <>
                      <Plus size={14} />
                      <span>Pilih</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
