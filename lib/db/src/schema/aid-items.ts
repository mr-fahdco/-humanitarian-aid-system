import { pgTable, serial, varchar, numeric, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const aidItemsTable = pgTable("aid_items", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  category: varchar("category", { length: 100 }),
  unit: varchar("unit", { length: 50 }),
  quantityPerFamily: numeric("quantity_per_family", { precision: 10, scale: 2 }).notNull().default("1"),
  description: text("description"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertAidItemSchema = createInsertSchema(aidItemsTable).omit({ id: true, createdAt: true });
export type InsertAidItem = z.infer<typeof insertAidItemSchema>;
export type AidItem = typeof aidItemsTable.$inferSelect;
