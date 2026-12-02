import React, { useState, useMemo, useEffect } from 'react';
import { useOrder } from '../hooks/useOrder';
import { Navbar } from '../components/Navbar';
import { EskrimCard } from '../components/EskrimCard';
import { TableModal } from '../components/TableModal';
import { Toast } from '../components/Toast';
import '../styles/eskrim-page.css';

export const EskrimPage = ({
  onGoHome,
  onGoToMenu,
  activeOrder,
  onOpenTicketModal,
}) => {
  const { menus } = useOrder();
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }, []);

  const eskrimMenus = useMemo(
    () => menus.filter((item) => item.category_id === 'eskrim'),
    [menus]
  );

  const toppingMenus = useMemo(
    () => menus.filter((item) => item.category_id === 'topping-eskrim'),
    [menus]
  );

  return (
    <div className="eskrim-page">
      <Navbar
        onOpenTableModal={() => setIsTableModalOpen(true)}
        onGoHome={onGoHome}
        activeOrder={activeOrder}
        onOpenTicketModal={onOpenTicketModal}
      />
      <Toast />

      <main className="eskrim-main-container">
        {/* Header Menu Spesial */}
        <section className="eskrim-header-section" aria-label="Gabin Ice Cream">
          <span className="eskrim-kicker">Menu spesial</span>
          <h1 className="eskrim-page-title">Gabin Ice Cream.</h1>
          <p className="eskrim-page-subtext">
            Eskrim apit biskuit. Sepuluh ribu per buah.
          </p>
        </section>

        {/* Pita kotak-kotak biru-putih tipis */}
        <div className="eskrim-checker-ribbon" aria-hidden="true" />

        {/* Section Pilih Rasa */}
        <section className="eskrim-section" aria-labelledby="eskrim-rasa-heading">
          <h2 id="eskrim-rasa-heading" className="eskrim-section-title">
            Pilih rasa
          </h2>

          <div className="eskrim-flavor-list">
            {eskrimMenus.map((item) => (
              <EskrimCard key={`eskrim-${item.id}`} item={item} variant="flavor" />
            ))}
          </div>
        </section>

        {/* Section Tambah Topping */}
        <section className="eskrim-section" aria-labelledby="eskrim-topping-heading">
          <div className="eskrim-topping-header">
            <h2 id="eskrim-topping-heading" className="eskrim-section-title">
              Tambah topping
            </h2>
            <p className="eskrim-topping-subtitle">Rp5.000 per topping.</p>
          </div>

          <div className="eskrim-topping-list">
            {toppingMenus.map((item) => (
              <EskrimCard key={`topping-${item.id}`} item={item} variant="topping" />
            ))}
          </div>

          <p className="eskrim-topping-note">
            Topping dipesan terpisah. Kalau pesan lebih dari satu eskrim, sebutkan ke kasir topping untuk yang mana.
          </p>
        </section>

        {/* Tombol Sekunder kembali ke katalog menu umum */}
        <div className="eskrim-footer-cta">
          <button
            type="button"
            className="btn-all-menus"
            onClick={onGoToMenu}
          >
            <span>Lihat menu lainnya</span>
          </button>
        </div>
      </main>

      <TableModal
        isOpen={isTableModalOpen}
        onClose={() => setIsTableModalOpen(false)}
      />
    </div>
  );
};
