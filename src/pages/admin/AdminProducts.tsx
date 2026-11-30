import React, { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useStorefront } from '../../contexts/StorefrontContext';
import type { Category, Product } from '../../types';
import { formatNprPrice } from '../../utils/format';
import { SafeImage } from '../../components/SafeImage';

interface VariantDraft {
  size: string;
  price: string;
  availability: string;
}

export function AdminProducts() {
  const { getToken } = useAuth();
  const { refresh: refreshStorefront } = useStorefront();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [basePrice, setBasePrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [availability, setAvailability] = useState('inquiry');
  const [featured, setFeatured] = useState(false);
  const [customizationAvailable, setCustomizationAvailable] = useState(true);
  const [egglessAvailable, setEgglessAvailable] = useState(false);
  const [sugarFreeAvailable, setSugarFreeAvailable] = useState(false);
  const [customizationNotes, setCustomizationNotes] = useState('');
  const [variants, setVariants] = useState<VariantDraft[]>([
    { size: '0.5 kg', price: '', availability: 'inquiry' },
    { size: '1 kg', price: '', availability: 'inquiry' },
  ]);
  const [saving, setSaving] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      const res = await fetch('/api/admin/products', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to load products.');
      const data = await res.json();
      setProducts(data.products || []);
      setCategories(data.categories || []);
    } catch (err: any) {
      setError(err?.message || 'Unable to load products.');
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const openCreateModal = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setCategoryId(categories[0] ? String(categories[0].id) : '');
    setBasePrice('');
    setImageUrl('');
    setAvailability('inquiry');
    setFeatured(false);
    setCustomizationAvailable(true);
    setEgglessAvailable(false);
    setSugarFreeAvailable(false);
    setCustomizationNotes('');
    setVariants([
      { size: '0.5 kg', price: '', availability: 'inquiry' },
      { size: '1 kg', price: '', availability: 'inquiry' },
    ]);
    setModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingId(p.id);
    setName(p.name);
    setDescription(p.description);
    setCategoryId(p.categoryId ? String(p.categoryId) : '');
    setBasePrice(p.basePrice ?? '');
    setImageUrl(p.imageUrl);
    setAvailability(p.availability);
    setFeatured(p.featured);
    setCustomizationAvailable(p.customizationAvailable);
    setEgglessAvailable(p.egglessAvailable);
    setSugarFreeAvailable(p.sugarFreeAvailable);
    setCustomizationNotes(p.customizationNotes || '');
    setVariants(
      p.variants.length > 0
        ? p.variants.map((v) => ({
            size: v.size,
            price: v.price ?? '',
            availability: v.availability,
          }))
        : [{ size: 'Standard', price: p.basePrice ?? '', availability: p.availability }]
    );
    setModalOpen(true);
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setError('Please select an image smaller than 3 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const token = await getToken();
      const payload = {
        name,
        description,
        categoryId: categoryId ? Number(categoryId) : null,
        basePrice: basePrice === '' ? null : Number(basePrice),
        imageUrl,
        availability,
        featured,
        customizationAvailable,
        egglessAvailable,
        sugarFreeAvailable,
        customizationNotes,
        variants: variants.filter((v) => v.size.trim()),
      };

      const url = editingId ? `/api/admin/products/${editingId}` : '/api/admin/products';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || 'Failed to save product.');
      }

      setModalOpen(false);
      await loadProducts();
      await refreshStorefront();
    } catch (err: any) {
      setError(err?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    const token = await getToken();
    await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await loadProducts();
    await refreshStorefront();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#30221D]">
            Product Management
          </h1>
          <p className="text-sm text-[#30221D]/70 mt-1">
            Update NPR pricing, size variants, availability, and photography.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D]"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="glass-card p-8 text-sm text-[#70452F]">Loading products...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {products.map((p) => (
            <div key={p.id} className="glass-card overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-[#EFE3D0]">
                <SafeImage src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#70452F]">
                    <span>{p.availability}</span>
                    {p.featured && <span className="font-semibold">Featured</span>}
                  </div>
                  <h2 className="mt-1 font-display text-xl font-semibold text-[#30221D]">
                    {p.name}
                  </h2>
                  <p className="mt-1 text-xs text-[#30221D]/70 line-clamp-2">{p.description}</p>
                  <div className="mt-3 space-y-1 text-xs text-[#30221D]/80 tabular-nums">
                    {p.variants.map((v) => (
                      <div key={v.id} className="flex justify-between">
                        <span>{v.size}</span>
                        <span className="font-medium">
                          {formatNprPrice(v.price) || 'Price unset'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 pt-2 border-t border-[#70452F]/10">
                  <button
                    type="button"
                    onClick={() => openEditModal(p)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#70452F]/25 text-xs font-semibold text-[#30221D] hover:bg-[#F7F0E6]"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id)}
                    className="inline-flex items-center justify-center px-3 py-2 rounded-xl border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50"
                    aria-label={`Delete ${p.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Product Edit/Create Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#30221D]/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#FFFDF8] rounded-[24px] max-w-2xl w-full p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl font-semibold text-[#30221D]">
                {editingId ? 'Edit Product' : 'New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-9 h-9 rounded-full hover:bg-[#F7F0E6] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#30221D]/75 mb-1">
                    Product Name *
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-[#70452F]/20 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#30221D]/75 mb-1">
                    Category
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full rounded-xl border border-[#70452F]/20 px-3.5 py-2.5 text-sm"
                  >
                    <option value="">Uncategorized</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#30221D]/75 mb-1">
                    Availability
                  </label>
                  <select
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                    className="w-full rounded-xl border border-[#70452F]/20 px-3.5 py-2.5 text-sm"
                  >
                    <option value="available">Available</option>
                    <option value="inquiry">Made to Order</option>
                    <option value="unavailable">Unavailable</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#30221D]/75 mb-1">
                    Description *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-xl border border-[#70452F]/20 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#30221D]/75 mb-1">
                    Base Price (NPR, optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="1"
                    value={basePrice}
                    onChange={(e) => setBasePrice(e.target.value)}
                    placeholder="Leave blank until confirmed"
                    className="w-full rounded-xl border border-[#70452F]/20 px-3.5 py-2.5 text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#30221D]/75 mb-1">
                    Product Image URL or Upload *
                  </label>
                  <div className="flex gap-2">
                    <input
                      required
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="/src/assets/images/..."
                      className="flex-1 rounded-xl border border-[#70452F]/20 px-3 py-2 text-sm min-w-0"
                    />
                    <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#70452F]/25 text-xs font-semibold cursor-pointer hover:bg-[#F7F0E6] shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      Upload
                      <input type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
                    </label>
                  </div>
                </div>
              </div>

              {/* Variants */}
              <div className="pt-2 border-t border-[#70452F]/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#30221D]">Size Variants (NPR)</span>
                  <button
                    type="button"
                    onClick={() =>
                      setVariants((prev) => [
                        ...prev,
                        { size: '', price: '', availability: 'inquiry' },
                      ])
                    }
                    className="text-xs font-semibold text-[#70452F] hover:underline"
                  >
                    + Add Size
                  </button>
                </div>
                {variants.map((v, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      placeholder="Size (e.g., 1 kg)"
                      value={v.size}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, size: e.target.value } : item))
                        )
                      }
                      className="col-span-5 rounded-xl border border-[#70452F]/20 px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="Price NPR"
                      value={v.price}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, price: e.target.value } : item
                          )
                        )
                      }
                      className="col-span-5 rounded-xl border border-[#70452F]/20 px-3 py-2 text-xs tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => setVariants((prev) => prev.filter((_, i) => i !== idx))}
                      className="col-span-2 text-xs text-red-700 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap gap-5 pt-2 text-xs font-medium text-[#30221D]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                  />
                  Featured on Homepage
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customizationAvailable}
                    onChange={(e) => setCustomizationAvailable(e.target.checked)}
                  />
                  Customization Enabled
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={egglessAvailable}
                    onChange={(e) => setEgglessAvailable(e.target.checked)}
                  />
                  Eggless Available
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sugarFreeAvailable}
                    onChange={(e) => setSugarFreeAvailable(e.target.checked)}
                  />
                  Sugar-Free Available
                </label>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#70452F]/25 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
