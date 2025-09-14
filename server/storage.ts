import { 
  products, customers, suppliers, orders, orderItems, inventory, inventoryMovements, pricing, users,
  type Product, type InsertProduct,
  type Customer, type InsertCustomer,
  type Supplier, type InsertSupplier,
  type Order, type InsertOrder,
  type OrderItem, type InsertOrderItem,
  type Inventory, type InventoryMovement, type InsertInventoryMovement,
  type Pricing, type InsertPricing,
  type User, type InsertUser
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, and, lt, sql, count } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Products
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  getProductByBarcode(barcode: string): Promise<Product | undefined>;

  // Customers
  getCustomers(): Promise<Customer[]>;
  getCustomer(id: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer>;
  deleteCustomer(id: string): Promise<void>;

  // Suppliers
  getSuppliers(): Promise<Supplier[]>;
  getSupplier(id: string): Promise<Supplier | undefined>;
  createSupplier(supplier: InsertSupplier): Promise<Supplier>;
  updateSupplier(id: string, supplier: Partial<InsertSupplier>): Promise<Supplier>;
  deleteSupplier(id: string): Promise<void>;

  // Orders
  getOrders(): Promise<(Order & { customer: Customer; itemCount: number })[]>;
  getOrder(id: string): Promise<(Order & { customer: Customer; items: (OrderItem & { product: Product })[] }) | undefined>;
  createOrder(order: InsertOrder, items: InsertOrderItem[]): Promise<Order>;
  updateOrderStatus(id: string, status: string): Promise<Order>;
  deleteOrder(id: string): Promise<void>;

  // Inventory
  getInventory(): Promise<(Inventory & { product: Product })[]>;
  getInventoryByProduct(productId: string): Promise<Inventory | undefined>;
  updateInventory(productId: string, quantity: number, reason: string, userId?: string): Promise<void>;
  getLowStockItems(): Promise<(Inventory & { product: Product })[]>;

  // Inventory Movements
  getInventoryMovements(): Promise<(InventoryMovement & { product: Product })[]>;
  createInventoryMovement(movement: InsertInventoryMovement): Promise<InventoryMovement>;

  // Pricing
  getPricing(): Promise<(Pricing & { product: Product })[]>;
  getProductPricing(productId: string): Promise<Pricing[]>;
  createPricing(pricing: InsertPricing): Promise<Pricing>;
  updatePricing(id: string, pricing: Partial<InsertPricing>): Promise<Pricing>;

  // Dashboard metrics
  getDashboardMetrics(): Promise<{
    totalInventory: number;
    todaySales: number;
    pendingOrders: number;
    lowStockAlerts: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Products
  async getProducts(): Promise<Product[]> {
    return await db.select().from(products).orderBy(desc(products.createdAt));
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    
    // Initialize inventory for the product
    await db.insert(inventory).values({
      productId: newProduct.id,
      quantity: 0,
      minStock: 10,
      maxStock: 1000,
    });

    return newProduct;
  }

  async updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product> {
    const [updatedProduct] = await db
      .update(products)
      .set({ ...product, updatedAt: sql`now()` })
      .where(eq(products.id, id))
      .returning();
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  async getProductByBarcode(barcode: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.barcode, barcode));
    return product || undefined;
  }

  // Customers
  async getCustomers(): Promise<Customer[]> {
    return await db.select().from(customers).orderBy(asc(customers.name));
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id));
    return customer || undefined;
  }

  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const [newCustomer] = await db.insert(customers).values(customer).returning();
    return newCustomer;
  }

  async updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer> {
    const [updatedCustomer] = await db
      .update(customers)
      .set({ ...customer, updatedAt: sql`now()` })
      .where(eq(customers.id, id))
      .returning();
    return updatedCustomer;
  }

  async deleteCustomer(id: string): Promise<void> {
    await db.delete(customers).where(eq(customers.id, id));
  }

  // Suppliers
  async getSuppliers(): Promise<Supplier[]> {
    return await db.select().from(suppliers).orderBy(asc(suppliers.name));
  }

  async getSupplier(id: string): Promise<Supplier | undefined> {
    const [supplier] = await db.select().from(suppliers).where(eq(suppliers.id, id));
    return supplier || undefined;
  }

  async createSupplier(supplier: InsertSupplier): Promise<Supplier> {
    const [newSupplier] = await db.insert(suppliers).values(supplier).returning();
    return newSupplier;
  }

  async updateSupplier(id: string, supplier: Partial<InsertSupplier>): Promise<Supplier> {
    const [updatedSupplier] = await db
      .update(suppliers)
      .set({ ...supplier, updatedAt: sql`now()` })
      .where(eq(suppliers.id, id))
      .returning();
    return updatedSupplier;
  }

  async deleteSupplier(id: string): Promise<void> {
    await db.delete(suppliers).where(eq(suppliers.id, id));
  }

  // Orders
  async getOrders(): Promise<(Order & { customer: Customer; itemCount: number })[]> {
    const result = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        customerId: orders.customerId,
        status: orders.status,
        channel: orders.channel,
        subtotal: orders.subtotal,
        taxes: orders.taxes,
        total: orders.total,
        notes: orders.notes,
        shippingAddress: orders.shippingAddress,
        deliveryDate: orders.deliveryDate,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
        customer: customers,
        itemCount: count(orderItems.id),
      })
      .from(orders)
      .leftJoin(customers, eq(orders.customerId, customers.id))
      .leftJoin(orderItems, eq(orders.id, orderItems.orderId))
      .groupBy(orders.id, customers.id)
      .orderBy(desc(orders.createdAt));

    return result as (Order & { customer: Customer; itemCount: number })[];
  }

  async getOrder(id: string): Promise<(Order & { customer: Customer; items: (OrderItem & { product: Product })[] }) | undefined> {
    const [order] = await db
      .select()
      .from(orders)
      .leftJoin(customers, eq(orders.customerId, customers.id))
      .where(eq(orders.id, id));

    if (!order) return undefined;

    const items = await db
      .select()
      .from(orderItems)
      .leftJoin(products, eq(orderItems.productId, products.id))
      .where(eq(orderItems.orderId, id));

    return {
      ...order.orders,
      customer: order.customers!,
      items: items.map(item => ({ ...item.order_items, product: item.products! })) as (OrderItem & { product: Product })[],
    };
  }

  async createOrder(order: InsertOrder, items: InsertOrderItem[]): Promise<Order> {
    const orderNumber = `ORD${Date.now()}`;
    const [newOrder] = await db.insert(orders).values({ ...order, orderNumber }).returning();

    if (items.length > 0) {
      const orderItemsWithId = items.map(item => ({ ...item, orderId: newOrder.id }));
      await db.insert(orderItems).values(orderItemsWithId);

      // Update inventory
      for (const item of items) {
        await this.updateInventory(item.productId, -item.quantity, `Venda - Pedido ${orderNumber}`);
      }
    }

    return newOrder;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    const [updatedOrder] = await db
      .update(orders)
      .set({ status: status as any, updatedAt: sql`now()` })
      .where(eq(orders.id, id))
      .returning();
    return updatedOrder;
  }

  async deleteOrder(id: string): Promise<void> {
    await db.delete(orderItems).where(eq(orderItems.orderId, id));
    await db.delete(orders).where(eq(orders.id, id));
  }

  // Inventory
  async getInventory(): Promise<(Inventory & { product: Product })[]> {
    const result = await db
      .select()
      .from(inventory)
      .leftJoin(products, eq(inventory.productId, products.id))
      .orderBy(asc(products.name));

    return result.map(item => ({ ...item.inventory, product: item.products! }));
  }

  async getInventoryByProduct(productId: string): Promise<Inventory | undefined> {
    const [item] = await db.select().from(inventory).where(eq(inventory.productId, productId));
    return item || undefined;
  }

  async updateInventory(productId: string, quantityChange: number, reason: string, userId?: string): Promise<void> {
    // Get current inventory
    const [currentInventory] = await db.select().from(inventory).where(eq(inventory.productId, productId));
    
    if (!currentInventory) {
      // Create initial inventory record
      await db.insert(inventory).values({
        productId,
        quantity: Math.max(0, quantityChange),
        minStock: 10,
        maxStock: 1000,
      });
    } else {
      // Update existing inventory
      const newQuantity = Math.max(0, currentInventory.quantity + quantityChange);
      await db
        .update(inventory)
        .set({ quantity: newQuantity, updatedAt: sql`now()` })
        .where(eq(inventory.productId, productId));
    }

    // Record movement
    await this.createInventoryMovement({
      productId,
      type: quantityChange > 0 ? 'entrada' : 'saida',
      quantity: Math.abs(quantityChange),
      reason,
      userId,
    });
  }

  async getLowStockItems(): Promise<(Inventory & { product: Product })[]> {
    const result = await db
      .select()
      .from(inventory)
      .leftJoin(products, eq(inventory.productId, products.id))
      .where(sql`${inventory.quantity} <= ${inventory.minStock}`)
      .orderBy(asc(inventory.quantity));

    return result.map(item => ({ ...item.inventory, product: item.products! }));
  }

  // Inventory Movements
  async getInventoryMovements(): Promise<(InventoryMovement & { product: Product })[]> {
    const result = await db
      .select()
      .from(inventoryMovements)
      .leftJoin(products, eq(inventoryMovements.productId, products.id))
      .orderBy(desc(inventoryMovements.createdAt))
      .limit(50);

    return result.map(item => ({ ...item.inventory_movements, product: item.products! }));
  }

  async createInventoryMovement(movement: InsertInventoryMovement): Promise<InventoryMovement> {
    const [newMovement] = await db.insert(inventoryMovements).values(movement).returning();
    return newMovement;
  }

  // Pricing
  async getPricing(): Promise<(Pricing & { product: Product })[]> {
    const result = await db
      .select()
      .from(pricing)
      .leftJoin(products, eq(pricing.productId, products.id))
      .where(eq(pricing.isActive, true))
      .orderBy(asc(products.name));

    return result.map(item => ({ ...item.pricing, product: item.products! }));
  }

  async getProductPricing(productId: string): Promise<Pricing[]> {
    return await db.select().from(pricing).where(and(eq(pricing.productId, productId), eq(pricing.isActive, true)));
  }

  async createPricing(pricingData: InsertPricing): Promise<Pricing> {
    const [newPricing] = await db.insert(pricing).values(pricingData).returning();
    return newPricing;
  }

  async updatePricing(id: string, pricingData: Partial<InsertPricing>): Promise<Pricing> {
    const [updatedPricing] = await db
      .update(pricing)
      .set({ ...pricingData, updatedAt: sql`now()` })
      .where(eq(pricing.id, id))
      .returning();
    return updatedPricing;
  }

  // Dashboard metrics
  async getDashboardMetrics(): Promise<{
    totalInventory: number;
    todaySales: number;
    pendingOrders: number;
    lowStockAlerts: number;
  }> {
    const [totalInventoryResult] = await db
      .select({ total: sql<number>`sum(${inventory.quantity})` })
      .from(inventory);

    const [todaySalesResult] = await db
      .select({ total: sql<number>`coalesce(sum(${orders.total}), 0)` })
      .from(orders)
      .where(sql`date(${orders.createdAt}) = current_date`);

    const [pendingOrdersResult] = await db
      .select({ count: count() })
      .from(orders)
      .where(eq(orders.status, 'pendente'));

    const [lowStockAlertsResult] = await db
      .select({ count: count() })
      .from(inventory)
      .where(sql`${inventory.quantity} <= ${inventory.minStock}`);

    return {
      totalInventory: totalInventoryResult?.total || 0,
      todaySales: parseFloat(todaySalesResult?.total?.toString() || '0'),
      pendingOrders: pendingOrdersResult?.count || 0,
      lowStockAlerts: lowStockAlertsResult?.count || 0,
    };
  }
}

export const storage = new DatabaseStorage();
