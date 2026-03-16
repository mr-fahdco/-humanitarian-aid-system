import { pgTable, serial, integer, numeric, timestamp, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { beneficiariesTable } from "./beneficiaries";
import { distributionCentersTable } from "./distribution-centers";
import { aidItemsTable } from "./aid-items";

export const distributionsTable = pgTable("distributions", {
  id: serial("id").primaryKey(),
  beneficiaryId: integer("beneficiary_id").notNull().references(() => beneficiariesTable.id),
  centerId: integer("center_id").references(() => distributionCentersTable.id),
  aidItemId: integer("aid_item_id").references(() => aidItemsTable.id),
  quantity: numeric("quantity", { precision: 10, scale: 2 }).notNull().default("1"),
  distributedAt: timestamp("distributed_at").notNull().defaultNow(),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertDistributionSchema = createInsertSchema(distributionsTable).omit({ id: true, createdAt: true });
export type InsertDistribution = z.infer<typeof insertDistributionSchema>;
export type Distribution = typeof distributionsTable.$inferSelect;
