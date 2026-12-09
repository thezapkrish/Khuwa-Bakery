import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { asc, desc, eq, ne, sql } from 'drizzle-orm';
import { db } from './src/db/index.ts';
import {
  adminCredentials,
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
} from './src/db/schema.ts';
import { ensureSeeded } from './src/db/seed.ts';
import {
  createAdminSessionToken,
  ensureAdminUserRecord,
  getPrimaryAdminEmail,
  hashPassword,
  isAuthorizedAdminEmail,
  requireAdmin,
  requireAuth,
  verifyPasswordHash,
  verifyPlaintextSecret,
  type AuthRequest,
} from './src/middleware/auth.ts';
import {
  getSupabaseConnectionStatus,
  syncStorefrontAndOrdersToSupabase,
  triggerSupabaseMirror,
  verifySupabaseUserPassword,
} from './src/lib/supabase-server.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '6mb' }));

// Simple per-IP rate limiter for public write endpoints
const rateBucket = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(ip: string, limit = 20, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = rateBucket.get(ip);
  if (!entry || entry.resetAt < now) {
    rateBucket.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count += 1;
  return true;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function sanitizeOptionalNumber(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return null;
  return num.toFixed(2);
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// Public storefront bootstrap payload
app.get('/api/storefront', async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    await ensureSeeded();

    const [
      settingsRows,
      allCategories,
      allProducts,
      allVariants,
      allImages,
      publishedReviews,
      galleryItems,
    ] = await Promise.all([
      db.select().from(businessSettings).limit(1),
      db.select().from(categories).orderBy(asc(categories.displayOrder), asc(categories.id)),
      db.select().from(products).orderBy(desc(products.featured), asc(products.id)),
      db.select().from(productVariants).orderBy(asc(productVariants.id)),
      db.select().from(productImages).orderBy(asc(productImages.displayOrder)),
      db
        .select()
        .from(reviews)
        .where(eq(reviews.published, true))
        .orderBy(desc(reviews.createdAt)),
      db.select().from(gallery).orderBy(asc(gallery.displayOrder), asc(gallery.id)),
    ]);

    const categoryMap = new Map(allCategories.map((c) => [c.id, c]));
    const variantsByProduct = new Map<number, typeof allVariants>();
    for (const v of allVariants) {
      const list = variantsByProduct.get(v.productId) || [];
      list.push(v);
      variantsByProduct.set(v.productId, list);
    }
    const imagesByProduct = new Map<number, typeof allImages>();
    for (const img of allImages) {
      const list = imagesByProduct.get(img.productId) || [];
      list.push(img);
      imagesByProduct.set(img.productId, list);
    }

    const enrichedProducts = allProducts.map((p) => ({
      ...p,
      category: p.categoryId ? categoryMap.get(p.categoryId) || null : null,
      variants: variantsByProduct.get(p.id) || [],
      images: imagesByProduct.get(p.id) || [],
    }));

    // Only return categories that have actual products for public menu
    const activeCategoryIds = new Set(
      enrichedProducts.map((p) => p.categoryId).filter((id): id is number => id !== null)
    );
    const activeCategories = allCategories.filter((c) => activeCategoryIds.has(c.id));

    res.json({
      settings: settingsRows[0] || null,
      categories: activeCategories,
      products: enrichedProducts,
      reviews: publishedReviews,
      gallery: galleryItems,
    });
  } catch (error) {
    console.error('Error loading storefront:', error);
    res.status(500).json({ error: 'Unable to load storefront catalog.' });
  }
});

// Single product detail by slug
app.get('/api/products/:slug', async (req, res) => {
  try {
    await ensureSeeded();
    const slug = String(req.params.slug || '').trim();
    const found = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
    if (found.length === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const product = found[0];
    const [variants, images, categoryRows, related] = await Promise.all([
      db
        .select()
        .from(productVariants)
        .where(eq(productVariants.productId, product.id))
        .orderBy(asc(productVariants.id)),
      db
        .select()
        .from(productImages)
        .where(eq(productImages.productId, product.id))
        .orderBy(asc(productImages.displayOrder)),
      product.categoryId
        ? db.select().from(categories).where(eq(categories.id, product.categoryId)).limit(1)
        : Promise.resolve([]),
      db
        .select()
        .from(products)
        .where(ne(products.id, product.id))
        .orderBy(desc(products.featured), asc(products.id))
        .limit(3),
    ]);

    const relatedIds = related.map((r) => r.id);
    const relatedVariants =
      relatedIds.length > 0
        ? await db.select().from(productVariants).orderBy(asc(productVariants.id))
        : [];

    res.json({
      product: {
        ...product,
        category: categoryRows[0] || null,
        variants,
        images,
      },
      related: related.map((r) => ({
        ...r,
        variants: relatedVariants.filter((v) => v.productId === r.id),
      })),
    });
  } catch (error) {
    console.error('Error loading product details:', error);
    res.status(500).json({ error: 'Unable to load product details.' });
  }
});

// Public order submission (records inquiry/order in DB and builds summary)
app.post('/api/orders', async (req, res) => {
  const clientIp = req.ip || 'unknown';
  if (!checkRateLimit(clientIp, 20, 60_000)) {
    return res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
  }

  try {
    await ensureSeeded();
    const {
      customerName,
      customerPhone,
      customerEmail = '',
      fulfillmentMethod = 'Pickup',
      deliveryDistrict = '',
      deliveryAddress = '',
      preferredDate,
      notes = '',
      items,
    } = req.body || {};

    if (!customerName || typeof customerName !== 'string' || customerName.trim().length < 2) {
      return res.status(400).json({ error: 'Please provide your full name.' });
    }
    if (!customerPhone || typeof customerPhone !== 'string' || customerPhone.trim().length < 7) {
      return res.status(400).json({ error: 'Please provide a valid phone number.' });
    }
    if (!preferredDate || typeof preferredDate !== 'string') {
      return res.status(400).json({ error: 'Please select a preferred pickup or delivery date.' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Please select at least one product to order.' });
    }

    const cleanName = customerName.trim().slice(0, 120);
    const cleanPhone = customerPhone.trim().slice(0, 40);
    const cleanEmail = String(customerEmail || '').trim().slice(0, 160);
    const cleanMethod = fulfillmentMethod === 'Delivery' ? 'Delivery' : 'Pickup';
    const cleanDistrict = String(deliveryDistrict || '').trim().slice(0, 80);
    const cleanAddress = String(deliveryAddress || '').trim().slice(0, 240);
    const cleanDate = preferredDate.trim().slice(0, 40);
    const cleanUserNotes = String(notes || '').trim().slice(0, 400);

    const allowedDistricts = ['Kathmandu', 'Bhaktapur', 'Lalitpur'];
    const outsideKeywords = [
      'pokhara',
      'chitwan',
      'bharatpur',
      'biratnagar',
      'butwal',
      'dharan',
      'birgunj',
      'hetauda',
      'janakpur',
      'nepalgunj',
      'dhangadhi',
      'itahari',
      'damak',
      'jhapa',
      'morang',
      'sunsari',
      'rupandehi',
      'kaski',
      'kavre',
      'banepa',
      'dhulikhel',
      'panauti',
      'nuwakot',
      'trishuli',
      'gorkha',
      'dang',
      'surkhet',
      'kailali',
      'kanchanpur',
      'palpa',
      'tanahun',
      'lamjung',
      'baglung',
      'ilam',
      'outside valley',
      'outside kathmandu',
    ];

    if (cleanMethod === 'Delivery') {
      const normalizedAddress = cleanAddress.toLowerCase();
      if (
        cleanDistrict === 'Outside Valley' ||
        outsideKeywords.some((kw) => normalizedAddress.includes(kw))
      ) {
        return res.status(400).json({
          error:
            "Sorry, we can't take this order. Delivery is available only within Kathmandu, Bhaktapur, and Lalitpur.",
        });
      }
      if (!allowedDistricts.includes(cleanDistrict)) {
        return res.status(400).json({
          error: 'Please select a delivery city within Kathmandu, Bhaktapur, or Lalitpur.',
        });
      }
      if (cleanAddress.length < 4) {
        return res.status(400).json({
          error: 'Please enter your delivery street/tole address in Kathmandu Valley.',
        });
      }
    }

    const cleanNotes = [
      cleanMethod === 'Delivery' ? `Delivery Area: ${cleanDistrict}, ${cleanAddress}` : 'Pickup: Prayag Marg, Kathmandu',
      cleanUserNotes,
    ]
      .filter(Boolean)
      .join(' | ')
      .slice(0, 600);

    // Upsert customer record by phone
    const existingCustomer = await db
      .select()
      .from(customers)
      .where(eq(customers.phone, cleanPhone))
      .limit(1);

    let customerId: number;
    if (existingCustomer.length > 0) {
      customerId = existingCustomer[0].id;
      await db
        .update(customers)
        .set({
          name: cleanName,
          email: cleanEmail || existingCustomer[0].email,
        })
        .where(eq(customers.id, customerId));
    } else {
      const insertedCustomer = await db
        .insert(customers)
        .values({
          name: cleanName,
          phone: cleanPhone,
          email: cleanEmail,
        })
        .returning();
      customerId = insertedCustomer[0].id;
    }

    // Look up authoritative product & variant prices on server
    let computedTotal = 0;
    let hasAllPrices = true;
    const normalizedItems: Array<{
      productId: number | null;
      productName: string;
      quantity: number;
      selectedSize: string;
      unitPrice: string | null;
      customization: string;
    }> = [];

    for (const item of items) {
      const qty = Math.max(1, Math.min(50, Number(item.quantity) || 1));
      const selectedSize = String(item.selectedSize || 'Standard').trim().slice(0, 80);
      const customization = String(item.customization || '').trim().slice(0, 300);

      let productName = String(item.productName || 'Custom Order').trim().slice(0, 160);
      let productId: number | null = null;
      let unitPrice: string | null = null;

      if (item.productId && Number.isInteger(Number(item.productId))) {
        const prodRows = await db
          .select()
          .from(products)
          .where(eq(products.id, Number(item.productId)))
          .limit(1);
        if (prodRows.length > 0) {
          productId = prodRows[0].id;
          productName = prodRows[0].name;
          unitPrice = prodRows[0].basePrice;

          const variantRows = await db
            .select()
            .from(productVariants)
            .where(eq(productVariants.productId, productId));
          const matchedVariant = variantRows.find((v) => v.size === selectedSize);
          if (matchedVariant && matchedVariant.price !== null) {
            unitPrice = matchedVariant.price;
          } else {
            const isCake = !/pastry|ball/i.test(prodRows[0].slug) && !/pastry|ball/i.test(prodRows[0].name);
            const isFruit = /fruit/i.test(prodRows[0].slug) || /fruit/i.test(prodRows[0].name);
            const perPoundRate = isFruit ? 950 : 800;
            const poundMatch = selectedSize.match(/^([0-9]+(?:\.[0-9]+)?)\s*Pound/i);
            if (isCake && poundMatch) {
              const pounds = Math.round(Number(poundMatch[1]) * 2) / 2;
              if (Number.isFinite(pounds) && pounds >= 0.5 && pounds <= 5) {
                const miniPrice = isFruit ? 500 : 450;
                unitPrice = (pounds <= 0.5 ? miniPrice : Math.round(pounds * perPoundRate)).toFixed(2);
              }
            }
          }
        }
      }

      if (unitPrice !== null) {
        computedTotal += Number(unitPrice) * qty;
      } else {
        hasAllPrices = false;
      }

      normalizedItems.push({
        productId,
        productName,
        quantity: qty,
        selectedSize,
        unitPrice,
        customization,
      });
    }

    const insertedOrder = await db
      .insert(orders)
      .values({
        customerId,
        customerName: cleanName,
        customerPhone: cleanPhone,
        customerEmail: cleanEmail,
        totalAmount: hasAllPrices ? computedTotal.toFixed(2) : null,
        orderStatus: 'Pending',
        paymentStatus: 'Pending',
        fulfillmentMethod: cleanMethod,
        preferredDate: cleanDate,
        notes: cleanNotes,
      })
      .returning();

    const order = insertedOrder[0];

    await db.insert(orderItems).values(
      normalizedItems.map((item) => ({
        orderId: order.id,
        ...item,
      }))
    );

    const [settingsRows] = await Promise.all([
      db.select().from(businessSettings).limit(1),
    ]);
    const rawOwnerNumber =
      settingsRows[0]?.whatsapp || settingsRows[0]?.phone || '9767671700';
    const cleanedOwnerDigits = rawOwnerNumber.replace(/[^0-9]/g, '');
    const ownerWhatsApp =
      cleanedOwnerDigits.length === 10 &&
      (cleanedOwnerDigits.startsWith('97') || cleanedOwnerDigits.startsWith('98'))
        ? `977${cleanedOwnerDigits}`
        : cleanedOwnerDigits || '9779767671700';

    const primaryItem = normalizedItems[0];
    const itemsSummary = normalizedItems
      .map(
        (i) =>
          `${i.productName} (${i.selectedSize}) x${i.quantity}${
            i.customization ? ` - ${i.customization}` : ''
          }`
      )
      .join('\n');

    const estimatedTotalLine = hasAllPrices
      ? `NPR ${computedTotal.toLocaleString('en-NP', {
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        })}`
      : 'To be confirmed by bakery';

    const orderSummary = [
      `Namaste Khuwa Bakery! I would like to confirm my order:`,
      ``,
      `Order Reference: #KB-${order.id}`,
      normalizedItems.length === 1
        ? [
            `Product: ${primaryItem.productName}`,
            `Size / Weight: ${primaryItem.selectedSize}`,
            `Quantity: ${primaryItem.quantity}`,
            `Customization: ${primaryItem.customization || 'Standard'}`,
          ].join('\n')
        : `Items:\n${itemsSummary}`,
      `Estimated Total: ${estimatedTotalLine}`,
      ``,
      `Fulfillment: ${cleanMethod}`,
      cleanMethod === 'Delivery'
        ? `Delivery Address: ${cleanAddress}, ${cleanDistrict} (Kathmandu Valley)`
        : `Pickup Location: Khuwa Bakery, Prayag Marg, Kathmandu`,
      `Preferred Date: ${cleanDate}`,
      `Customer Name: ${cleanName}`,
      `Phone: ${cleanPhone}`,
      cleanEmail ? `Email: ${cleanEmail}` : null,
      cleanUserNotes ? `Notes: ${cleanUserNotes}` : null,
    ]
      .filter((line) => line !== null)
      .join('\n');

    const whatsappUrl = `https://wa.me/${ownerWhatsApp}?text=${encodeURIComponent(orderSummary)}`;

    triggerSupabaseMirror();

    res.status(201).json({
      order,
      items: normalizedItems,
      orderSummary,
      whatsappUrl,
      whatsappNumber: ownerWhatsApp,
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Unable to submit order right now.' });
  }
});

// ================= ADMIN AUTH & SUPABASE ROUTES =================

app.get('/api/admin/auth-status', async (_req, res) => {
  try {
    const envPasswordConfigured = Boolean(process.env.ADMIN_PASSWORD?.trim());
    const existing = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(adminCredentials);
    const hasClaimedAdmin = (existing[0]?.count ?? 0) > 0;
    const supabaseConfigured = Boolean(
      (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL)?.trim() &&
        (process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY)?.trim()
    );

    res.json({
      needsSetup: !envPasswordConfigured && !hasClaimedAdmin,
      envPasswordConfigured,
      hasClaimedAdmin,
      adminEmail: getPrimaryAdminEmail(),
      supabaseConfigured,
    });
  } catch (error) {
    console.error('Error checking admin auth status:', error);
    res.status(500).json({ error: 'Unable to check authentication status.' });
  }
});

app.post('/api/admin/setup-password', async (req, res) => {
  const clientIp = req.ip || 'unknown';
  if (!checkRateLimit(clientIp, 10, 60_000)) {
    return res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
  }

  try {
    if (process.env.ADMIN_PASSWORD?.trim()) {
      return res.status(409).json({
        error: 'Admin password is already configured via environment secrets.',
      });
    }

    const existing = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(adminCredentials);
    if ((existing[0]?.count ?? 0) > 0) {
      return res.status(409).json({
        error: 'Admin password has already been claimed. Please sign in instead.',
      });
    }

    const { email, password } = req.body || {};
    const cleanEmail = String(email || getPrimaryAdminEmail())
      .trim()
      .toLowerCase();

    if (!isAuthorizedAdminEmail(cleanEmail)) {
      return res.status(403).json({
        error: `Admin setup is restricted to the authorized owner email (${getPrimaryAdminEmail()}).`,
      });
    }
    if (typeof password !== 'string' || password.length < 6 || password.length > 128) {
      return res.status(400).json({
        error: 'Password must be between 6 and 128 characters.',
      });
    }

    const passwordHash = hashPassword(password);
    const inserted = await db
      .insert(adminCredentials)
      .values({
        email: cleanEmail,
        passwordHash,
        displayName: 'Khuwa Bakery Admin',
        role: 'admin',
      })
      .onConflictDoNothing()
      .returning();

    if (inserted.length === 0) {
      return res.status(409).json({
        error: 'Admin password has already been claimed. Please sign in instead.',
      });
    }

    const uid = `local:${cleanEmail}`;
    const dbUser = await ensureAdminUserRecord({
      uid,
      email: cleanEmail,
      displayName: 'Khuwa Bakery Admin',
    });

    const token = createAdminSessionToken({
      uid: dbUser.uid,
      email: dbUser.email,
      displayName: dbUser.displayName,
      role: 'admin',
    });

    res.status(201).json({ token, user: dbUser });
  } catch (error) {
    console.error('Error claiming admin password:', error);
    res.status(500).json({ error: 'Unable to complete admin setup.' });
  }
});

app.post('/api/admin/login', async (req, res) => {
  const clientIp = req.ip || 'unknown';
  if (!checkRateLimit(clientIp, 15, 60_000)) {
    return res.status(429).json({ error: 'Too many login attempts. Please wait a minute.' });
  }

  try {
    const { email, password } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();
    const rawPassword = typeof password === 'string' ? password : '';

    if (!cleanEmail || !rawPassword) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    if (!isAuthorizedAdminEmail(cleanEmail)) {
      return res.status(401).json({ error: 'Invalid administrator credentials.' });
    }

    let authenticated = false;
    let uid = `local:${cleanEmail}`;

    const envPassword = process.env.ADMIN_PASSWORD?.trim();
    if (envPassword) {
      // Configured environment secret overrides any claimed fallback hash
      authenticated = verifyPlaintextSecret(rawPassword, envPassword);
    } else {
      const credRows = await db
        .select()
        .from(adminCredentials)
        .where(eq(adminCredentials.email, cleanEmail))
        .limit(1);

      if (credRows.length > 0) {
        authenticated = verifyPasswordHash(rawPassword, credRows[0].passwordHash);
      }
    }

    // Fallback: verify against Supabase Auth if user exists there
    if (!authenticated) {
      const supaUser = await verifySupabaseUserPassword(cleanEmail, rawPassword);
      if (supaUser && isAuthorizedAdminEmail(supaUser.email)) {
        authenticated = true;
        uid = `supabase:${supaUser.id}`;
      }
    }

    if (!authenticated) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const dbUser = await ensureAdminUserRecord({
      uid,
      email: cleanEmail,
      displayName: 'Khuwa Bakery Admin',
    });

    const token = createAdminSessionToken({
      uid: dbUser.uid,
      email: dbUser.email,
      displayName: dbUser.displayName,
      role: 'admin',
    });

    res.json({ token, user: dbUser });
  } catch (error) {
    console.error('Error during admin login:', error);
    res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

app.get('/api/admin/supabase-status', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const status = await getSupabaseConnectionStatus();
    res.json(status);
  } catch (error) {
    console.error('Error checking Supabase status:', error);
    res.status(500).json({ error: 'Unable to check Supabase status.' });
  }
});

app.get('/api/admin/supabase-schema', requireAuth, requireAdmin, (_req, res) => {
  try {
    const schemaFile = path.resolve(__dirname, 'supabase', 'schema.sql');
    if (!fs.existsSync(schemaFile)) {
      return res.status(404).json({ error: 'Supabase schema file not found.' });
    }
    const sqlText = fs.readFileSync(schemaFile, 'utf8');
    res.json({ sql: sqlText });
  } catch (error) {
    console.error('Error reading Supabase schema:', error);
    res.status(500).json({ error: 'Unable to load Supabase SQL schema.' });
  }
});

app.post('/api/admin/supabase-sync', requireAuth, requireAdmin, async (_req, res) => {
  try {
    await ensureSeeded();
    const result = await syncStorefrontAndOrdersToSupabase();
    if (!result.synced) {
      return res.status(400).json({ error: result.reason || 'Supabase sync unavailable.' });
    }
    res.json({ synced: true });
  } catch (error) {
    console.error('Error syncing to Supabase:', error);
    res.status(500).json({ error: 'Unable to sync data to Supabase.' });
  }
});

// ================= ADMIN ROUTES =================

app.get('/api/admin/me', requireAuth, async (req: AuthRequest, res) => {
  res.json({ user: req.dbUser });
});

app.get('/api/admin/overview', requireAuth, requireAdmin, async (_req, res) => {
  try {
    await ensureSeeded();
    const [allOrders, allProducts, allItems, allCustomers] = await Promise.all([
      db.select().from(orders).orderBy(desc(orders.createdAt)),
      db.select().from(products),
      db.select().from(orderItems),
      db.select().from(customers),
    ]);

    const totalOrders = allOrders.length;
    const pendingOrders = allOrders.filter((o) => o.orderStatus === 'Pending').length;
    const completedOrders = allOrders.filter((o) => o.orderStatus === 'Completed').length;
    const revenue = allOrders
      .filter((o) => o.orderStatus !== 'Cancelled' && o.totalAmount !== null)
      .reduce((acc, o) => acc + Number(o.totalAmount || 0), 0);

    const productOrderCounts = new Map<string, number>();
    for (const item of allItems) {
      productOrderCounts.set(
        item.productName,
        (productOrderCounts.get(item.productName) || 0) + item.quantity
      );
    }

    const popularProducts = Array.from(productOrderCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    res.json({
      stats: {
        totalOrders,
        pendingOrders,
        completedOrders,
        revenue,
        totalProducts: allProducts.length,
        totalCustomers: allCustomers.length,
      },
      popularProducts,
      recentOrders: allOrders.slice(0, 8).map((o) => ({
        ...o,
        items: allItems.filter((i) => i.orderId === o.id),
      })),
    });
  } catch (error) {
    console.error('Error loading admin overview:', error);
    res.status(500).json({ error: 'Unable to load dashboard metrics.' });
  }
});

// Admin Products CRUD
app.get('/api/admin/products', requireAuth, requireAdmin, async (_req, res) => {
  try {
    await ensureSeeded();
    const [allProducts, allVariants, allImages, allCategories] = await Promise.all([
      db.select().from(products).orderBy(asc(products.id)),
      db.select().from(productVariants).orderBy(asc(productVariants.id)),
      db.select().from(productImages).orderBy(asc(productImages.displayOrder)),
      db.select().from(categories).orderBy(asc(categories.displayOrder)),
    ]);

    res.json({
      categories: allCategories,
      products: allProducts.map((p) => ({
        ...p,
        variants: allVariants.filter((v) => v.productId === p.id),
        images: allImages.filter((i) => i.productId === p.id),
      })),
    });
  } catch (error) {
    console.error('Error listing admin products:', error);
    res.status(500).json({ error: 'Failed to load products.' });
  }
});

app.post('/api/admin/products', requireAuth, requireAdmin, async (req, res) => {
  try {
    const {
      name,
      slug,
      description,
      categoryId,
      basePrice,
      imageUrl,
      availability = 'inquiry',
      featured = false,
      customizationAvailable = true,
      egglessAvailable = false,
      sugarFreeAvailable = false,
      customizationNotes = '',
      variants = [],
      galleryImages = [],
    } = req.body || {};

    if (!name || !description) {
      return res.status(400).json({ error: 'Name and description are required.' });
    }

    const cleanSlug = slugify(slug || name);
    const existingSlug = await db
      .select()
      .from(products)
      .where(eq(products.slug, cleanSlug))
      .limit(1);
    const finalSlug =
      existingSlug.length > 0 ? `${cleanSlug}-${Date.now().toString().slice(-4)}` : cleanSlug;

    const inserted = await db
      .insert(products)
      .values({
        name: String(name).trim(),
        slug: finalSlug,
        description: String(description).trim(),
        categoryId: categoryId ? Number(categoryId) : null,
        basePrice: sanitizeOptionalNumber(basePrice),
        imageUrl: String(imageUrl || '').trim(),
        availability: ['available', 'inquiry', 'unavailable'].includes(availability)
          ? availability
          : 'inquiry',
        featured: Boolean(featured),
        customizationAvailable: Boolean(customizationAvailable),
        egglessAvailable: Boolean(egglessAvailable),
        sugarFreeAvailable: Boolean(sugarFreeAvailable),
        customizationNotes: String(customizationNotes || '').trim(),
      })
      .returning();

    const product = inserted[0];

    if (Array.isArray(variants) && variants.length > 0) {
      await db.insert(productVariants).values(
        variants
          .filter((v: any) => v.size && String(v.size).trim())
          .map((v: any) => ({
            productId: product.id,
            size: String(v.size).trim(),
            price: sanitizeOptionalNumber(v.price),
            availability: ['available', 'inquiry', 'unavailable'].includes(v.availability)
              ? v.availability
              : 'inquiry',
          }))
      );
    }

    if (Array.isArray(galleryImages) && galleryImages.length > 0) {
      await db.insert(productImages).values(
        galleryImages
          .filter((url: string) => Boolean(url && String(url).trim()))
          .map((url: string, idx: number) => ({
            productId: product.id,
            imageUrl: String(url).trim(),
            displayOrder: idx + 1,
          }))
      );
    }

    triggerSupabaseMirror();
    res.status(201).json({ product });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ error: 'Failed to create product.' });
  }
});

app.put('/api/admin/products/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid product ID.' });

    const {
      name,
      slug,
      description,
      categoryId,
      basePrice,
      imageUrl,
      availability,
      featured,
      customizationAvailable,
      egglessAvailable,
      sugarFreeAvailable,
      customizationNotes,
      variants,
    } = req.body || {};

    const updated = await db
      .update(products)
      .set({
        ...(name !== undefined ? { name: String(name).trim() } : {}),
        ...(slug !== undefined ? { slug: slugify(String(slug)) } : {}),
        ...(description !== undefined ? { description: String(description).trim() } : {}),
        ...(categoryId !== undefined ? { categoryId: categoryId ? Number(categoryId) : null } : {}),
        ...(basePrice !== undefined ? { basePrice: sanitizeOptionalNumber(basePrice) } : {}),
        ...(imageUrl !== undefined ? { imageUrl: String(imageUrl).trim() } : {}),
        ...(availability !== undefined ? { availability: String(availability) } : {}),
        ...(featured !== undefined ? { featured: Boolean(featured) } : {}),
        ...(customizationAvailable !== undefined
          ? { customizationAvailable: Boolean(customizationAvailable) }
          : {}),
        ...(egglessAvailable !== undefined
          ? { egglessAvailable: Boolean(egglessAvailable) }
          : {}),
        ...(sugarFreeAvailable !== undefined
          ? { sugarFreeAvailable: Boolean(sugarFreeAvailable) }
          : {}),
        ...(customizationNotes !== undefined
          ? { customizationNotes: String(customizationNotes).trim() }
          : {}),
        updatedAt: new Date(),
      })
      .where(eq(products.id, id))
      .returning();

    if (updated.length === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    if (Array.isArray(variants)) {
      await db.delete(productVariants).where(eq(productVariants.productId, id));
      const validVariants = variants.filter((v: any) => v.size && String(v.size).trim());
      if (validVariants.length > 0) {
        await db.insert(productVariants).values(
          validVariants.map((v: any) => ({
            productId: id,
            size: String(v.size).trim(),
            price: sanitizeOptionalNumber(v.price),
            availability: ['available', 'inquiry', 'unavailable'].includes(v.availability)
              ? v.availability
              : 'inquiry',
          }))
        );
      }
    }

    triggerSupabaseMirror();
    res.json({ product: updated[0] });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ error: 'Failed to update product.' });
  }
});

app.delete('/api/admin/products/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid product ID.' });
    await db.delete(products).where(eq(products.id, id));
    res.json({ deleted: true });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ error: 'Failed to delete product.' });
  }
});

// Admin Categories CRUD
app.get('/api/admin/categories', requireAuth, requireAdmin, async (_req, res) => {
  try {
    await ensureSeeded();
    const list = await db
      .select()
      .from(categories)
      .orderBy(asc(categories.displayOrder), asc(categories.id));
    res.json({ categories: list });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories.' });
  }
});

app.post('/api/admin/categories', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { name, description = '', displayOrder = 0 } = req.body || {};
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Category name is required.' });
    }
    const cleanName = String(name).trim();
    const inserted = await db
      .insert(categories)
      .values({
        name: cleanName,
        slug: slugify(cleanName),
        description: String(description || '').trim(),
        displayOrder: Number(displayOrder) || 0,
      })
      .returning();
    res.status(201).json({ category: inserted[0] });
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({ error: 'Failed to create category.' });
  }
});

app.put('/api/admin/categories/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, description, displayOrder } = req.body || {};
    const updated = await db
      .update(categories)
      .set({
        ...(name !== undefined ? { name: String(name).trim(), slug: slugify(String(name)) } : {}),
        ...(description !== undefined ? { description: String(description).trim() } : {}),
        ...(displayOrder !== undefined ? { displayOrder: Number(displayOrder) || 0 } : {}),
      })
      .where(eq(categories.id, id))
      .returning();
    res.json({ category: updated[0] });
  } catch (error) {
    console.error('Error updating category:', error);
    res.status(500).json({ error: 'Failed to update category.' });
  }
});

app.delete('/api/admin/categories/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(categories).where(eq(categories.id, id));
    res.json({ deleted: true });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({ error: 'Failed to delete category.' });
  }
});

// Admin Orders
app.get('/api/admin/orders', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const [allOrders, allItems] = await Promise.all([
      db.select().from(orders).orderBy(desc(orders.createdAt)),
      db.select().from(orderItems),
    ]);
    res.json({
      orders: allOrders.map((o) => ({
        ...o,
        items: allItems.filter((i) => i.orderId === o.id),
      })),
    });
  } catch (error) {
    console.error('Error loading orders:', error);
    res.status(500).json({ error: 'Failed to load orders.' });
  }
});

app.patch('/api/admin/orders/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { orderStatus, paymentStatus, totalAmount } = req.body || {};
    const validStatuses = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
    if (orderStatus && !validStatuses.includes(orderStatus)) {
      return res.status(400).json({ error: 'Invalid order status.' });
    }
    const updated = await db
      .update(orders)
      .set({
        ...(orderStatus ? { orderStatus } : {}),
        ...(paymentStatus ? { paymentStatus: String(paymentStatus) } : {}),
        ...(totalAmount !== undefined ? { totalAmount: sanitizeOptionalNumber(totalAmount) } : {}),
      })
      .where(eq(orders.id, id))
      .returning();
    triggerSupabaseMirror();
    res.json({ order: updated[0] });
  } catch (error) {
    console.error('Error updating order:', error);
    res.status(500).json({ error: 'Failed to update order.' });
  }
});

// Admin Customers
app.get('/api/admin/customers', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const [allCustomers, allOrders] = await Promise.all([
      db.select().from(customers).orderBy(desc(customers.createdAt)),
      db.select().from(orders).orderBy(desc(orders.createdAt)),
    ]);

    res.json({
      customers: allCustomers.map((c) => ({
        ...c,
        orders: allOrders.filter((o) => o.customerId === c.id),
      })),
    });
  } catch (error) {
    console.error('Error fetching customers:', error);
    res.status(500).json({ error: 'Failed to fetch customers.' });
  }
});

// Admin Reviews
app.get('/api/admin/reviews', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const list = await db.select().from(reviews).orderBy(desc(reviews.createdAt));
    res.json({ reviews: list });
  } catch (error) {
    console.error('Error loading reviews:', error);
    res.status(500).json({ error: 'Failed to load reviews.' });
  }
});

app.post('/api/admin/reviews', requireAuth, requireAdmin, async (req, res) => {
  try {
    const {
      customerName,
      rating = 5,
      reviewText,
      reviewDate = '',
      verified = true,
      published = true,
    } = req.body || {};
    if (!customerName || !reviewText) {
      return res.status(400).json({ error: 'Author name and review text are required.' });
    }
    const inserted = await db
      .insert(reviews)
      .values({
        customerName: String(customerName).trim(),
        rating: Math.max(1, Math.min(5, Number(rating) || 5)),
        reviewText: String(reviewText).trim(),
        reviewDate: String(reviewDate || '').trim(),
        verified: Boolean(verified),
        published: Boolean(published),
      })
      .returning();
    res.status(201).json({ review: inserted[0] });
  } catch (error) {
    console.error('Error creating review:', error);
    res.status(500).json({ error: 'Failed to save review.' });
  }
});

app.patch('/api/admin/reviews/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { published, verified } = req.body || {};
    const updated = await db
      .update(reviews)
      .set({
        ...(published !== undefined ? { published: Boolean(published) } : {}),
        ...(verified !== undefined ? { verified: Boolean(verified) } : {}),
      })
      .where(eq(reviews.id, id))
      .returning();
    res.json({ review: updated[0] });
  } catch (error) {
    console.error('Error updating review:', error);
    res.status(500).json({ error: 'Failed to update review.' });
  }
});

app.delete('/api/admin/reviews/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(reviews).where(eq(reviews.id, id));
    res.json({ deleted: true });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({ error: 'Failed to delete review.' });
  }
});

// Admin Gallery
app.get('/api/admin/gallery', requireAuth, requireAdmin, async (_req, res) => {
  try {
    await ensureSeeded();
    const list = await db
      .select()
      .from(gallery)
      .orderBy(asc(gallery.displayOrder), asc(gallery.id));
    res.json({ gallery: list });
  } catch (error) {
    console.error('Error loading gallery:', error);
    res.status(500).json({ error: 'Failed to load gallery.' });
  }
});

app.post('/api/admin/gallery', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { imageUrl, caption = '', category = 'Signature Products', displayOrder = 0 } =
      req.body || {};
    if (!imageUrl || !String(imageUrl).trim()) {
      return res.status(400).json({ error: 'Image URL or uploaded image is required.' });
    }
    const inserted = await db
      .insert(gallery)
      .values({
        imageUrl: String(imageUrl).trim(),
        caption: String(caption || '').trim(),
        category: String(category || 'Signature Products').trim(),
        displayOrder: Number(displayOrder) || 0,
      })
      .returning();
    res.status(201).json({ item: inserted[0] });
  } catch (error) {
    console.error('Error adding gallery image:', error);
    res.status(500).json({ error: 'Failed to add gallery image.' });
  }
});

app.patch('/api/admin/gallery/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { caption, category, displayOrder } = req.body || {};
    const updated = await db
      .update(gallery)
      .set({
        ...(caption !== undefined ? { caption: String(caption).trim() } : {}),
        ...(category !== undefined ? { category: String(category).trim() } : {}),
        ...(displayOrder !== undefined ? { displayOrder: Number(displayOrder) || 0 } : {}),
      })
      .where(eq(gallery.id, id))
      .returning();
    res.json({ item: updated[0] });
  } catch (error) {
    console.error('Error updating gallery item:', error);
    res.status(500).json({ error: 'Failed to update gallery item.' });
  }
});

app.delete('/api/admin/gallery/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(gallery).where(eq(gallery.id, id));
    res.json({ deleted: true });
  } catch (error) {
    console.error('Error deleting gallery item:', error);
    res.status(500).json({ error: 'Failed to delete gallery item.' });
  }
});

// Admin Business Settings
app.get('/api/admin/settings', requireAuth, requireAdmin, async (_req, res) => {
  try {
    await ensureSeeded();
    const rows = await db.select().from(businessSettings).limit(1);
    res.json({ settings: rows[0] || null });
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ error: 'Failed to load business settings.' });
  }
});

app.put('/api/admin/settings', requireAuth, requireAdmin, async (req, res) => {
  try {
    await ensureSeeded();
    const rows = await db.select().from(businessSettings).limit(1);
    const current = rows[0];
    if (!current) return res.status(404).json({ error: 'Settings record not found.' });

    const body = req.body || {};
    const updated = await db
      .update(businessSettings)
      .set({
        businessName: String(body.businessName ?? current.businessName).trim(),
        tagline: String(body.tagline ?? current.tagline).trim(),
        heroHeading: String(body.heroHeading ?? current.heroHeading).trim(),
        heroSubheading: String(body.heroSubheading ?? current.heroSubheading).trim(),
        address: String(body.address ?? current.address).trim(),
        latitude: String(body.latitude ?? current.latitude).trim(),
        longitude: String(body.longitude ?? current.longitude).trim(),
        phone: String(body.phone ?? current.phone).trim(),
        email: String(body.email ?? current.email).trim(),
        whatsapp: String(body.whatsapp ?? current.whatsapp).trim(),
        openingHours: String(body.openingHours ?? current.openingHours).trim(),
        instagramUrl: String(body.instagramUrl ?? current.instagramUrl).trim(),
        facebookUrl: String(body.facebookUrl ?? current.facebookUrl).trim(),
        googleMapsUrl: String(body.googleMapsUrl ?? current.googleMapsUrl).trim(),
        logoUrl: String(body.logoUrl ?? current.logoUrl).trim(),
        egglessConfirmed:
          body.egglessConfirmed !== undefined
            ? Boolean(body.egglessConfirmed)
            : current.egglessConfirmed,
        sugarFreeConfirmed:
          body.sugarFreeConfirmed !== undefined
            ? Boolean(body.sugarFreeConfirmed)
            : current.sugarFreeConfirmed,
        customCakesConfirmed:
          body.customCakesConfirmed !== undefined
            ? Boolean(body.customCakesConfirmed)
            : current.customCakesConfirmed,
        occasionOrdersConfirmed:
          body.occasionOrdersConfirmed !== undefined
            ? Boolean(body.occasionOrdersConfirmed)
            : current.occasionOrdersConfirmed,
        updatedAt: new Date(),
      })
      .where(eq(businessSettings.id, current.id))
      .returning();

    triggerSupabaseMirror();
    res.json({ settings: updated[0] });
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(500).json({ error: 'Failed to update settings.' });
  }
});

// Dynamic SEO routes: robots.txt & sitemap.xml
app.get('/robots.txt', (req, res) => {
  const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${baseUrl}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', async (req, res) => {
  try {
    await ensureSeeded();
    const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(
      /\/$/,
      ''
    );
    const allProducts = await db.select({ slug: products.slug }).from(products);
    const staticRoutes = [
      '/',
      '/menu',
      '/order',
      '/about',
      '/gallery',
      '/location',
      '/contact',
      '/privacy-policy',
    ];
    const urls = [
      ...staticRoutes,
      ...allProducts.map((p) => `/menu/${p.slug}`),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${baseUrl}${u}</loc></url>`).join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  } catch {
    res.status(500).send('');
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Khuwa Bakery server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
