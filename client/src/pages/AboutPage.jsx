import React, { useState, useEffect } from 'react';
import { MapPin, MessageCircle, Instagram, ArrowRight } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { TableModal } from '../components/TableModal';
import { Toast } from '../components/Toast';
import { CAFE_PROFILE } from '../data/cafeProfile';
import '../styles/about-page.css';

export const AboutPage = ({
  onGoHome,
  onGoMenu,
  onGoEskrim,
  activeOrder,
  onOpenTicketModal,
}) => {
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }, []);

  const { practicalInfo, reservation } = CAFE_PROFILE;
  const waUrl = reservation.contacts.whatsapp.url;
  const igUrl = reservation.contacts.instagram.url;

  return (
    <div className="about-page">
      <Navbar
        onOpenTableModal={() => setIsTableModalOpen(true)}
        onGoHome={onGoHome}
        activeOrder={activeOrder}
        onOpenTicketModal={onOpenTicketModal}
      />
      <Toast />

      <main className="about-main-container">
        {/* ─── 1. Hero Cerita + Pita Gelombang Sungai Biru ──────────────── */}
        <section className="about-hero-section" aria-labelledby="about-hero-title">
          <span className="about-kicker">Tentang kami</span>
          <h1 id="about-hero-title" className="about-hero-title">
            {CAFE_PROFILE.heroTitle}
          </h1>
          <p className="about-hero-story">{CAFE_PROFILE.story}</p>
        </section>

        <section className="about-river-ribbon" aria-label="Program Guru Honorer">
          <div className="about-wavy-edge top" aria-hidden="true">
            <svg viewBox="0 0 400 18" preserveAspectRatio="none" className="about-wavy-svg">
              <path d="M0 18V8c25-14 50 10 75 0s50-12 75 0 50 10 75 0 50-12 75 0 50 10 75 0V18z" fill="currentColor" />
            </svg>
          </div>
          <div className="about-river-body">
            <h2 className="about-river-title">{CAFE_PROFILE.ribbonHighlight.title}</h2>
            <p className="about-river-sub">{CAFE_PROFILE.ribbonHighlight.subtitle}</p>
          </div>
          <div className="about-wavy-edge bottom" aria-hidden="true">
            <svg viewBox="0 0 400 18" preserveAspectRatio="none" className="about-wavy-svg inverted">
              <path d="M0 18V8c25-14 50 10 75 0s50-12 75 0 50 10 75 0 50-12 75 0 50 10 75 0V18z" fill="currentColor" />
            </svg>
          </div>
        </section>

        {/* ─── 2. Tiga Hal yang Kami Jaga ───────────────────────────────── */}
        <section className="about-section" aria-labelledby="about-values-heading">
          <h2 id="about-values-heading" className="about-section-title">
            Tiga hal yang kami jaga
          </h2>
          <div className="about-values-list">
            {CAFE_PROFILE.values.map((val) => (
              <article key={val.num} className="about-value-card">
                <span className="about-value-num">{val.num}</span>
                <div className="about-value-text">
                  <h3 className="about-value-title">{val.title}</h3>
                  <p className="about-value-desc">{val.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ─── 3. Kenali Area Duduk ─────────────────────────────────────── */}
        <section className="about-section" aria-labelledby="about-areas-heading">
          <div className="about-section-head">
            <h2 id="about-areas-heading" className="about-section-title">
              Kenali area duduk
            </h2>
            <p className="about-section-sub">
              Setiap meja punya stiker QR dengan kode area di bawah ini.
            </p>
          </div>

          <div className="about-areas-list">
            {CAFE_PROFILE.seatingAreas.map((area) => (
              <article key={area.code} className="about-area-card">
                <div className="about-area-top">
                  <div className="about-area-title-group">
                    <h3 className="about-area-title">{area.label}</h3>
                    <span className="about-area-subtitle">{area.areaName}</span>
                  </div>
                  <span className="about-area-code-pill" aria-label={`Contoh kode meja ${area.sampleCode}`}>
                    {area.code} • {area.sampleCode}
                  </span>
                </div>
                <p className="about-area-desc">{area.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ─── 4. Info Praktis (Format Nota Dotted Leader) ──────────────── */}
        <section className="about-section" aria-labelledby="about-info-heading">
          <h2 id="about-info-heading" className="about-section-title">
            Info praktis
          </h2>

          <div className="about-nota-card">
            <div className="about-nota-group">
              <span className="about-nota-group-label">Jam buka</span>
              {CAFE_PROFILE.schedule.map((item) => (
                <div key={item.id} className="about-nota-row">
                  <span className="about-nota-label">{item.label}</span>
                  <span className="about-nota-dots" aria-hidden="true" />
                  <span className={`about-nota-val ${item.isHoliday ? 'is-holiday' : ''}`}>
                    {item.hours}
                  </span>
                </div>
              ))}
            </div>

            <div className="about-nota-divider" aria-hidden="true" />

            <div className="about-nota-group">
              <div className="about-nota-row">
                <span className="about-nota-label">Alamat</span>
                <span className="about-nota-dots" aria-hidden="true" />
                <span className="about-nota-val">{practicalInfo.address}</span>
              </div>
              <div className="about-nota-row">
                <span className="about-nota-label">Patokan</span>
                <span className="about-nota-dots" aria-hidden="true" />
                <span className="about-nota-val">{practicalInfo.landmark}</span>
              </div>
              <div className="about-nota-row">
                <span className="about-nota-label">Fasilitas</span>
                <span className="about-nota-dots" aria-hidden="true" />
                <span className="about-nota-val">{practicalInfo.facilities}</span>
              </div>
              <div className="about-nota-row">
                <span className="about-nota-label">Pembayaran</span>
                <span className="about-nota-dots" aria-hidden="true" />
                <span className="about-nota-val">{practicalInfo.paymentMethods}</span>
              </div>
            </div>

            {practicalInfo.mapsUrl && (
              <div className="about-maps-wrap">
                <a
                  href={practicalInfo.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="about-maps-btn"
                >
                  <MapPin size={16} aria-hidden="true" />
                  <span>Buka di Google Maps</span>
                </a>
              </div>
            )}
          </div>
        </section>

        {/* ─── 5. Kartu Kuning Reservasi & Komunitas + Kotak-kotak Biru-Putih ─ */}
        <section className="about-reservation-card" aria-labelledby="about-reservation-title">
          <div className="about-checker-strip" aria-hidden="true" />
          <div className="about-reservation-body">
            <h2 id="about-reservation-title" className="about-reservation-title">
              {reservation.title}
            </h2>
            <p className="about-reservation-desc">{reservation.note}</p>

            <div className="about-contact-actions">
              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="about-contact-btn"
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  <span>{reservation.contacts.whatsapp.label}</span>
                </a>
              ) : (
                <button
                  type="button"
                  className="about-contact-btn is-placeholder"
                  disabled
                  title="Link WhatsApp akan segera ditambahkan"
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  <span>WhatsApp (segera hadir)</span>
                </button>
              )}

              {igUrl ? (
                <a
                  href={igUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="about-contact-btn"
                >
                  <Instagram size={16} aria-hidden="true" />
                  <span>{reservation.contacts.instagram.handle}</span>
                </a>
              ) : (
                <button
                  type="button"
                  className="about-contact-btn is-placeholder"
                  disabled
                  title="Link Instagram akan segera ditambahkan"
                >
                  <Instagram size={16} aria-hidden="true" />
                  <span>Instagram (segera hadir)</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ─── 6. Penutup: 2 Tombol Aksi ────────────────────────────────── */}
        <section className="about-closing-actions" aria-label="Lanjut melihat menu">
          <button
            type="button"
            className="about-cta-primary"
            onClick={onGoMenu}
          >
            <span>Lihat daftar menu</span>
            <ArrowRight size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="about-cta-secondary"
            onClick={onGoEskrim}
          >
            <span>Coba Gabin Ice Cream</span>
          </button>
        </section>
      </main>

      <TableModal
        isOpen={isTableModalOpen}
        onClose={() => setIsTableModalOpen(false)}
      />
    </div>
  );
};
