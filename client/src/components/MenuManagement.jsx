import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Minus,
  Tag,
} from 'lucide-react';
import { formatRupiah } from '../utils/formatters';
import { MenuFormModal } from './MenuFormModal';
import {
  createMenuApi,
  updateMenuApi,
  updateMenuStockApi,
  toggleMenuAvailabilityApi,
  deleteMenuApi,
  createCategoryApi,
  updateCategoryApi,
  deleteCategoryApi,
} from '../services/api';

export const MenuManagement = ({ menus, categories = [], onRefreshMenus }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState(null);
  const [deleteTargetMenu, setDeleteTargetMenu] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);

  // Category management state
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategory, setEditingCategory] = useState(null);
  const [isAddingCategory, setIsAddingCategory] = useState(false);

  const showToast = (msg, type = 'info') => {
    setToastMsg({ msg, type });
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Metrics
  const stats = useMemo(() => {
    const total = menus.length;
    const available = menus.filter((m) => m.is_available && m.stock > 0).length;
    const outOfStock = menus.filter((m) => m.stock === 0 || !m.is_available).length;
    return { total, available, outOfStock };
  }, [menus]);

  // Filtered menus
  const filteredMenus = useMemo(() => {
    return menus.filter((m) => {
      const matchCat = selectedCategory === 'all' || m.category_id === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        q === '' ||
        m.name.toLowerCase().includes(q) ||
        (m.description && m.description.toLowerCase().includes(q)) ||
        (m.category_name && m.category_name.toLowerCase().includes(q));
      return matchCat && matchSearch;
    });
  }, [menus, selectedCategory, searchQuery]);

  // Actions for Menus
  const handleOpenAddModal = () => {
    setEditingMenu(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (menu) => {
    setEditingMenu(menu);
    setIsFormModalOpen(true);
  };

  const handleFormSubmit = async (formData) => {
    if (editingMenu) {
      await updateMenuApi(editingMenu.id, formData);
      showToast(`Menu "${formData.name}" berhasil diperbarui`, 'success');
    } else {
      await createMenuApi(formData);
      showToast(`Menu "${formData.name}" berhasil ditambahkan`, 'success');
    }
    await onRefreshMenus();
  };

  const handleQuickStock = async (menuId, delta) => {
    try {
      await updateMenuStockApi(menuId, { delta });
      await onRefreshMenus();
    } catch (err) {
      showToast(err.message || 'Gagal mengubah stok', 'warning');
    }
  };

  const handleToggleAvailability = async (menuId) => {
    try {
      const updated = await toggleMenuAvailabilityApi(menuId);
      showToast(
        `Menu "${updated.name}" sekarang ${updated.is_available ? 'Aktif/Tersedia' : 'Nonaktif/Habis'}`,
        updated.is_available ? 'success' : 'info'
      );
      await onRefreshMenus();
    } catch (err) {
      showToast(err.message || 'Gagal mengubah status', 'warning');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetMenu) return;
    try {
      await deleteMenuApi(deleteTargetMenu.id);
      showToast(`Menu "${deleteTargetMenu.name}" telah dihapus`, 'info');
      setDeleteTargetMenu(null);
      await onRefreshMenus();
    } catch (err) {
      showToast(err.message || 'Gagal menghapus menu', 'warning');
    }
  };

  const handleCancelCategoryEdit = () => {
    setEditingCategory(null);
    setNewCategoryName('');
  };

  const handleStartEditCategory = (cat) => {
    setEditingCategory(cat);
    setNewCategoryName(cat.name);
  };

  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    setIsAddingCategory(true);
    try {
      if (editingCategory) {
        await updateCategoryApi(editingCategory.id, {
          name: newCategoryName.trim(),
        });
        showToast(`Kategori "${newCategoryName.trim()}" berhasil diperbarui`, 'success');
      } else {
        await createCategoryApi({
          name: newCategoryName.trim(),
        });
        showToast(`Kategori "${newCategoryName.trim()}" berhasil ditambahkan`, 'success');
      }
      handleCancelCategoryEdit();
      await onRefreshMenus();
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan kategori', 'warning');
    } finally {
      setIsAddingCategory(false);
    }
  };

  const handleDeleteCategory = async (catId, catName) => {
    if (window.confirm(`Yakin ingin menghapus kategori "${catName}"?`)) {
      try {
        await deleteCategoryApi(catId);
        showToast(`Kategori "${catName}" berhasil dihapus`, 'info');
        if (selectedCategory === catId) {
          setSelectedCategory('all');
        }
        await onRefreshMenus();
      } catch (err) {
        showToast(err.message || 'Gagal menghapus kategori', 'warning');
      }
    }
  };

  return (
    <div className="menu-mgmt-container">
      {/* Toast */}
      {toastMsg && (
        <div className="toast-container">
          <div className={`toast-box ${toastMsg.type}`}>
            <span>{toastMsg.msg}</span>
          </div>
        </div>
      )}

      {/* Metrics Row */}
      <div className="pos-metrics-grid">
        <div className="pos-metric-card menu-total-metric">
          <span className="pos-metric-label">Total Menu</span>
          <span className="pos-metric-value">{stats.total}</span>
        </div>
        <div className="pos-metric-card menu-available-metric">
          <span className="pos-metric-label">Menu Tersedia</span>
          <span className="pos-metric-value">{stats.available}</span>
        </div>
        <div className="pos-metric-card waiting-metric">
          <span className="pos-metric-label">Habis / Nonaktif</span>
          <span className="pos-metric-value">{stats.outOfStock}</span>
        </div>
      </div>

      {/* Category Management Card */}
      <div className="category-manager-card">
        <div className="category-manager-header">
          <div className="category-manager-title">
            <Tag size={16} aria-hidden="true" />
            <span>
              {editingCategory
                ? `Edit Kategori: "${editingCategory.name}"`
                : `Kelola Kategori Menu (${categories.filter((c) => c.id !== 'all').length})`}
            </span>
          </div>

          <form onSubmit={handleCategorySubmit} className="category-add-form">
            <div className="category-add-input-wrap">
              <input
                type="text"
                className="category-add-input"
                placeholder="Nama kategori (mis. Pastry, Dessert)..."
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                disabled={isAddingCategory}
                required
              />
            </div>

            <div className="category-add-actions">
              <button
                type="submit"
                className="btn-primary category-add-btn"
                disabled={isAddingCategory || !newCategoryName.trim()}
              >
                <Plus size={15} />
                <span>{isAddingCategory ? 'Menyimpan...' : editingCategory ? 'Simpan' : 'Tambah'}</span>
              </button>

              {editingCategory && (
                <button
                  type="button"
                  className="btn-secondary category-add-btn"
                  onClick={handleCancelCategoryEdit}
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Category List */}
        <div className="category-chips-list">
          {categories
            .filter((c) => c.id !== 'all')
            .map((cat) => {
              const count = menus.filter((m) => m.category_id === cat.id).length;
              return (
                <div key={cat.id} className="category-chip-item">
                  <span>{cat.name}</span>
                  <span className="category-chip-count">{count} menu</span>

                  {/* Edit button */}
                  <button
                    type="button"
                    className="category-chip-action-btn edit"
                    onClick={() => handleStartEditCategory(cat)}
                    title={`Edit kategori ${cat.name}`}
                    aria-label={`Edit kategori ${cat.name}`}
                  >
                    <Edit2 size={14} />
                  </button>

                  {/* Delete button */}
                  <button
                    type="button"
                    className="category-chip-action-btn delete"
                    onClick={() => handleDeleteCategory(cat.id, cat.name)}
                    title={`Hapus kategori ${cat.name}`}
                    aria-label={`Hapus kategori ${cat.name}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
        </div>
      </div>

      {/* Action Header & Search */}
      <div className="menu-mgmt-catalog-box">
        <div className="menu-mgmt-catalog-header">
          <h2 className="menu-mgmt-catalog-title">
            Katalog &amp; Manajemen Stok Menu
          </h2>
          <button
            type="button"
            className="btn-primary menu-mgmt-add-btn"
            onClick={handleOpenAddModal}
          >
            <Plus size={16} />
            <span>Tambah Menu Baru</span>
          </button>
        </div>

        {/* Search & Category Tabs */}
        <div className="pos-search-wrapper">
          <Search size={16} className="pos-search-icon" aria-hidden="true" />
          <input
            type="text"
            className="pos-search-input"
            placeholder="Cari nama menu atau deskripsi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Cari menu"
          />
        </div>

        <div className="pos-tab-filter-list no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`pos-tab-btn ${selectedCategory === cat.id ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Table / List */}
      <div className="menu-mgmt-list">
        {filteredMenus.map((menu) => {
          return (
            <div key={menu.id} className="menu-mgmt-card">
              {/* Left Info */}
              <div className="menu-mgmt-item-info">
                <div className="menu-mgmt-item-title-row">
                  <strong className="menu-mgmt-item-name">{menu.name}</strong>
                  {menu.is_popular && (
                    <span className="menu-mgmt-popular-badge">
                      Favorit
                    </span>
                  )}
                </div>
                <span className="menu-mgmt-item-cat">
                  {menu.category_name || menu.category_id}
                </span>
                <span className="menu-mgmt-item-price">
                  {formatRupiah(menu.price)}
                </span>
              </div>

              {/* Center Quick Stock Editor */}
              <div className="menu-mgmt-stock-box">
                <span className="menu-mgmt-stock-label">Stok:</span>
                <div className="cart-stepper">
                  <button
                    type="button"
                    className="cart-stepper-btn"
                    onClick={() => handleQuickStock(menu.id, -1)}
                    disabled={menu.stock <= 0}
                    aria-label={`Kurangi stok ${menu.name}`}
                  >
                    <Minus size={14} />
                  </button>
                  <span className="cart-stepper-qty">
                    {menu.stock}
                  </span>
                  <button
                    type="button"
                    className="cart-stepper-btn"
                    onClick={() => handleQuickStock(menu.id, 1)}
                    aria-label={`Tambah stok ${menu.name}`}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              {/* Right Status Switch & Action Buttons */}
              <div className="menu-mgmt-actions">
                {/* Availability Toggle button */}
                <button
                  type="button"
                  className={`menu-mgmt-avail-btn ${menu.is_available && menu.stock > 0 ? 'is-available' : 'is-unavailable'}`}
                  onClick={() => handleToggleAvailability(menu.id)}
                  title="Klik untuk mengubah status aktif/nonaktif"
                >
                  {menu.is_available && menu.stock > 0 ? (
                    <>
                      <CheckCircle2 size={14} />
                      <span>Aktif</span>
                    </>
                  ) : (
                    <>
                      <XCircle size={14} />
                      <span>{menu.stock === 0 ? 'Habis' : 'Nonaktif'}</span>
                    </>
                  )}
                </button>

                {/* Edit Button */}
                <button
                  type="button"
                  className="menu-mgmt-icon-btn"
                  onClick={() => handleOpenEditModal(menu)}
                  title="Edit menu"
                  aria-label={`Edit menu ${menu.name}`}
                >
                  <Edit2 size={16} />
                </button>

                {/* Delete Button */}
                <button
                  type="button"
                  className="menu-mgmt-icon-btn danger"
                  onClick={() => setDeleteTargetMenu(menu)}
                  title="Hapus menu"
                  aria-label={`Hapus menu ${menu.name}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Menu Form Modal */}
      <MenuFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSubmit={handleFormSubmit}
        initialMenu={editingMenu}
        categories={categories}
      />

      {/* Delete Confirmation Modal */}
      {deleteTargetMenu && (
        <div className="modal-overlay" onClick={() => setDeleteTargetMenu(null)} role="dialog" aria-modal="true" aria-labelledby="delete-menu-title">
          <div className="modal-content-card" onClick={(e) => e.stopPropagation()}>
            <div className="delete-confirm-body">
              <div className="delete-confirm-icon" aria-hidden="true">
                <AlertTriangle size={24} />
              </div>
              <h3 id="delete-menu-title" className="delete-confirm-title">
                Hapus Menu "{deleteTargetMenu.name}"?
              </h3>
              <p className="delete-confirm-desc">
                Menu ini akan dihapus dari daftar katalog pelanggan dan tidak dapat dipesan lagi.
              </p>

              <div className="delete-confirm-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setDeleteTargetMenu(null)}
                >
                  Batal
                </button>
                <button
                  type="button"
                  className="btn-danger-pill"
                  onClick={handleConfirmDelete}
                >
                  Ya, Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
