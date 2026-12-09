import { eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  businessSettings,
  categories,
  gallery,
  productImages,
  productVariants,
  products,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function runSeed(): Promise<void> {
  const existingSettings = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(businessSettings);

  if ((existingSettings[0]?.count ?? 0) === 0) {
    await db.insert(businessSettings).values({
      businessName: 'Khuwa Bakery',
      tagline: 'A Taste of Tradition, Made for Every Celebration.',
      heroHeading: 'A Taste of Tradition, Made for Every Celebration.',
      heroSubheading:
        'Khuwa Bakery brings people together through a distinctive Khuwa Cake made without added sugar, offering a different dessert experience for modern celebrations and everyday moments.',
      address: 'Prayag Marg, Kathmandu, Nepal',
      latitude: '27.687795',
      longitude: '85.3416098',
      phone: '9767671700',
      email: 'thezapkrish@gmail.com',
      whatsapp: '9779767671700',
      openingHours: 'Sunday - Friday, 9:00 AM - 8:00 PM',
      instagramUrl: '',
      facebookUrl: '',
      googleMapsUrl:
        'https://www.google.com/maps/place/Khuwa+Bakery/@27.7172381,85.2930595,13z/data=!4m10!1m2!2m1!1skhuwa+bakery!3m6!1s0x39eb1900222b792b:0xa313adbbfc408141!8m2!3d27.687795!4d85.3416098',
      googleRating: '4.2',
      googleReviewCount: 30,
      logoUrl: '/assets/khuwa/logo-khuwa.png',
      egglessConfirmed: false,
      sugarFreeConfirmed: true,
      customCakesConfirmed: true,
      occasionOrdersConfirmed: true,
    });
  }

  const existingCategories = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(categories);

  if ((existingCategories[0]?.count ?? 0) === 0) {
    const insertedCategories = await db
      .insert(categories)
      .values([
        {
          name: 'Signature Khuwa Cakes',
          slug: 'signature-khuwa-cakes',
          description:
            'Distinctive 0.5-pound, 1-pound, Fruit, and 2-pound Khuwa Cakes made without added sugar from slow-reduced Nepali milk khuwa.',
          displayOrder: 1,
        },
        {
          name: 'Celebration & Tiered Cakes',
          slug: 'celebration-styles',
          description:
            '3-pound two-tier and custom celebration Khuwa Cake styles crafted up to 5 pounds for family gatherings and milestones.',
          displayOrder: 2,
        },
        {
          name: 'Pastries',
          slug: 'pastries',
          description:
            'Freshly layered khuwa pastry slices for everyday treats and afternoon tea.',
          displayOrder: 3,
        },
        {
          name: 'Ball Cakes',
          slug: 'ball-cakes',
          description:
            'Bite-sized khuwa ball cakes made for visiting relatives, office treats, and gifting.',
          displayOrder: 4,
        },
      ])
      .returning();

    const catBySlug = Object.fromEntries(
      insertedCategories.map((c) => [c.slug, c.id])
    );

    const insertedProducts = await db
      .insert(products)
      .values([
        {
          name: 'Mini Khuwa Cake (0.5 Pound)',
          slug: 'mini-khuwa-cake-half-pound',
          description:
            'Our charming 0.5-pound Mini Khuwa Cake made without added sugar, perfect for everyday treats, tea-time cravings, and visiting friends with the familiar richness of slow-reduced Nepali khuwa.',
          categoryId: catBySlug['signature-khuwa-cakes'],
          basePrice: '450.00',
          imageUrl: '/assets/khuwa/khuwa-cake-mini.jpg',
          availability: 'available',
          featured: true,
          customizationAvailable: true,
          egglessAvailable: false,
          sugarFreeAvailable: true,
          customizationNotes:
            '0.5 Pound Mini Cake at NPR 450; customizable up to 5 pounds (NPR 4,000).',
        },
        {
          name: 'Classic 1-Pound Khuwa Cake',
          slug: 'classic-1-pound-khuwa-cake',
          description:
            'Our signature 1-pound Khuwa Cake made without added sugar, bringing together slow-reduced Nepali khuwa, piped khuwa cream, and coconut sides for Sunday family desserts and small celebrations.',
          categoryId: catBySlug['signature-khuwa-cakes'],
          basePrice: '800.00',
          imageUrl: '/assets/khuwa/khuwa-cake-1lb.jpg',
          availability: 'available',
          featured: true,
          customizationAvailable: true,
          egglessAvailable: false,
          sugarFreeAvailable: true,
          customizationNotes:
            '1 Pound at NPR 800; custom inscriptions and custom weights up to 5 pounds available.',
        },
        {
          name: 'Fresh Fruit Khuwa Cake',
          slug: 'fresh-fruit-khuwa-cake',
          description:
            'Handcrafted 1-pound Khuwa Cake topped with fresh seasonal apple slices, juicy mandarin segments, glazed cherries, chocolate chips, and shredded coconut without added sugar.',
          categoryId: catBySlug['signature-khuwa-cakes'],
          basePrice: '950.00',
          imageUrl: '/assets/khuwa/khuwa-fruit-cake.jpg',
          availability: 'available',
          featured: true,
          customizationAvailable: true,
          egglessAvailable: false,
          sugarFreeAvailable: true,
          customizationNotes:
            '1 Pound Fresh Fruit Khuwa Cake at NPR 950; custom sizes available up to 5 pounds.',
        },
        {
          name: 'Classic 2-Pound Khuwa Cake',
          slug: 'classic-2-pound-khuwa-cake',
          description:
            'A generous 2-pound round Khuwa Cake made without added sugar, hand-piped and finished with toasted coconut. Ideal for family gatherings, office treats, and heartfelt gifts.',
          categoryId: catBySlug['signature-khuwa-cakes'],
          basePrice: '1600.00',
          imageUrl: '/assets/khuwa/khuwa-cake-classic.jpg',
          availability: 'available',
          featured: true,
          customizationAvailable: true,
          egglessAvailable: false,
          sugarFreeAvailable: true,
          customizationNotes:
            '2 Pound at NPR 1,600; customizable up to 5 pounds (NPR 4,000) with inscription.',
        },
        {
          name: '3-Pound Two-Tier Khuwa Cake',
          slug: 'three-pound-two-tier-khuwa-cake',
          description:
            'Our statement 3-pound two-tier Khuwa Cake layered with rich khuwa frosting, scalloped borders, and shredded coconut, crafted without added sugar for anniversaries and milestone celebrations.',
          categoryId: catBySlug['celebration-styles'],
          basePrice: '2400.00',
          imageUrl: '/assets/khuwa/khuwa-cake-3lb.jpg',
          availability: 'available',
          featured: true,
          customizationAvailable: true,
          egglessAvailable: false,
          sugarFreeAvailable: true,
          customizationNotes:
            '3 Pound at NPR 2,400; custom weights up to 5 pounds (NPR 4,000) available via Customizer.',
        },
        {
          name: 'Khuwa Pastry',
          slug: 'khuwa-pastry',
          description:
            'Freshly prepared pastry slices layered with our signature slow-reduced milk khuwa cream, great for afternoon treats, office breaks, and quick family cravings.',
          categoryId: catBySlug['pastries'],
          basePrice: null,
          imageUrl: '',
          availability: 'inquiry',
          featured: false,
          customizationAvailable: true,
          egglessAvailable: false,
          sugarFreeAvailable: true,
          customizationNotes:
            'Available for pre-order as single slices or assorted boxes; photo coming soon.',
        },
        {
          name: 'Khuwa Ball Cake',
          slug: 'khuwa-ball-cake',
          description:
            'Bite-sized khuwa ball cakes crafted for effortless sharing during office treats, visiting relatives, and gift boxes, rich in traditional khuwa flavor without added sugar.',
          categoryId: catBySlug['ball-cakes'],
          basePrice: null,
          imageUrl: '',
          availability: 'inquiry',
          featured: false,
          customizationAvailable: true,
          egglessAvailable: false,
          sugarFreeAvailable: true,
          customizationNotes:
            'Available in Boxes of 6 or 12 upon confirmation; photo coming soon.',
        },
      ])
      .returning();

    const prodBySlug = Object.fromEntries(
      insertedProducts.map((p) => [p.slug, p.id])
    );

    await db.insert(productVariants).values([
      {
        productId: prodBySlug['mini-khuwa-cake-half-pound'],
        size: '0.5 Pound (Mini)',
        price: '450.00',
        availability: 'available',
      },
      {
        productId: prodBySlug['mini-khuwa-cake-half-pound'],
        size: '1 Pound',
        price: '800.00',
        availability: 'available',
      },
      {
        productId: prodBySlug['classic-1-pound-khuwa-cake'],
        size: '1 Pound',
        price: '800.00',
        availability: 'available',
      },
      {
        productId: prodBySlug['classic-1-pound-khuwa-cake'],
        size: '0.5 Pound (Mini)',
        price: '450.00',
        availability: 'available',
      },
      {
        productId: prodBySlug['classic-1-pound-khuwa-cake'],
        size: '2 Pound',
        price: '1600.00',
        availability: 'available',
      },
      {
        productId: prodBySlug['fresh-fruit-khuwa-cake'],
        size: '1 Pound',
        price: '950.00',
        availability: 'available',
      },
      {
        productId: prodBySlug['fresh-fruit-khuwa-cake'],
        size: '2 Pound',
        price: '1900.00',
        availability: 'available',
      },
      {
        productId: prodBySlug['fresh-fruit-khuwa-cake'],
        size: '3 Pound',
        price: '2850.00',
        availability: 'available',
      },
      {
        productId: prodBySlug['classic-2-pound-khuwa-cake'],
        size: '2 Pound',
        price: '1600.00',
        availability: 'available',
      },
      {
        productId: prodBySlug['classic-2-pound-khuwa-cake'],
        size: '3 Pound',
        price: '2400.00',
        availability: 'available',
      },
      {
        productId: prodBySlug['three-pound-two-tier-khuwa-cake'],
        size: '3 Pound',
        price: '2400.00',
        availability: 'available',
      },
      {
        productId: prodBySlug['three-pound-two-tier-khuwa-cake'],
        size: '4 Pound Custom',
        price: '3200.00',
        availability: 'available',
      },
      {
        productId: prodBySlug['three-pound-two-tier-khuwa-cake'],
        size: '5 Pound Custom',
        price: '4000.00',
        availability: 'available',
      },
      {
        productId: prodBySlug['khuwa-pastry'],
        size: 'Single Slice',
        price: null,
        availability: 'inquiry',
      },
      {
        productId: prodBySlug['khuwa-pastry'],
        size: 'Box of 4',
        price: null,
        availability: 'inquiry',
      },
      {
        productId: prodBySlug['khuwa-ball-cake'],
        size: 'Box of 6',
        price: null,
        availability: 'inquiry',
      },
      {
        productId: prodBySlug['khuwa-ball-cake'],
        size: 'Box of 12',
        price: null,
        availability: 'inquiry',
      },
    ]);

    await db.insert(productImages).values([
      {
        productId: prodBySlug['mini-khuwa-cake-half-pound'],
        imageUrl: '/assets/khuwa/khuwa-cake-mini.jpg',
        displayOrder: 1,
      },
      {
        productId: prodBySlug['mini-khuwa-cake-half-pound'],
        imageUrl: '/assets/khuwa/khuwa-cake-overhead.jpg',
        displayOrder: 2,
      },
      {
        productId: prodBySlug['classic-1-pound-khuwa-cake'],
        imageUrl: '/assets/khuwa/khuwa-cake-1lb.jpg',
        displayOrder: 1,
      },
      {
        productId: prodBySlug['classic-1-pound-khuwa-cake'],
        imageUrl: '/assets/khuwa/khuwa-cake-1lb-alt.jpg',
        displayOrder: 2,
      },
      {
        productId: prodBySlug['fresh-fruit-khuwa-cake'],
        imageUrl: '/assets/khuwa/khuwa-fruit-cake.jpg',
        displayOrder: 1,
      },
      {
        productId: prodBySlug['fresh-fruit-khuwa-cake'],
        imageUrl: '/assets/khuwa/khuwa-fruit-cake-alt.jpg',
        displayOrder: 2,
      },
      {
        productId: prodBySlug['classic-2-pound-khuwa-cake'],
        imageUrl: '/assets/khuwa/khuwa-cake-classic.jpg',
        displayOrder: 1,
      },
      {
        productId: prodBySlug['classic-2-pound-khuwa-cake'],
        imageUrl: '/assets/khuwa/khuwa-cake-2lb.jpg',
        displayOrder: 2,
      },
      {
        productId: prodBySlug['three-pound-two-tier-khuwa-cake'],
        imageUrl: '/assets/khuwa/khuwa-cake-3lb.jpg',
        displayOrder: 1,
      },
      {
        productId: prodBySlug['three-pound-two-tier-khuwa-cake'],
        imageUrl: '/assets/khuwa/two-tier-khuwa-cake-alt.jpg',
        displayOrder: 2,
      },
    ]);
  }

  const existingGallery = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(gallery);

  if ((existingGallery[0]?.count ?? 0) === 0) {
    await db.insert(gallery).values([
      {
        imageUrl: '/assets/khuwa/khuwa-cake-3lb.jpg',
        caption: '3-Pound Two-Tier Khuwa Cake handcrafted fresh in Kathmandu (NPR 2,400).',
        category: 'Celebration Cakes',
        displayOrder: 1,
      },
      {
        imageUrl: '/assets/khuwa/khuwa-fruit-cake.jpg',
        caption: 'Fresh Fruit Khuwa Cake topped with seasonal fruits and cherries (NPR 950 / 1 lb).',
        category: 'Signature Products',
        displayOrder: 2,
      },
      {
        imageUrl: '/assets/khuwa/khuwa-cake-mini.jpg',
        caption: '0.5-Pound Mini Khuwa Cake made without added sugar (NPR 450).',
        category: 'Signature Products',
        displayOrder: 3,
      },
      {
        imageUrl: '/assets/khuwa/khuwa-cake-1lb.jpg',
        caption: 'Classic 1-Pound Khuwa Cake made without added sugar (NPR 800).',
        category: 'Signature Products',
        displayOrder: 4,
      },
      {
        imageUrl: '/assets/khuwa/khuwa-cake-classic.jpg',
        caption: 'Classic 2-Pound Khuwa Cake crafted for family gatherings (NPR 1,600).',
        category: 'Signature Products',
        displayOrder: 5,
      },
      {
        imageUrl: '/assets/khuwa/bakery-showcase.jpg',
        caption: 'Our chilled glass showcase filled with daily fresh Khuwa Cakes, pastries, and ball cakes.',
        category: 'Bakery Interior',
        displayOrder: 6,
      },
      {
        imageUrl: '/assets/khuwa/bakery-emblem-wall.jpg',
        caption: 'Handcrafted wooden Khuwa Bakery emblem at Prayag Marg, Kathmandu.',
        category: 'Bakery Interior',
        displayOrder: 7,
      },
      {
        imageUrl: '/assets/khuwa/bakery-storefront.jpg',
        caption: 'Khuwa Bakery storefront at Prayag Marg, Kathmandu.',
        category: 'Storefront',
        displayOrder: 8,
      },
      {
        imageUrl: '/assets/khuwa/khuwa-pastry.jpg',
        caption: 'Layered pastry slice featured in our pastry collection.',
        category: 'Pastries',
        displayOrder: 9,
      },
    ]);
  } else {
    // Ensure existing production databases receive catalog, pricing, image, and copy updates on deploy
    await syncExistingDatabase();
  }
}

async function syncExistingDatabase(): Promise<void> {
  // 1. Clean business settings dashes and old hours
  const settingsRows = await db.select().from(businessSettings).limit(1);
  if (settingsRows[0]) {
    const s = settingsRows[0];
    const cleanedHours = s.openingHours.includes('8:00 AM')
      ? 'Sunday - Friday, 9:00 AM - 8:00 PM'
      : s.openingHours.replace(/[—–]/g, '-');
    if (cleanedHours !== s.openingHours) {
      await db
        .update(businessSettings)
        .set({ openingHours: cleanedHours, updatedAt: new Date() })
        .where(eq(businessSettings.id, s.id));
    }
  }

  // 2. Ensure core categories exist
  const allCats = await db.select().from(categories);
  const catBySlug = Object.fromEntries(allCats.map((c) => [c.slug, c.id]));
  if (catBySlug['signature-khuwa-cakes']) {
    await db
      .update(categories)
      .set({
        description:
          'Distinctive 0.5-pound, 1-pound, Fruit, and 2-pound Khuwa Cakes made without added sugar from slow-reduced Nepali milk khuwa.',
      })
      .where(eq(categories.id, catBySlug['signature-khuwa-cakes']));
  }

  const primaryCatId = catBySlug['signature-khuwa-cakes'] ?? allCats[0]?.id ?? null;

  // 3. Ensure Fresh Fruit Khuwa Cake and updated own-bakery photos/prices exist
  const existingProds = await db.select().from(products);
  const prodBySlug = Object.fromEntries(existingProds.map((p) => [p.slug, p]));

  if (!prodBySlug['fresh-fruit-khuwa-cake']) {
    const [inserted] = await db
      .insert(products)
      .values({
        name: 'Fresh Fruit Khuwa Cake',
        slug: 'fresh-fruit-khuwa-cake',
        description:
          'Handcrafted 1-pound Khuwa Cake topped with fresh seasonal apple slices, juicy mandarin segments, glazed cherries, chocolate chips, and shredded coconut without added sugar.',
        categoryId: primaryCatId,
        basePrice: '950.00',
        imageUrl: '/assets/khuwa/khuwa-fruit-cake.jpg',
        availability: 'available',
        featured: true,
        customizationAvailable: true,
        egglessAvailable: false,
        sugarFreeAvailable: true,
        customizationNotes:
          '1 Pound Fresh Fruit Khuwa Cake at NPR 950; custom sizes available up to 5 pounds.',
      })
      .returning();
    if (inserted) {
      prodBySlug['fresh-fruit-khuwa-cake'] = inserted;
      await db.insert(productVariants).values([
        { productId: inserted.id, size: '1 Pound', price: '950.00', availability: 'available' },
        { productId: inserted.id, size: '2 Pound', price: '1900.00', availability: 'available' },
        { productId: inserted.id, size: '3 Pound', price: '2850.00', availability: 'available' },
      ]);
      await db.insert(productImages).values([
        { productId: inserted.id, imageUrl: '/assets/khuwa/khuwa-fruit-cake.jpg', displayOrder: 1 },
        { productId: inserted.id, imageUrl: '/assets/khuwa/khuwa-fruit-cake-alt.jpg', displayOrder: 2 },
      ]);
    }
  }

  // Sync Classic 2-Pound price/image & clean em dashes across core products
  const updatesBySlug: Record<
    string,
    { basePrice?: string | null; imageUrl?: string; description?: string; customizationNotes?: string }
  > = {
    'mini-khuwa-cake-half-pound': {
      basePrice: '450.00',
      imageUrl: '/assets/khuwa/khuwa-cake-mini.jpg',
      description:
        'Our charming 0.5-pound Mini Khuwa Cake made without added sugar, perfect for everyday treats, tea-time cravings, and visiting friends with the familiar richness of slow-reduced Nepali khuwa.',
    },
    'classic-1-pound-khuwa-cake': {
      basePrice: '800.00',
      imageUrl: '/assets/khuwa/khuwa-cake-1lb.jpg',
      description:
        'Our signature 1-pound Khuwa Cake made without added sugar, bringing together slow-reduced Nepali khuwa, piped khuwa cream, and coconut sides for Sunday family desserts and small celebrations.',
    },
    'classic-2-pound-khuwa-cake': {
      basePrice: '1600.00',
      imageUrl: '/assets/khuwa/khuwa-cake-classic.jpg',
      customizationNotes:
        '2 Pound at NPR 1,600; customizable up to 5 pounds (NPR 4,000) with inscription.',
    },
    'three-pound-two-tier-khuwa-cake': {
      basePrice: '2400.00',
      imageUrl: '/assets/khuwa/khuwa-cake-3lb.jpg',
      description:
        'Our statement 3-pound two-tier Khuwa Cake layered with rich khuwa frosting, scalloped borders, and shredded coconut, crafted without added sugar for anniversaries and milestone celebrations.',
    },
    'khuwa-pastry': {
      imageUrl: '',
      description:
        'Freshly prepared pastry slices layered with our signature slow-reduced milk khuwa cream, great for afternoon treats, office breaks, and quick family cravings.',
      customizationNotes:
        'Available for pre-order as single slices or assorted boxes; photo coming soon.',
    },
    'khuwa-ball-cake': {
      imageUrl: '',
      description:
        'Bite-sized khuwa ball cakes crafted for effortless sharing during office treats, visiting relatives, and gift boxes, rich in traditional khuwa flavor without added sugar.',
    },
  };

  for (const [slug, patch] of Object.entries(updatesBySlug)) {
    const existing = prodBySlug[slug];
    if (existing) {
      await db
        .update(products)
        .set({ ...patch, updatedAt: new Date() })
        .where(eq(products.id, existing.id));
    }
  }

  // Ensure Classic 2-Pound variant uses NPR 1,600 (instead of older 1,500)
  const twoPound = prodBySlug['classic-2-pound-khuwa-cake'];
  if (twoPound) {
    const existingVariants = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, twoPound.id));
    for (const v of existingVariants) {
      if (/^2\s*pound/i.test(v.size) && v.price !== '1600.00') {
        await db
          .update(productVariants)
          .set({ price: '1600.00' })
          .where(eq(productVariants.id, v.id));
      }
    }
  }

  // 4. Sync Gallery so homepage preview shows own bakery cakes/showcase and /gallery includes pastry
  const currentGallery = await db.select().from(gallery);
  const hasFruitInGallery = currentGallery.some((g) => g.imageUrl === '/assets/khuwa/khuwa-fruit-cake.jpg');
  const hasPastryInGallery = currentGallery.some((g) => g.imageUrl === '/assets/khuwa/khuwa-pastry.jpg');
  const pastryInTop6 = currentGallery.some(
    (g) => g.imageUrl === '/assets/khuwa/khuwa-pastry.jpg' && g.displayOrder <= 6
  );

  if (!hasFruitInGallery || !hasPastryInGallery || pastryInTop6) {
    const canonicalUrls = new Set([
      '/assets/khuwa/khuwa-cake-3lb.jpg',
      '/assets/khuwa/khuwa-fruit-cake.jpg',
      '/assets/khuwa/khuwa-cake-mini.jpg',
      '/assets/khuwa/khuwa-cake-1lb.jpg',
      '/assets/khuwa/khuwa-cake-classic.jpg',
      '/assets/khuwa/khuwa-cake-2lb.jpg',
      '/assets/khuwa/bakery-showcase.jpg',
      '/assets/khuwa/bakery-emblem-wall.jpg',
      '/assets/khuwa/bakery-storefront.jpg',
      '/assets/khuwa/khuwa-pastry.jpg',
    ]);
    const customGallery = currentGallery.filter((g) => !canonicalUrls.has(g.imageUrl));
    await db.delete(gallery);
    await db.insert(gallery).values([
      {
        imageUrl: '/assets/khuwa/khuwa-cake-3lb.jpg',
        caption: '3-Pound Two-Tier Khuwa Cake handcrafted fresh in Kathmandu (NPR 2,400).',
        category: 'Celebration Cakes',
        displayOrder: 1,
      },
      {
        imageUrl: '/assets/khuwa/khuwa-fruit-cake.jpg',
        caption: 'Fresh Fruit Khuwa Cake topped with seasonal fruits and cherries (NPR 950 / 1 lb).',
        category: 'Signature Products',
        displayOrder: 2,
      },
      {
        imageUrl: '/assets/khuwa/khuwa-cake-mini.jpg',
        caption: '0.5-Pound Mini Khuwa Cake made without added sugar (NPR 450).',
        category: 'Signature Products',
        displayOrder: 3,
      },
      {
        imageUrl: '/assets/khuwa/khuwa-cake-1lb.jpg',
        caption: 'Classic 1-Pound Khuwa Cake made without added sugar (NPR 800).',
        category: 'Signature Products',
        displayOrder: 4,
      },
      {
        imageUrl: '/assets/khuwa/khuwa-cake-classic.jpg',
        caption: 'Classic 2-Pound Khuwa Cake crafted for family gatherings (NPR 1,600).',
        category: 'Signature Products',
        displayOrder: 5,
      },
      {
        imageUrl: '/assets/khuwa/bakery-showcase.jpg',
        caption: 'Our chilled glass showcase filled with daily fresh Khuwa Cakes, pastries, and ball cakes.',
        category: 'Bakery Interior',
        displayOrder: 6,
      },
      {
        imageUrl: '/assets/khuwa/bakery-emblem-wall.jpg',
        caption: 'Handcrafted wooden Khuwa Bakery emblem at Prayag Marg, Kathmandu.',
        category: 'Bakery Interior',
        displayOrder: 7,
      },
      {
        imageUrl: '/assets/khuwa/bakery-storefront.jpg',
        caption: 'Khuwa Bakery storefront at Prayag Marg, Kathmandu.',
        category: 'Storefront',
        displayOrder: 8,
      },
      {
        imageUrl: '/assets/khuwa/khuwa-pastry.jpg',
        caption: 'Layered pastry slice featured in our pastry collection.',
        category: 'Pastries',
        displayOrder: 9,
      },
      ...customGallery.map((item, idx) => ({
        imageUrl: item.imageUrl,
        caption: item.caption,
        category: item.category,
        displayOrder: 10 + idx,
      })),
    ]);
  }
}
