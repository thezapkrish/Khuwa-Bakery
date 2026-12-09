import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').default('').notNull(),
  role: text('role').default('customer').notNull(), // 'admin' | 'customer'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const adminCredentials = pgTable('admin_credentials', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  displayName: text('display_name').default('Khuwa Bakery Admin').notNull(),
  role: text('role').default('admin').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const categories = pgTable(
  'categories',
  {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    slug: text('slug').notNull().unique(),
    description: text('description').default('').notNull(),
    displayOrder: integer('display_order').default(0).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('categories_slug_idx').on(table.slug)]
);

export const products = pgTable(
  'products',
  {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    slug: text('slug').notNull().unique(),
    description: text('description').notNull(),
    categoryId: integer('category_id')
      .references(() => categories.id, { onDelete: 'set null' }),
    basePrice: numeric('base_price', { precision: 12, scale: 2 }),
    imageUrl: text('image_url').notNull(),
    availability: text('availability').default('inquiry').notNull(), // 'available' | 'inquiry' | 'unavailable'
    featured: boolean('featured').default(false).notNull(),
    customizationAvailable: boolean('customization_available').default(true).notNull(),
    egglessAvailable: boolean('eggless_available').default(false).notNull(),
    sugarFreeAvailable: boolean('sugar_free_available').default(false).notNull(),
    customizationNotes: text('customization_notes').default('').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('products_slug_idx').on(table.slug),
    index('products_category_idx').on(table.categoryId),
    index('products_featured_idx').on(table.featured),
  ]
);

export const productImages = pgTable(
  'product_images',
  {
    id: serial('id').primaryKey(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    imageUrl: text('image_url').notNull(),
    displayOrder: integer('display_order').default(0).notNull(),
  },
  (table) => [index('product_images_product_idx').on(table.productId)]
);

export const productVariants = pgTable(
  'product_variants',
  {
    id: serial('id').primaryKey(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    size: text('size').notNull(),
    price: numeric('price', { precision: 12, scale: 2 }),
    availability: text('availability').default('inquiry').notNull(),
  },
  (table) => [index('product_variants_product_idx').on(table.productId)]
);

export const customers = pgTable(
  'customers',
  {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    phone: text('phone').notNull(),
    email: text('email').default('').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('customers_phone_idx').on(table.phone)]
);

export const orders = pgTable(
  'orders',
  {
    id: serial('id').primaryKey(),
    customerId: integer('customer_id')
      .references(() => customers.id, { onDelete: 'set null' }),
    customerName: text('customer_name').notNull(),
    customerPhone: text('customer_phone').notNull(),
    customerEmail: text('customer_email').default('').notNull(),
    totalAmount: numeric('total_amount', { precision: 12, scale: 2 }),
    orderStatus: text('order_status').default('Pending').notNull(), // Pending | Confirmed | Preparing | Ready | Completed | Cancelled
    paymentStatus: text('payment_status').default('Pending').notNull(),
    fulfillmentMethod: text('fulfillment_method').default('Pickup').notNull(), // Pickup | Delivery
    preferredDate: text('preferred_date').notNull(),
    notes: text('notes').default('').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('orders_customer_idx').on(table.customerId),
    index('orders_status_idx').on(table.orderStatus),
    index('orders_created_idx').on(table.createdAt),
  ]
);

export const orderItems = pgTable(
  'order_items',
  {
    id: serial('id').primaryKey(),
    orderId: integer('order_id')
      .references(() => orders.id, { onDelete: 'cascade' })
      .notNull(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'set null' }),
    productName: text('product_name').notNull(),
    quantity: integer('quantity').default(1).notNull(),
    selectedSize: text('selected_size').notNull(),
    unitPrice: numeric('unit_price', { precision: 12, scale: 2 }),
    customization: text('customization').default('').notNull(),
  },
  (table) => [index('order_items_order_idx').on(table.orderId)]
);

export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  customerName: text('customer_name').notNull(),
  rating: integer('rating').default(5).notNull(),
  reviewText: text('review_text').notNull(),
  reviewDate: text('review_date').default('').notNull(),
  verified: boolean('verified').default(false).notNull(),
  published: boolean('published').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const gallery = pgTable(
  'gallery',
  {
    id: serial('id').primaryKey(),
    imageUrl: text('image_url').notNull(),
    caption: text('caption').default('').notNull(),
    category: text('category').notNull(),
    displayOrder: integer('display_order').default(0).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('gallery_category_idx').on(table.category)]
);

export const businessSettings = pgTable('business_settings', {
  id: serial('id').primaryKey(),
  businessName: text('business_name').default('Khuwa Bakery').notNull(),
  tagline: text('tagline').default('A Taste of Tradition, Made for Every Celebration.').notNull(),
  heroHeading: text('hero_heading')
    .default('A Taste of Tradition, Made for Every Celebration.')
    .notNull(),
  heroSubheading: text('hero_subheading')
    .default(
      'Khuwa Bakery brings people together through a distinctive Khuwa Cake made without added sugar, offering a different dessert experience for modern celebrations and everyday moments.'
    )
    .notNull(),
  address: text('address').default('Prayag Marg, Kathmandu, Nepal').notNull(),
  latitude: text('latitude').default('27.687795').notNull(),
  longitude: text('longitude').default('85.3416098').notNull(),
  phone: text('phone').default('9767671700').notNull(),
  email: text('email').default('thezapkrish@gmail.com').notNull(),
  whatsapp: text('whatsapp').default('9779767671700').notNull(),
  openingHours: text('opening_hours').default('Sunday - Friday, 9:00 AM - 8:00 PM').notNull(),
  instagramUrl: text('instagram_url').default('').notNull(),
  facebookUrl: text('facebook_url').default('').notNull(),
  googleMapsUrl: text('google_maps_url')
    .default(
      'https://www.google.com/maps/place/Khuwa+Bakery/@27.7172381,85.2930595,13z/data=!4m10!1m2!2m1!1skhuwa+bakery!3m6!1s0x39eb1900222b792b:0xa313adbbfc408141!8m2!3d27.687795!4d85.3416098'
    )
    .notNull(),
  googleRating: text('google_rating').default('4.2').notNull(),
  googleReviewCount: integer('google_review_count').default(30).notNull(),
  logoUrl: text('logo_url').default('/assets/khuwa/logo-khuwa.png').notNull(),
  egglessConfirmed: boolean('eggless_confirmed').default(false).notNull(),
  sugarFreeConfirmed: boolean('sugar_free_confirmed').default(true).notNull(),
  customCakesConfirmed: boolean('custom_cakes_confirmed').default(true).notNull(),
  occasionOrdersConfirmed: boolean('occasion_orders_confirmed').default(true).notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Relations
export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  images: many(productImages),
  variants: many(productVariants),
}));

export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, {
    fields: [productImages.productId],
    references: [products.id],
  }),
}));

export const productVariantsRelations = relations(productVariants, ({ one }) => ({
  product: one(products, {
    fields: [productVariants.productId],
    references: [products.id],
  }),
}));

export const customersRelations = relations(customers, ({ many }) => ({
  orders: many(orders),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  customer: one(customers, {
    fields: [orders.customerId],
    references: [customers.id],
  }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));
