import { 
  type User, 
  type InsertUser,
  type Product,
  type InsertProduct,
  type Category,
  type InsertCategory,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
  type UserFavorite,
  type InsertUserFavorite,
  type CartItem,
  type InsertCartItem
} from "@shared/schema";
import { JsonStorage } from "./json-storage";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserById(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<InsertUser>): Promise<User | undefined>;
  updateUserStats(userId: number, orderAmount: number): Promise<void>;
  
  // Product operations
  getProducts(categoryId?: string, subcategoryId?: string): Promise<Product[]>;
  getFeaturedProducts(): Promise<Product[]>;
  getProduct(id: number): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  searchProducts(query: string): Promise<Product[]>;
  
  // Category operations
  getCategories(): Promise<Category[]>;
  getCategory(id: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  
  // Order operations
  createOrder(order: InsertOrder): Promise<Order>;
  createOrderItems(items: InsertOrderItem[]): Promise<OrderItem[]>;
  getOrder(orderId: string): Promise<Order | undefined>;
  getUserOrders(userId: number): Promise<Order[]>;
  getOrderItems(orderId: number): Promise<OrderItem[]>;
  
  // Favorites operations
  addFavorite(favorite: InsertUserFavorite): Promise<UserFavorite>;
  removeFavorite(userId: number | null, sessionId: string | null, productId: number): Promise<void>;
  getUserFavorites(userId: number | null, sessionId: string | null): Promise<UserFavorite[]>;
  
  // Cart operations
  addToCart(cartItem: InsertCartItem): Promise<CartItem>;
  updateCartItem(id: number, quantity: number): Promise<CartItem | undefined>;
  removeFromCart(id: number): Promise<void>;
  getUserCart(userId: number | null, sessionId: string | null): Promise<CartItem[]>;
  clearUserCart(userId: number | null, sessionId: string | null): Promise<void>;
}

import { DatabaseStorage } from "./database-storage";
import { MySQLStorage } from "./mysql-storage";

// Use MySQL storage if STORAGE=mysql or if DATABASE_URL contains mysql
const shouldUseMySQL = process.env.STORAGE === 'mysql' || 
                       (process.env.DATABASE_URL && process.env.DATABASE_URL.includes('mysql'));

export const storage = shouldUseMySQL ? new MySQLStorage() : new DatabaseStorage();
