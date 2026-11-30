import React, { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useStorefront } from '../../contexts/StorefrontContext';
import type { Category, OrderRecord, ReviewItem } from '../../types';

export function AdminCategories() {
  const { getToken } = useAuth();
  const { refresh: refreshStorefront } = useStorefront();
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const load = useCallback(async () => {
    const token = await getToken();
    const res = await fetch('/api/admin/categories', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setCategories(data.categories || []);
  }, [getToken]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const token = await getToken();
    await fetch('/api/admin/categories', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name, description, displayOrder: categories.length + 1 }),
    });
    setName('');
    setDescription('');
    await load();
    await refreshStorefront();
  };

  const handleDelete = async (id: number) => {
    const token = await getToken();
    await fetch(`/api/admin/categories/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await load();
    await refreshStorefront();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#30221D]">Categories</h1>
        <p className="text-sm text-[#30221D]/70 mt-1">
          Configure product categories. Only categories with active products appear on the public
          menu.
        </p>
      </div>

      <form onSubmit={handleCreate} className="glass-card p-6 grid grid-cols-1 sm:grid-cols-12 gap-4">
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Category name"
          className="sm:col-span-4 rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm"
        />
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description"
          className="sm:col-span-6 rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm"
        />
        <button
          type="submit"
          className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D]"
        >
          Add
        </button>
      </form>

      <div className="glass-card divide-y divide-[#70452F]/10">
        {categories.map((cat) => (
          <div key={cat.id} className="p-5 flex items-center justify-between gap-4">
            <div>
              <p className="font-display text-lg font-semibold text-[#30221D]">{cat.name}</p>
              <p className="text-xs text-[#30221D]/65">{cat.description || cat.slug}</p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(cat.id)}
              className="p-2 rounded-xl text-red-700 hover:bg-red-50"
              aria-label={`Delete ${cat.name}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

interface CustomerRow {
  id: number;
  name: string;
  phone: string;
  email: string;
  createdAt: string;
  orders: OrderRecord[];
}

export function AdminCustomers() {
  const { getToken } = useAuth();
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const token = await getToken();
        const res = await fetch('/api/admin/customers', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setCustomers(data.customers || []);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [getToken]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#30221D]">Customers</h1>
        <p className="text-sm text-[#30221D]/70 mt-1">
          Customer directory built automatically from order inquiries.
        </p>
      </div>

      {loading ? (
        <div className="glass-card p-8 text-sm text-[#70452F]">Loading customers...</div>
      ) : customers.length === 0 ? (
        <div className="glass-card p-10 text-center text-sm text-[#30221D]/70">
          No customers yet. Customers appear here once an order inquiry is placed.
        </div>
      ) : (
        <div className="glass-card p-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#70452F]/12 text-xs text-[#30221D]/65">
                <th className="pb-3 pr-4">Name</th>
                <th className="pb-3 pr-4">Phone</th>
                <th className="pb-3 pr-4">Email</th>
                <th className="pb-3 pr-4">Orders</th>
                <th className="pb-3">Registered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#70452F]/10">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 pr-4 font-medium">{c.name}</td>
                  <td className="py-3 pr-4 tabular-nums">{c.phone}</td>
                  <td className="py-3 pr-4 text-xs text-[#30221D]/70">{c.email || '—'}</td>
                  <td className="py-3 pr-4 tabular-nums">{c.orders.length}</td>
                  <td className="py-3 text-xs tabular-nums">
                    {new Date(c.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function AdminReviews() {
  const { getToken } = useAuth();
  const { refresh: refreshStorefront } = useStorefront();
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewDate, setReviewDate] = useState('');

  const load = useCallback(async () => {
    const token = await getToken();
    const res = await fetch('/api/admin/reviews', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setReviews(data.reviews || []);
  }, [getToken]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = await getToken();
    await fetch('/api/admin/reviews', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        customerName,
        rating,
        reviewText,
        reviewDate,
        verified: true,
        published: true,
      }),
    });
    setCustomerName('');
    setReviewText('');
    setReviewDate('');
    await load();
    await refreshStorefront();
  };

  const togglePublish = async (rev: ReviewItem) => {
    const token = await getToken();
    await fetch(`/api/admin/reviews/${rev.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ published: !rev.published }),
    });
    await load();
    await refreshStorefront();
  };

  const handleDelete = async (id: number) => {
    const token = await getToken();
    await fetch(`/api/admin/reviews/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await load();
    await refreshStorefront();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#30221D]">Customer Reviews</h1>
        <p className="text-sm text-[#30221D]/70 mt-1">
          Publish genuine Google or customer reviews. Never publish unverified testimonials.
        </p>
      </div>

      <form onSubmit={handleAdd} className="glass-card p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Reviewer name"
            className="rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm"
          />
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm"
          >
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>
                {r} Stars
              </option>
            ))}
          </select>
          <input
            value={reviewDate}
            onChange={(e) => setReviewDate(e.target.value)}
            placeholder="Date (e.g. Nov 2026)"
            className="rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm"
          />
        </div>
        <textarea
          required
          rows={2}
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          placeholder="Verified review quote..."
          className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm"
        />
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D]"
        >
          Publish Genuine Review
        </button>
      </form>

      <div className="space-y-3">
        {reviews.map((rev) => (
          <div key={rev.id} className="glass-card p-5 flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#30221D]">
                {rev.customerName} · {rev.rating}/5 {rev.reviewDate ? `· ${rev.reviewDate}` : ''}
              </p>
              <p className="mt-1 text-sm text-[#30221D]/80">{rev.reviewText}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => togglePublish(rev)}
                className="px-3 py-1.5 rounded-xl border border-[#70452F]/25 text-xs font-semibold"
              >
                {rev.published ? 'Published' : 'Hidden'}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(rev.id)}
                className="p-2 rounded-xl text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
