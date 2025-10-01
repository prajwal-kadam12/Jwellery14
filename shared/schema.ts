import { pgTable, text, integer, boolean, json, numeric, timestamp, varchar, serial } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Login Table - For authentication
export const login = pgTable("login", {
  user_id: serial("user_id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  password: varchar("password", { length: 255 }), // Can be null for OAuth users
  created_at: timestamp("created_at").defaultNow().notNull(),
});

// User Details Table - Detailed user information (linked to Login)
export const userDetails = pgTable("user_details", {
  user_id: integer("user_id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  profile_image_link: text("profile_image_link"),
  created_at: timestamp("created_at").defaultNow().notNull(),
  updated_at: timestamp("updated_at").defaultNow().notNull(),
});

// Customer Details Table - Fetches data from User Details (FK to User Details)
export const customerDetails = pgTable("customer_details", {
  customer_id: serial("customer_id").primaryKey(),
  user_id: integer("user_id").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  profile_image_link: text("profile_image_link"),
  created_at: timestamp("created_at").defaultNow().notNull(),
  updated_at: timestamp("updated_at").defaultNow().notNull(),
});

// Order Details Table - Enhanced with all required fields (FK to User Details)
export const orderDetails = pgTable("order_details", {
  order_id: serial("order_id").primaryKey(),
  user_id: integer("user_id").notNull(),
  product_name: varchar("product_name", { length: 255 }).notNull(),
  product_image_link: text("product_image_link"),
  quantity: integer("quantity").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  payment_method: varchar("payment_method", { length: 50 }).notNull(), // COD, UPI, QR, etc.
  order_status: varchar("order_status", { length: 50 }).default("confirmed").notNull(),
  order_date: timestamp("order_date").defaultNow().notNull(),
  delivery_date: timestamp("delivery_date"),
  shipping_address: text("shipping_address").notNull(),
});

// Session storage table for passport sessions
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid", { length: 255 }).primaryKey(),
    sess: json("sess").notNull(),
    expire: timestamp("expire").notNull(),
  }
);

// Users Table - Enhanced with OAuth support
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  password: varchar("password", { length: 255 }), // Hashed password for local auth (null for OAuth users)
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 100 }),
  pincode: varchar("pincode", { length: 10 }),
  country: varchar("country", { length: 100 }).default("India"),
  dateOfBirth: timestamp("date_of_birth"),
  profileImage: text("profile_image"),
  // OAuth specific fields
  googleId: varchar("google_id", { length: 255 }),
  facebookId: varchar("facebook_id", { length: 255 }),
  provider: varchar("provider", { length: 50 }).notNull().default("local"), // 'google', 'facebook', 'local'
  providerId: varchar("provider_id", { length: 255 }), // ID from OAuth provider
  emailVerified: boolean("email_verified").default(true).notNull(), // OAuth providers are pre-verified
  isActive: boolean("is_active").default(true).notNull(),
  lastLogin: timestamp("last_login"),
  totalOrders: integer("total_orders").default(0).notNull(),
  totalSpent: numeric("total_spent", { precision: 10, scale: 2 }).default("0").notNull(),
  preferences: json("preferences").$type<{
    newsletter: boolean;
    smsNotifications: boolean;
    emailNotifications: boolean;
    favoriteCategories: string[];
  }>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Categories Table
export const categories = pgTable("categories", {
  id: varchar("id", { length: 100 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  image: text("image"),
  parentCategoryId: varchar("parent_category_id", { length: 100 }),
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Products Table
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  originalPrice: numeric("original_price", { precision: 10, scale: 2 }),
  categoryId: varchar("category_id", { length: 100 }),
  subcategoryId: varchar("subcategory_id", { length: 100 }),
  material: varchar("material", { length: 100 }),
  weight: varchar("weight", { length: 50 }),
  dimensions: varchar("dimensions", { length: 100 }),
  purity: varchar("purity", { length: 50 }),
  inStock: boolean("in_stock").default(true).notNull(),
  featured: boolean("featured").default(false).notNull(),
  rating: numeric("rating", { precision: 2, scale: 1 }).default("0").notNull(),
  reviewsCount: integer("reviews_count").default(0).notNull(),
  tags: json("tags").$type<string[]>(),
  images: json("images").$type<string[]>(),
  specifications: json("specifications").$type<Record<string, any>>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Product Images Table
export const productImages = pgTable("product_images", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull(),
  imageUrl: text("image_url").notNull(),
  isModelImage: boolean("is_model_image").default(false).notNull(),
  isPrimary: boolean("is_primary").default(false).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  altText: varchar("alt_text", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Orders Table
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderId: varchar("order_id", { length: 100 }).notNull().unique(),
  userId: integer("user_id"),
  customerName: varchar("customer_name", { length: 255 }).notNull(),
  customerEmail: varchar("customer_email", { length: 255 }).notNull(),
  customerPhone: varchar("customer_phone", { length: 20 }).notNull(),
  customerAddress: text("customer_address").notNull(),
  subtotal: numeric("subtotal", { precision: 10, scale: 2 }).notNull(),
  handlingFee: numeric("handling_fee", { precision: 10, scale: 2 }).default("0").notNull(),
  totalAmount: numeric("total_amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 10 }).default("INR").notNull(),
  paymentMethod: varchar("payment_method", { length: 50 }).notNull(), // 'razorpay' | 'cod'
  paymentStatus: varchar("payment_status", { length: 50 }).default("pending").notNull(), // 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled'
  orderStatus: varchar("order_status", { length: 50 }).default("confirmed").notNull(), // 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Order Items Table
export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull(),
  productId: integer("product_id").notNull(),
  productName: varchar("product_name", { length: 255 }).notNull(),
  productImage: text("product_image"),
  quantity: integer("quantity").notNull(),
  unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
  totalPrice: numeric("total_price", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// User Favorites Table
export const userFavorites = pgTable("user_favorites", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  productId: integer("product_id").notNull(),
  sessionId: varchar("session_id", { length: 255 }), // For guest users
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Cart Items Table (for persistent cart)
export const cartItems = pgTable("cart_items", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  sessionId: varchar("session_id", { length: 255 }), // For guest users
  productId: integer("product_id").notNull(),
  quantity: integer("quantity").default(1).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCategorySchema = createInsertSchema(categories).omit({
  createdAt: true,
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOrderItemSchema = createInsertSchema(orderItems).omit({
  id: true,
  createdAt: true,
});

export const insertUserFavoriteSchema = createInsertSchema(userFavorites).omit({
  id: true,
  createdAt: true,
});

export const insertCartItemSchema = createInsertSchema(cartItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// New table insert schemas
export const insertLoginSchema = createInsertSchema(login).omit({
  user_id: true,
  created_at: true,
});

export const insertUserDetailsSchema = createInsertSchema(userDetails).omit({
  user_id: true,
  created_at: true,
  updated_at: true,
});

export const insertCustomerDetailsSchema = createInsertSchema(customerDetails).omit({
  customer_id: true,
  created_at: true,
  updated_at: true,
});

export const insertOrderDetailsSchema = createInsertSchema(orderDetails).omit({
  order_id: true,
  order_date: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Category = typeof categories.$inferSelect;

export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;

export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;
export type OrderItem = typeof orderItems.$inferSelect;

export type InsertUserFavorite = z.infer<typeof insertUserFavoriteSchema>;
export type UserFavorite = typeof userFavorites.$inferSelect;

export type InsertCartItem = z.infer<typeof insertCartItemSchema>;
export type CartItem = typeof cartItems.$inferSelect;

// New table types
export type InsertLogin = z.infer<typeof insertLoginSchema>;
export type Login = typeof login.$inferSelect;

export type InsertUserDetails = z.infer<typeof insertUserDetailsSchema>;
export type UserDetails = typeof userDetails.$inferSelect;

export type InsertCustomerDetails = z.infer<typeof insertCustomerDetailsSchema>;
export type CustomerDetails = typeof customerDetails.$inferSelect;

export type InsertOrderDetails = z.infer<typeof insertOrderDetailsSchema>;
export type OrderDetails = typeof orderDetails.$inferSelect;
