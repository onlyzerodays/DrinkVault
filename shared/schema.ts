import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, decimal, integer, timestamp, boolean, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const productTypeEnum = pgEnum('product_type', ['cerveja', 'vinho', 'destilado', 'refrigerante', 'agua', 'outros']);
export const movementTypeEnum = pgEnum('movement_type', ['entrada', 'saida', 'transferencia', 'ajuste', 'avaria']);
export const orderStatusEnum = pgEnum('order_status', ['pendente', 'confirmado', 'processando', 'embarcado', 'entregue', 'cancelado']);
export const customerTypeEnum = pgEnum('customer_type', ['pf', 'pj']);
export const channelEnum = pgEnum('channel', ['atacado', 'varejo', 'exportacao']);

// Products
export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: productTypeEnum("type").notNull(),
  brand: text("brand").notNull(),
  volume: text("volume").notNull(),
  barcode: text("barcode"),
  sku: text("sku").unique(),
  expiryDate: timestamp("expiry_date"),
  batch: text("batch"),
  supplierId: varchar("supplier_id").references(() => suppliers.id),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

// Customers
export const customers = pgTable("customers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: customerTypeEnum("type").notNull(),
  document: text("document").unique(), // CPF or CNPJ
  email: text("email"),
  phone: text("phone"),
  address: jsonb("address").$type<{
    street: string;
    number: string;
    city: string;
    state: string;
    zipCode: string;
    country?: string;
  }>(),
  fiscalData: jsonb("fiscal_data").$type<{
    cnpj?: string;
    inscricaoEstadual?: string;
    inscricaoMunicipal?: string;
  }>(),
  creditLimit: decimal("credit_limit", { precision: 10, scale: 2 }).default("0"),
  paymentTerms: integer("payment_terms").default(30), // days
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

// Suppliers
export const suppliers = pgTable("suppliers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  document: text("document").unique(), // CNPJ
  email: text("email"),
  phone: text("phone"),
  address: jsonb("address").$type<{
    street: string;
    number: string;
    city: string;
    state: string;
    zipCode: string;
  }>(),
  fiscalData: jsonb("fiscal_data").$type<{
    cnpj: string;
    inscricaoEstadual?: string;
  }>(),
  paymentTerms: integer("payment_terms").default(30), // days
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

// Inventory
export const inventory = pgTable("inventory", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").references(() => products.id).notNull(),
  quantity: integer("quantity").default(0).notNull(),
  minStock: integer("min_stock").default(0).notNull(),
  maxStock: integer("max_stock").default(1000).notNull(),
  location: text("location"),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

// Inventory Movements
export const inventoryMovements = pgTable("inventory_movements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").references(() => products.id).notNull(),
  type: movementTypeEnum("type").notNull(),
  quantity: integer("quantity").notNull(),
  reason: text("reason"),
  reference: text("reference"), // Order ID, Transfer ID, etc.
  userId: varchar("user_id").references(() => users.id),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

// Orders
export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderNumber: text("order_number").unique().notNull(),
  customerId: varchar("customer_id").references(() => customers.id).notNull(),
  status: orderStatusEnum("status").default('pendente').notNull(),
  channel: channelEnum("channel").default('varejo').notNull(),
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).default("0").notNull(),
  taxes: decimal("taxes", { precision: 10, scale: 2 }).default("0").notNull(),
  total: decimal("total", { precision: 10, scale: 2 }).default("0").notNull(),
  notes: text("notes"),
  shippingAddress: jsonb("shipping_address").$type<{
    street: string;
    number: string;
    city: string;
    state: string;
    zipCode: string;
    country?: string;
  }>(),
  deliveryDate: timestamp("delivery_date"),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

// Order Items
export const orderItems = pgTable("order_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").references(() => orders.id).notNull(),
  productId: varchar("product_id").references(() => products.id).notNull(),
  quantity: integer("quantity").notNull(),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
});

// Pricing
export const pricing = pgTable("pricing", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").references(() => products.id).notNull(),
  channel: channelEnum("channel").notNull(),
  cost: decimal("cost", { precision: 10, scale: 2 }).notNull(),
  margin: decimal("margin", { precision: 5, scale: 2 }).notNull(), // percentage
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  taxes: decimal("taxes", { precision: 5, scale: 2 }).default("0").notNull(), // percentage
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

// Users (existing)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email"),
  role: text("role").default('user').notNull(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

// Relations
export const productsRelations = relations(products, ({ one, many }) => ({
  supplier: one(suppliers, {
    fields: [products.supplierId],
    references: [suppliers.id],
  }),
  inventory: one(inventory, {
    fields: [products.id],
    references: [inventory.productId],
  }),
  movements: many(inventoryMovements),
  orderItems: many(orderItems),
  pricing: many(pricing),
}));

export const customersRelations = relations(customers, ({ many }) => ({
  orders: many(orders),
}));

export const suppliersRelations = relations(suppliers, ({ many }) => ({
  products: many(products),
}));

export const inventoryRelations = relations(inventory, ({ one }) => ({
  product: one(products, {
    fields: [inventory.productId],
    references: [products.id],
  }),
}));

export const inventoryMovementsRelations = relations(inventoryMovements, ({ one }) => ({
  product: one(products, {
    fields: [inventoryMovements.productId],
    references: [products.id],
  }),
  user: one(users, {
    fields: [inventoryMovements.userId],
    references: [users.id],
  }),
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

export const pricingRelations = relations(pricing, ({ one }) => ({
  product: one(products, {
    fields: [pricing.productId],
    references: [products.id],
  }),
}));

// Insert schemas
export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCustomerSchema = createInsertSchema(customers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSupplierSchema = createInsertSchema(suppliers).omit({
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
});

export const insertInventoryMovementSchema = createInsertSchema(inventoryMovements).omit({
  id: true,
  createdAt: true,
});

export const insertPricingSchema = createInsertSchema(pricing).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;

export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;

export type Supplier = typeof suppliers.$inferSelect;
export type InsertSupplier = z.infer<typeof insertSupplierSchema>;

export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;

export type Inventory = typeof inventory.$inferSelect;

export type InventoryMovement = typeof inventoryMovements.$inferSelect;
export type InsertInventoryMovement = z.infer<typeof insertInventoryMovementSchema>;

export type Pricing = typeof pricing.$inferSelect;
export type InsertPricing = z.infer<typeof insertPricingSchema>;

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});
