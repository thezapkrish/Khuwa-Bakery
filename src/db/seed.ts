import { sql } from 'drizzle-orm';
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
      tagline: 'Traditional Taste. A Modern Experience.',
      heroHeading: 'A Taste of Tradition, Made to Celebrate.',
      heroSubheading:
        "Discover the rich, irresistible taste of Khuwa Bakery's signature creations.",
      address: 'Kathmandu, Nepal',
      latitude: '27.687795',
      longitude: '85.3416098',
      phone: '9767671700',
      email: 'thezapkrish@gmail.com',
      whatsapp: '9779767671700',
      openingHours: 'Sunday – Friday, 9:00 AM – 8:00 PM',
      instagramUrl: '',
      facebookUrl: '',
      googleMapsUrl:
        'https://www.google.com/maps/place/Khuwa+Bakery/@27.7172381,85.2930595,13z/data=!4m10!1m2!2m1!1skhuwa+bakery!3m6!1s0x39eb1900222b792b:0xa313adbbfc408141!8m2!3d27.687795!4d85.3416098',
      googleRating: '4.2',
      googleReviewCount: 30,
      logoUrl: '',
      egglessConfirmed: false,
      sugarFreeConfirmed: false,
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
            'Handcrafted celebration cakes built around slow-reduced Nepali khuwa.',
          displayOrder: 1,
        },
        {
          name: 'Cakes',
          slug: 'cakes',
          description:
            'Classic milk-based and celebration cakes tailored for Kathmandu gatherings.',
          displayOrder: 2,
        },
        {
          name: 'Pastries',
          slug: 'pastries',
          description:
            'Delicate layered slices and afternoon pairings finished with caramelized milk cream.',
          displayOrder: 3,
        },
        {
          name: 'Traditional Sweets',
          slug: 'traditional-sweets',
          description:
            'Artisanal milk confections and curated gift boxes inspired by Nepali heritage.',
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
          name: 'Signature Khuwa Cake',
          slug: 'signature-khuwa-cake',
          description:
            'Our hallmark creation combining velvety slow-simmered khuwa, delicate sponge layers, roasted pistachios, slivered almonds, and caramelized sugar shards. Prepared to order for birthdays and family milestones.',
          categoryId: catBySlug['signature-khuwa-cakes'],
          basePrice: null,
          imageUrl: '/src/assets/images/hero_signature_khuwa_cake_1795579905363.jpg',
          availability: 'inquiry',
          featured: true,
          customizationAvailable: true,
          egglessAvailable: false,
          sugarFreeAvailable: false,
          customizationNotes:
            'Custom celebration inscriptions and occasion sizing available upon confirmation.',
        },
        {
          name: 'Cardamom Khuwa Sponge Cake',
          slug: 'cardamom-khuwa-sponge-cake',
          description:
            'Fragrant green cardamom crumb layered with rich milk-reduction caramel glaze and toasted nuts. Balanced sweetness designed for intimate gatherings and tea-time hosting.',
          categoryId: catBySlug['cakes'],
          basePrice: null,
          imageUrl: '/src/assets/images/product_cardamom_khuwa_cake_1795579905984.jpg',
          availability: 'inquiry',
          featured: true,
          customizationAvailable: true,
          egglessAvailable: false,
          sugarFreeAvailable: false,
          customizationNotes:
            'Available for pre-order with custom inscription notes.',
        },
        {
          name: 'Layered Khuwa Milk Pastry',
          slug: 'layered-khuwa-milk-pastry',
          description:
            'Crisp, golden puff layers filled with whipped khuwa milk cream, topped with toasted almond flakes, crushed pistachios, and warm caramel drizzle.',
          categoryId: catBySlug['pastries'],
          basePrice: null,
          imageUrl: '/src/assets/images/product_khuwa_pastry_slice_1795579907518.jpg',
          availability: 'inquiry',
          featured: true,
          customizationAvailable: true,
          egglessAvailable: false,
          sugarFreeAvailable: false,
          customizationNotes:
            'Order as individual slices or curated boxes for home entertaining.',
        },
        {
          name: 'Assorted Khuwa Gift Box',
          slug: 'assorted-khuwa-gift-box',
          description:
            'A champagne-toned keepsake box filled with artisanal milk-based khuwa confections and caramelized bites, prepared for festive gifting and celebrations.',
          categoryId: catBySlug['traditional-sweets'],
          basePrice: null,
          imageUrl: '/src/assets/images/product_khuwa_gift_box_1795579907667.jpg',
          availability: 'inquiry',
          featured: true,
          customizationAvailable: true,
          egglessAvailable: false,
          sugarFreeAvailable: false,
          customizationNotes:
            'Custom ribbon notes and corporate or family celebration gifting available.',
        },
      ])
      .returning();

    const prodBySlug = Object.fromEntries(
      insertedProducts.map((p) => [p.slug, p.id])
    );

    await db.insert(productVariants).values([
      {
        productId: prodBySlug['signature-khuwa-cake'],
        size: '0.5 kg',
        price: null,
        availability: 'inquiry',
      },
      {
        productId: prodBySlug['signature-khuwa-cake'],
        size: '1 kg',
        price: null,
        availability: 'inquiry',
      },
      {
        productId: prodBySlug['signature-khuwa-cake'],
        size: '1.5 kg',
        price: null,
        availability: 'inquiry',
      },
      {
        productId: prodBySlug['cardamom-khuwa-sponge-cake'],
        size: '0.5 kg',
        price: null,
        availability: 'inquiry',
      },
      {
        productId: prodBySlug['cardamom-khuwa-sponge-cake'],
        size: '1 kg',
        price: null,
        availability: 'inquiry',
      },
      {
        productId: prodBySlug['layered-khuwa-milk-pastry'],
        size: 'Single Slice',
        price: null,
        availability: 'inquiry',
      },
      {
        productId: prodBySlug['layered-khuwa-milk-pastry'],
        size: 'Box of 4',
        price: null,
        availability: 'inquiry',
      },
      {
        productId: prodBySlug['assorted-khuwa-gift-box'],
        size: 'Box of 8',
        price: null,
        availability: 'inquiry',
      },
      {
        productId: prodBySlug['assorted-khuwa-gift-box'],
        size: 'Box of 16',
        price: null,
        availability: 'inquiry',
      },
    ]);

    await db.insert(productImages).values([
      {
        productId: prodBySlug['signature-khuwa-cake'],
        imageUrl: '/src/assets/images/hero_signature_khuwa_cake_1795579905363.jpg',
        displayOrder: 1,
      },
      {
        productId: prodBySlug['signature-khuwa-cake'],
        imageUrl: '/assets/aistudio/image_215c8721.png',
        displayOrder: 2,
      },
      {
        productId: prodBySlug['cardamom-khuwa-sponge-cake'],
        imageUrl: '/src/assets/images/product_cardamom_khuwa_cake_1795579905984.jpg',
        displayOrder: 1,
      },
      {
        productId: prodBySlug['layered-khuwa-milk-pastry'],
        imageUrl: '/src/assets/images/product_khuwa_pastry_slice_1795579907518.jpg',
        displayOrder: 1,
      },
      {
        productId: prodBySlug['assorted-khuwa-gift-box'],
        imageUrl: '/src/assets/images/product_khuwa_gift_box_1795579907667.jpg',
        displayOrder: 1,
      },
    ]);
  }

  const existingGallery = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(gallery);

  if ((existingGallery[0]?.count ?? 0) === 0) {
    await db.insert(gallery).values([
      {
        imageUrl: '/assets/aistudio/image_215c8721.png',
        caption: 'Khuwa Bakery pastry showcase and warm arched counter in Kathmandu.',
        category: 'Bakery Interior',
        displayOrder: 1,
      },
      {
        imageUrl: '/assets/aistudio/image_342098bb.png',
        caption: 'Welcoming seating area and espresso bar inside Khuwa Bakery.',
        category: 'Bakery Interior',
        displayOrder: 2,
      },
      {
        imageUrl: '/assets/aistudio/image_b07ba3ff.png',
        caption: 'Handcrafted daily preparation beneath the Khuwa Bakery emblem.',
        category: 'Behind the Scenes',
        displayOrder: 3,
      },
      {
        imageUrl: '/src/assets/images/hero_signature_khuwa_cake_1795579905363.jpg',
        caption: 'Signature Khuwa Cake finished with roasted pistachios and caramel shards.',
        category: 'Signature Products',
        displayOrder: 4,
      },
      {
        imageUrl: '/src/assets/images/product_cardamom_khuwa_cake_1795579905984.jpg',
        caption: 'Cardamom Khuwa Sponge Cake with slow-reduced milk glaze.',
        category: 'Cakes',
        displayOrder: 5,
      },
      {
        imageUrl: '/src/assets/images/product_khuwa_pastry_slice_1795579907518.jpg',
        caption: 'Layered Khuwa Milk Pastry garnished with toasted almonds.',
        category: 'Desserts',
        displayOrder: 6,
      },
      {
        imageUrl: '/src/assets/images/product_khuwa_gift_box_1795579907667.jpg',
        caption: 'Khuwa Bakery celebration gift box packaging.',
        category: 'Packaging',
        displayOrder: 7,
      },
    ]);
  }
}
