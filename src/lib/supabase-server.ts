import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { asc, desc } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  businessSettings,
  categories,
  customers,
  gallery,
  orderItems,
  orders,
  productImages,
  productVariants,
  products,
  reviews,
} from '../db/schema.ts';

function getSupabaseUrl(): string {
  return (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim().replace(/\/$/, '');
}

function getSupabasePublishableKey(): string {
  return (
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    ''
  ).trim();
}

function getSupabaseServiceRoleKey(): string {
  return (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
}

export function getSupabaseAdminClient(): SupabaseClient | null {
  const url = getSupabaseUrl();
  const serviceRoleKey = getSupabaseServiceRoleKey();
  if (!url || !serviceRoleKey) return null;
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function verifySupabaseUserPassword(
  email: string,
  password: string
): Promise<{ id: string; email: string } | null> {
  const url = getSupabaseUrl();
  const apiKey = getSupabasePublishableKey();
  if (!url || !apiKey) return null;

  try {
    const res = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        apikey: apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.access_token || !data?.user?.email) return null;
    return {
      id: String(data.user.id || data.user.email),
      email: String(data.user.email).toLowerCase(),
    };
  } catch {
    return null;
  }
}

export async function getSupabaseConnectionStatus() {
  const url = getSupabaseUrl();
  const publishableKey = getSupabasePublishableKey();
  const serviceRoleKey = getSupabaseServiceRoleKey();
  const usingSupabaseDbDirectly = Boolean(process.env.SUPABASE_DB_URL?.trim());

  let schemaReady = false;
  let tableStatusMessage = 'Not checked';

  if (url && (serviceRoleKey || publishableKey)) {
    try {
      const checkKey = serviceRoleKey || publishableKey;
      const res = await fetch(`${url}/rest/v1/products?select=id&limit=1`, {
        headers: {
          apikey: checkKey,
          Authorization: `Bearer ${checkKey}`,
        },
      });
      if (res.ok) {
        schemaReady = true;
        tableStatusMessage = 'Connected and tables detected';
      } else {
        const body = await res.json().catch(() => ({}));
        tableStatusMessage = body?.message || `HTTP ${res.status}`;
      }
    } catch {
      tableStatusMessage = 'Unable to reach Supabase REST endpoint';
    }
  } else {
    tableStatusMessage = 'Supabase URL or API key not configured';
  }

  return {
    configured: Boolean(url && publishableKey),
    url,
    hasServiceRoleKey: Boolean(serviceRoleKey),
    usingSupabaseDbDirectly,
    schemaReady,
    tableStatusMessage,
  };
}

export async function syncStorefrontAndOrdersToSupabase(): Promise<{
  synced: boolean;
  reason?: string;
}> {
  const client = getSupabaseAdminClient();
  if (!client) {
    return {
      synced: false,
      reason: 'SUPABASE_SERVICE_ROLE_KEY is not configured in server environment secrets.',
    };
  }

  const [
    allCategories,
    allProducts,
    allVariants,
    allImages,
    allCustomers,
    allOrders,
    allOrderItems,
    allReviews,
    allGallery,
    allSettings,
  ] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.id)),
    db.select().from(products).orderBy(asc(products.id)),
    db.select().from(productVariants).orderBy(asc(productVariants.id)),
    db.select().from(productImages).orderBy(asc(productImages.id)),
    db.select().from(customers).orderBy(asc(customers.id)),
    db.select().from(orders).orderBy(desc(orders.id)),
    db.select().from(orderItems).orderBy(asc(orderItems.id)),
    db.select().from(reviews).orderBy(asc(reviews.id)),
    db.select().from(gallery).orderBy(asc(gallery.id)),
    db.select().from(businessSettings).orderBy(asc(businessSettings.id)),
  ]);

  const operations = [
    allCategories.length > 0
      ? client.from('categories').upsert(
          allCategories.map((c) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            description: c.description,
            display_order: c.displayOrder,
            created_at: c.createdAt,
          })),
          { onConflict: 'id' }
        )
      : null,
    allProducts.length > 0
      ? client.from('products').upsert(
          allProducts.map((p) => ({
            id: p.id,
            name: p.name,
            slug: p.slug,
            description: p.description,
            category_id: p.categoryId,
            base_price: p.basePrice,
            image_url: p.imageUrl,
            availability: p.availability,
            featured: p.featured,
            customization_available: p.customizationAvailable,
            eggless_available: p.egglessAvailable,
            sugar_free_available: p.sugarFreeAvailable,
            customization_notes: p.customizationNotes,
            created_at: p.createdAt,
            updated_at: p.updatedAt,
          })),
          { onConflict: 'id' }
        )
      : null,
    allVariants.length > 0
      ? client.from('product_variants').upsert(
          allVariants.map((v) => ({
            id: v.id,
            product_id: v.productId,
            size: v.size,
            price: v.price,
            availability: v.availability,
          })),
          { onConflict: 'id' }
        )
      : null,
    allImages.length > 0
      ? client.from('product_images').upsert(
          allImages.map((img) => ({
            id: img.id,
            product_id: img.productId,
            image_url: img.imageUrl,
            display_order: img.displayOrder,
          })),
          { onConflict: 'id' }
        )
      : null,
    allCustomers.length > 0
      ? client.from('customers').upsert(
          allCustomers.map((c) => ({
            id: c.id,
            name: c.name,
            phone: c.phone,
            email: c.email,
            created_at: c.createdAt,
          })),
          { onConflict: 'id' }
        )
      : null,
    allOrders.length > 0
      ? client.from('orders').upsert(
          allOrders.map((o) => ({
            id: o.id,
            customer_id: o.customerId,
            customer_name: o.customerName,
            customer_phone: o.customerPhone,
            customer_email: o.customerEmail,
            total_amount: o.totalAmount,
            order_status: o.orderStatus,
            payment_status: o.paymentStatus,
            fulfillment_method: o.fulfillmentMethod,
            preferred_date: o.preferredDate,
            notes: o.notes,
            created_at: o.createdAt,
          })),
          { onConflict: 'id' }
        )
      : null,
    allOrderItems.length > 0
      ? client.from('order_items').upsert(
          allOrderItems.map((oi) => ({
            id: oi.id,
            order_id: oi.orderId,
            product_id: oi.productId,
            product_name: oi.productName,
            quantity: oi.quantity,
            selected_size: oi.selectedSize,
            unit_price: oi.unitPrice,
            customization: oi.customization,
          })),
          { onConflict: 'id' }
        )
      : null,
    allReviews.length > 0
      ? client.from('reviews').upsert(
          allReviews.map((r) => ({
            id: r.id,
            customer_name: r.customerName,
            rating: r.rating,
            review_text: r.reviewText,
            review_date: r.reviewDate,
            verified: r.verified,
            published: r.published,
            created_at: r.createdAt,
          })),
          { onConflict: 'id' }
        )
      : null,
    allGallery.length > 0
      ? client.from('gallery').upsert(
          allGallery.map((g) => ({
            id: g.id,
            image_url: g.imageUrl,
            caption: g.caption,
            category: g.category,
            display_order: g.displayOrder,
            created_at: g.createdAt,
          })),
          { onConflict: 'id' }
        )
      : null,
    allSettings.length > 0
      ? client.from('business_settings').upsert(
          allSettings.map((s) => ({
            id: s.id,
            business_name: s.businessName,
            tagline: s.tagline,
            hero_heading: s.heroHeading,
            hero_subheading: s.heroSubheading,
            address: s.address,
            latitude: s.latitude,
            longitude: s.longitude,
            phone: s.phone,
            email: s.email,
            whatsapp: s.whatsapp,
            opening_hours: s.openingHours,
            instagram_url: s.instagramUrl,
            facebook_url: s.facebookUrl,
            google_maps_url: s.googleMapsUrl,
            google_rating: s.googleRating,
            google_review_count: s.googleReviewCount,
            logo_url: s.logoUrl,
            eggless_confirmed: s.egglessConfirmed,
            sugar_free_confirmed: s.sugarFreeConfirmed,
            custom_cakes_confirmed: s.customCakesConfirmed,
            occasion_orders_confirmed: s.occasionOrdersConfirmed,
            updated_at: s.updatedAt,
          })),
          { onConflict: 'id' }
        )
      : null,
  ];

  for (const op of operations) {
    if (!op) continue;
    const { error } = await op;
    if (error) {
      return { synced: false, reason: error.message };
    }
  }

  return { synced: true };
}

export function triggerSupabaseMirror(): void {
  if (!getSupabaseServiceRoleKey() || process.env.SUPABASE_DB_URL?.trim()) return;
  syncStorefrontAndOrdersToSupabase().catch((err) => {
    console.error('Background Supabase sync skipped:', err?.message || err);
  });
}
