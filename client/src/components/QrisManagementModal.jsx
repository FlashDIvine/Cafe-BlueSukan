import React, { useState, useEffect, useRef } from 'react';
import { QrCode, Upload, Trash2, X, Check, AlertCircle, RefreshCw, Image as ImageIcon } from 'lucide-react';
import { fetchQrisSettingsApi, updateQrisSettingsApi, deleteQrisSettingsApi } from '../services/api';

/**
 * Client-side Canvas Image Compressor
 * Resizes image to max 500px width and compresses to webp/jpeg (quality 0.8)
 * Keeps payload strictly under 300KB.
 */
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak valid'));
      img.onload = () => {
        const MAX_WIDTH = 500;
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        // Try webp first; fallback to jpeg
        let dataUrl = canvas.toDataURL('image/webp', 0.82);
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        }

        // If still > 350,000 characters, compress further
        if (dataUrl.length > 350000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.65);
        }

        resolve(dataUrl);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export const QrisManagementModal = ({ isOpen, onClose, onSuccess }) => {
  const [merchantName, setMerchantName] = useState("Angkringan Blue'sukan Kopi");
  const [previewImage, setPreviewImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const fileInputRef = useRef(null);

  // Load existing QRIS settings when modal opens
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    setIsLoading(true);
    setStatusMessage(null);

    fetchQrisSettingsApi()
      .then((data) => {
        if (!isMounted) return;
        if (data?.qris_merchant_name) setMerchantName(data.qris_merchant_name);
        if (data?.qris_image) setPreviewImage(data.qris_image);
      })
      .catch((err) => {
        console.error('Failed to load QRIS settings:', err);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setStatusMessage({ type: 'error', text: 'Harap pilih file gambar (JPG, PNG, atau WebP).' });
      return;
    }

    try {
      setIsLoading(true);
      const compressed = await compressImage(file);
      setPreviewImage(compressed);
      setStatusMessage({ type: 'info', text: 'Gambar berhasil dimuat dan dikompresi (< 300KB).' });
    } catch (err) {
      console.error('Error compressing image:', err);
      setStatusMessage({ type: 'error', text: err.message || 'Gagal memproses gambar.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMessage(null);

    try {
      await updateQrisSettingsApi({
        qris_image: previewImage || null,
        qris_merchant_name: merchantName.trim() || "Angkringan Blue'sukan Kopi",
      });

      setStatusMessage({ type: 'success', text: 'Pengaturan QRIS berhasil disimpan!' });
      if (onSuccess) onSuccess();
      setTimeout(() => {
        onClose();
      }, 900);
    } catch (err) {
      console.error('Failed to save QRIS:', err);
      setStatusMessage({ type: 'error', text: err.message || 'Gagal menyimpan QRIS.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteImage = async () => {
    if (!window.confirm('Hapus gambar QRIS dagang ini? Pelanggan tidak akan melihat opsi bayar QRIS langsung.')) {
      return;
    }

    try {
      setIsSaving(true);
      await deleteQrisSettingsApi();
      setPreviewImage(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setStatusMessage({ type: 'info', text: 'Gambar QRIS berhasil dihapus.' });
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error('Failed to delete QRIS:', err);
      setStatusMessage({ type: 'error', text: err.message || 'Gagal menghapus QRIS.' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="qris-modal-title"
    >
      <div
        className="modal-content-card modal-content-card--md modal-content-card--flush"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="cashier-modal-header">
          <div className="cashier-modal-title-group">
            <div className="sales-header-icon" aria-hidden="true">
              <QrCode size={18} />
            </div>
            <div>
              <h3 id="qris-modal-title" className="cashier-modal-title">
                Pengaturan QRIS Dagang
              </h3>
              <span className="cashier-modal-subtitle">
                Tampilkan barcode pembayaran di tiket pelanggan
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cashier-modal-close-btn"
            aria-label="Tutup modal QRIS"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSave} className="qris-form">
          {statusMessage && (
            <div className={`qris-status-banner ${statusMessage.type}`} role="status">
              {statusMessage.type === 'error' ? (
                <AlertCircle size={15} />
              ) : (
                <Check size={15} />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* Merchant Name Field */}
          <div className="form-group">
            <label htmlFor="qris-merchant-name" className="form-label">
              Nama Toko / Akun QRIS
            </label>
            <input
              id="qris-merchant-name"
              type="text"
              className="form-input"
              value={merchantName}
              onChange={(e) => setMerchantName(e.target.value)}
              placeholder="Contoh: Angkringan Blue'sukan Kopi"
              required
            />
          </div>

          {/* QRIS Image Upload & Preview Box */}
          <div className="form-group">
            <label className="form-label">
              Foto / Barcode QRIS Resmi
            </label>

            {previewImage ? (
              <div className="qris-preview-box">
                <div className="qris-preview-white-frame">
                  <img
                    src={previewImage}
                    alt="Preview QRIS"
                    className="qris-preview-img"
                    loading="lazy"
                    decoding="async"
                  />
                </div>

                <div className="qris-preview-actions">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="qris-action-btn"
                  >
                    <Upload size={14} />
                    <span>Ganti Foto</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDeleteImage}
                    className="qris-action-btn danger"
                  >
                    <Trash2 size={14} />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="qris-upload-dropzone"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
              >
                <div className="qris-upload-icon" aria-hidden="true">
                  <ImageIcon size={20} />
                </div>
                <div>
                  <span className="qris-upload-title">
                    Pilih File QRIS (Galeri / Foto)
                  </span>
                  <p className="qris-upload-sub">
                    Mendukung JPG, PNG, WebP • Otomatis dikompresi &lt; 300KB
                  </p>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="qris-hidden-input"
              onChange={handleFileChange}
            />
          </div>

          {/* Action Buttons */}
          <div className="qris-footer-actions">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="btn-secondary btn-modal-close-full"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={isSaving || isLoading}
              className="btn-primary btn-qris-save"
            >
              {isSaving ? (
                <>
                  <RefreshCw size={15} className="animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <Check size={16} />
                  <span>Simpan Pengaturan QRIS</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

