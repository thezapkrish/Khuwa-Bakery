import React, { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Database, ExternalLink, RefreshCw, Trash2, Upload } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useStorefront } from '../../contexts/StorefrontContext';
import type { BusinessSettings, GalleryItem } from '../../types';
import { SafeImage } from '../../components/SafeImage';

const GALLERY_CATEGORIES = [
  'Signature Products',
  'Cakes',
  'Desserts',
  'Bakery Interior',
  'Packaging',
  'Behind the Scenes',
];

export function AdminGallery() {
  const { getToken } = useAuth();
  const { refresh: refreshStorefront } = useStorefront();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [imageUrl, setImageUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState('Signature Products');
  const [displayOrder, setDisplayOrder] = useState(1);

  const load = useCallback(async () => {
    const token = await getToken();
    const res = await fetch('/api/admin/gallery', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setItems(data.gallery || []);
    setDisplayOrder((data.gallery?.length || 0) + 1);
  }, [getToken]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.size > 3 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl.trim()) return;
    const token = await getToken();
    await fetch('/api/admin/gallery', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ imageUrl, caption, category, displayOrder }),
    });
    setImageUrl('');
    setCaption('');
    await load();
    await refreshStorefront();
  };

  const handleDelete = async (id: number) => {
    const token = await getToken();
    await fetch(`/api/admin/gallery/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await load();
    await refreshStorefront();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#30221D]">
          Gallery Management
        </h1>
        <p className="text-sm text-[#30221D]/70 mt-1">
          Upload bakery photos, organize categories, and manage display order.
        </p>
      </div>

      <form onSubmit={handleAdd} className="glass-card p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex gap-2">
            <input
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Image URL or upload"
              className="flex-1 rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm min-w-0"
            />
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#70452F]/25 bg-[#FFFDF8] text-xs font-semibold cursor-pointer hover:bg-[#F7F0E6] shrink-0">
              <Upload className="w-3.5 h-3.5" />
              Upload
              <input type="file" accept="image/*" onChange={handleUploadFile} className="hidden" />
            </label>
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
          >
            {GALLERY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Photo caption"
            className="rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
          />
          <input
            type="number"
            min={0}
            value={displayOrder}
            onChange={(e) => setDisplayOrder(Number(e.target.value) || 0)}
            placeholder="Display order"
            className="rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm tabular-nums"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D]"
        >
          Add to Gallery
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => (
          <div key={item.id} className="glass-card overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-[#EFE3D0]">
              <SafeImage
                src={item.imageUrl}
                alt={item.caption || item.category}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#70452F]">
                  {item.category} · #{item.displayOrder}
                </p>
                <p className="text-xs text-[#30221D]/80 truncate">{item.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="p-2 rounded-xl text-red-700 hover:bg-red-50 shrink-0"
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

export function AdminSettings() {
  const { getToken } = useAuth();
  const { refresh: refreshStorefront } = useStorefront();
  const [form, setForm] = useState<BusinessSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [supaStatus, setSupaStatus] = useState<{
    configured: boolean;
    url: string;
    hasServiceRoleKey: boolean;
    usingSupabaseDbDirectly: boolean;
    schemaReady: boolean;
    tableStatusMessage: string;
  } | null>(null);
  const [syncingSupa, setSyncingSupa] = useState(false);
  const [supaNotice, setSupaNotice] = useState<string | null>(null);
  const [schemaSql, setSchemaSql] = useState<string>('');
  const [showSchema, setShowSchema] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const loadSupabaseStatus = useCallback(async () => {
    const token = await getToken();
    const [statusRes, schemaRes] = await Promise.all([
      fetch('/api/admin/supabase-status', {
        headers: { Authorization: `Bearer ${token}` },
      }),
      fetch('/api/admin/supabase-schema', {
        headers: { Authorization: `Bearer ${token}` },
      }),
    ]);
    if (statusRes.ok) {
      setSupaStatus(await statusRes.json());
    }
    if (schemaRes.ok) {
      const schemaData = await schemaRes.json();
      setSchemaSql(schemaData.sql || '');
    }
  }, [getToken]);

  useEffect(() => {
    async function load() {
      const token = await getToken();
      const res = await fetch('/api/admin/settings', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setForm(data.settings || null);
      await loadSupabaseStatus();
    }
    load();
  }, [getToken, loadSupabaseStatus]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setSavedNotice(false);
    try {
      const token = await getToken();
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSavedNotice(true);
        await refreshStorefront();
      }
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return <div className="glass-card p-8 text-sm text-[#70452F]">Loading settings...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#30221D]">Website Settings</h1>
        <p className="text-sm text-[#30221D]/70 mt-1">
          Configure verified business contact details, email, hours, and customization
          confirmations.
        </p>
      </div>

      <form onSubmit={handleSave} className="glass-card p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#30221D]/75 mb-1">
              Business Name
            </label>
            <input
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#30221D]/75 mb-1">Tagline</label>
            <input
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#30221D]/75 mb-1">
              Phone Number
            </label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="9767671700"
              className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#30221D]/75 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={form.email || ''}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="thezapkrish@gmail.com"
              className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#30221D]/75 mb-1">
              Owner WhatsApp Number (receives customer orders)
            </label>
            <input
              value={form.whatsapp || ''}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              placeholder="9779767671700"
              className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#30221D]/75 mb-1">Address</label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#30221D]/75 mb-1">
              Operating Hours
            </label>
            <input
              value={form.openingHours}
              onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
              placeholder="e.g., Sunday - Friday, 9:00 AM - 8:00 PM"
              className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#30221D]/75 mb-1">
              Instagram URL
            </label>
            <input
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#30221D]/75 mb-1">
              Facebook URL
            </label>
            <input
              value={form.facebookUrl}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#30221D]/75 mb-1">
              Hero Heading
            </label>
            <input
              value={form.heroHeading}
              onChange={(e) => setForm({ ...form, heroHeading: e.target.value })}
              className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#30221D]/75 mb-1">
              Hero Subheading
            </label>
            <input
              value={form.heroSubheading}
              onChange={(e) => setForm({ ...form, heroSubheading: e.target.value })}
              className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#70452F]/10 space-y-3">
          <p className="text-xs font-semibold text-[#30221D]">
            Confirmed Customization Offerings
          </p>
          <div className="flex flex-wrap gap-5 text-xs font-medium text-[#30221D]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.customCakesConfirmed}
                onChange={(e) => setForm({ ...form, customCakesConfirmed: e.target.checked })}
              />
              Custom Cakes Confirmed
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.occasionOrdersConfirmed}
                onChange={(e) => setForm({ ...form, occasionOrdersConfirmed: e.target.checked })}
              />
              Special Occasion Orders Confirmed
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.egglessConfirmed}
                onChange={(e) => setForm({ ...form, egglessConfirmed: e.target.checked })}
              />
              Eggless Products Confirmed
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.sugarFreeConfirmed}
                onChange={(e) => setForm({ ...form, sugarFreeConfirmed: e.target.checked })}
              />
              Sugar-Free Products Confirmed
            </label>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
          {savedNotice && (
            <span className="text-xs font-semibold text-[#70452F]">
              Settings updated on storefront.
            </span>
          )}
        </div>
      </form>

      {supaStatus && (
        <div className="glass-card p-6 sm:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#70452F]/10 text-[#70452F] flex items-center justify-center shrink-0">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-semibold text-[#30221D]">
                  Supabase Project Connection
                </h2>
                <p className="text-xs text-[#30221D]/70 mt-0.5 break-all">
                  {supaStatus.url || 'Not configured'}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={syncingSupa || !supaStatus.hasServiceRoleKey || !supaStatus.schemaReady}
              onClick={async () => {
                setSyncingSupa(true);
                setSupaNotice(null);
                try {
                  const token = await getToken();
                  const res = await fetch('/api/admin/supabase-sync', {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${token}` },
                  });
                  const data = await res.json();
                  setSupaNotice(
                    res.ok
                      ? 'Storefront catalog, settings, and orders synced to Supabase.'
                      : data.error || 'Unable to sync to Supabase.'
                  );
                } finally {
                  setSyncingSupa(false);
                  await loadSupabaseStatus();
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-xs font-semibold hover:bg-[#30221D] disabled:opacity-45 shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingSupa ? 'animate-spin' : ''}`} />
              {syncingSupa ? 'Syncing...' : 'Sync Data to Supabase'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl bg-[#FFFDF8] border border-[#DCC6A4]/50 p-3.5">
              <p className="text-[#30221D]/60">Publishable Key</p>
              <p className="font-semibold text-[#30221D] mt-0.5">
                {supaStatus.configured ? 'Connected' : 'Missing'}
              </p>
            </div>
            <div className="rounded-xl bg-[#FFFDF8] border border-[#DCC6A4]/50 p-3.5">
              <p className="text-[#30221D]/60">Supabase Tables</p>
              <p className="font-semibold text-[#30221D] mt-0.5">
                {supaStatus.schemaReady ? 'Ready' : supaStatus.tableStatusMessage}
              </p>
            </div>
            <div className="rounded-xl bg-[#FFFDF8] border border-[#DCC6A4]/50 p-3.5">
              <p className="text-[#30221D]/60">Write Sync Key</p>
              <p className="font-semibold text-[#30221D] mt-0.5">
                {supaStatus.usingSupabaseDbDirectly
                  ? 'Direct Postgres URL'
                  : supaStatus.hasServiceRoleKey
                    ? 'Service Role Configured'
                    : 'Set SUPABASE_SERVICE_ROLE_KEY or SUPABASE_DB_URL in Secrets'}
              </p>
            </div>
          </div>

          {supaNotice && (
            <p className="text-xs font-semibold text-[#70452F]">{supaNotice}</p>
          )}

          {schemaSql && (
            <div className="pt-4 border-t border-[#70452F]/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#30221D]">
                    Supabase SQL Setup Schema
                  </p>
                  <p className="text-xs text-[#30221D]/70 mt-0.5">
                    Copy and run this SQL once in your Supabase SQL Editor to create all tables
                    and Row-Level Security policies.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(schemaSql);
                      setCopiedSql(true);
                      setTimeout(() => setCopiedSql(false), 2500);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#70452F] text-[#FFFDF8] text-xs font-semibold hover:bg-[#30221D] transition-colors"
                  >
                    {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedSql ? 'Copied SQL Schema' : 'Copy SQL Schema'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSchema((s) => !s)}
                    className="px-3.5 py-2 rounded-xl border border-[#70452F]/25 bg-[#FFFDF8] text-xs font-semibold text-[#30221D] hover:bg-[#F7F0E6]"
                  >
                    {showSchema ? 'Hide SQL' : 'View SQL'}
                  </button>
                  {supaStatus.url && (
                    <a
                      href={`https://supabase.com/dashboard/project/${supaStatus.url
                        .replace('https://', '')
                        .replace('.supabase.co', '')}/sql/new`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[#70452F]/25 bg-[#FFFDF8] text-xs font-semibold text-[#70452F] hover:bg-[#F7F0E6]"
                    >
                      Open SQL Editor
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>

              {showSchema && (
                <pre className="max-h-80 overflow-auto rounded-2xl bg-[#FFFDF8] border border-[#DCC6A4]/70 p-4 text-[11px] leading-relaxed text-[#30221D] font-mono">
                  {schemaSql}
                </pre>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
