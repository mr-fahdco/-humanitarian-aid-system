import { pgTable, serial, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const distributionCentersTable = pgTable("distribution_centers", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  location: varchar("location", { length: 500 }),
  manager: varchar("manager", { length: 255 }),
  phone: varchar("phone", { length: 50 }),
  capacity: integer("capacity"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertDistributionCenterSchema = createInsertSchema(distributionCentersTable).omit({ id: true, createdAt: true });
export type InsertDistributionCenter = z.infer<typeof insertDistributionCenterSchema>;
export type DistributionCenter = typeof distributionCentersTable.$inferSelect;
