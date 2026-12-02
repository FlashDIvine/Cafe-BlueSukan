import React, { memo } from 'react';
import { Plus, Minus } from 'lucide-react';
import { useOrder } from '../hooks/useOrder';
import { formatRupiah } from '../utils/formatters';

const getFlavorKey = (name = '') => {
  const lower = name.toLowerCase();
  if (lower.includes('chocolate') || lower.includes('coklat')) return 'chocolate';
  if (lower.includes('strawberry') || lower.includes('stroberi')) return 'strawberry';
  if (lower.includes('cookies')) return 'cookies';
  if (lower.includes('matcha')) return 'matcha';
  return 'vanila';
};

export const EskrimCard = memo(({ item, variant = 'flavor' }) => {
  const { addToCart, updateQty, getItemQtyInCart } = useOrder();

  const isOutOfStock = !item.is_available || item.stock <= 0;
  const isLowStock = !isOutOfStock && item.stock <= 5;
  const qtyInCart = getItemQtyInCart(item.id);
  const isTopping = variant === 'topping';
  const flavorKey = isTopping ? null : getFlavorKey(item.name);

  const handleAdd = (e) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(item, 1);
  };

  const handleIncrement = (e) => {
    e.stopPropagation();
    if (qtyInCart < item.stock) {
      updateQty(item.id, qtyInCart + 1);
    }
  };

  const handleDecrement = (e) => {
    e.stopPropagation();
    updateQty(item.id, qtyInCart - 1);
  };

  return (
    <article
      className={`eskrim-card ${isTopping ? 'is-topping' : 'is-flavor'} ${
        isOutOfStock ? 'is-out-of-stock' : ''
      }`}
    >
      {!isTopping && (
        <div
          className={`gabin-illus flavor-${flavorKey}`}
          aria-hidden="true"
        >
          <span className="gabin-biscuit gabin-biscuit-top" />
          <span className="gabin-filling" />
          <span className="gabin-biscuit gabin-biscuit-bottom" />
        </div>
      )}

      <div className="eskrim-card-info">
        <div className="eskrim-card-title-row">
          <h3 className="eskrim-card-name">{item.name}</h3>
          {isOutOfStock && <span className="eskrim-badge-out">Habis</span>}
        </div>
        {!isTopping && item.description && (
          <p className="eskrim-card-desc">{item.description}</p>
        )}
        {isLowStock && (
          <span className="eskrim-stock-warning">Sisa {item.stock} porsi</span>
        )}
      </div>

      <div className="eskrim-card-actions">
        <span className="eskrim-item-price">{formatRupiah(item.price)}</span>

        {isOutOfStock ? (
          <span className="eskrim-disabled-tag">Habis</span>
        ) : qtyInCart > 0 ? (
          <div className="menu-item-stepper" role="group" aria-label={`Jumlah ${item.name}`}>
            <button
              type="button"
              className="stepper-btn"
              onClick={handleDecrement}
              aria-label={`Kurangi kuantitas ${item.name}`}
            >
              <Minus size={14} />
            </button>
            <span className="stepper-val">{qtyInCart}</span>
            <button
              type="button"
              className="stepper-btn"
              onClick={handleIncrement}
              disabled={qtyInCart >= item.stock}
              aria-label={`Tambah kuantitas ${item.name}`}
            >
              <Plus size={14} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="menu-item-add-btn"
            onClick={handleAdd}
            aria-label={`Tambah ${item.name}`}
          >
            <Plus size={15} />
            <span>Tambah</span>
          </button>
        )}
      </div>
    </article>
  );
});

EskrimCard.displayName = 'EskrimCard';
