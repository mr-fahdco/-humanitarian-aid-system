import { Router } from "express";
import { db } from "@workspace/db";
import { distributionsTable, beneficiariesTable, distributionCentersTable, aidItemsTable } from "@workspace/db/schema";
import { eq, count, sum, sql, gte, lte, and } from "drizzle-orm";

const router = Router();

router.get("/summary", async (req, res) => {
  try {
    const { dateFrom, dateTo, centerId } = req.query as Record<string, string>;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const [
      [{ totalBeneficiaries }],
      [{ activeBeneficiaries }],
      [{ totalDistributions }],
      [{ totalCenters }],
      [{ activeCenters }],
      [{ totalAidItems }],
      [{ distributionsToday }],
      [{ distributionsThisMonth }],
    ] = await Promise.all([
      db.select({ totalBeneficiaries: count() }).from(beneficiariesTable),
      db.select({ activeBeneficiaries: count() }).from(beneficiariesTable).where(eq(beneficiariesTable.status, "active")),
      db.select({ totalDistributions: count() }).from(distributionsTable),
      db.select({ totalCenters: count() }).from(distributionCentersTable),
      db.select({ activeCenters: count() }).from(distributionCentersTable).where(eq(distributionCentersTable.isActive, true)),
      db.select({ totalAidItems: count() }).from(aidItemsTable),
      db.select({ distributionsToday: count() }).from(distributionsTable).where(gte(distributionsTable.distributedAt, today)),
      db.select({ distributionsThisMonth: count() }).from(distributionsTable).where(gte(distributionsTable.distributedAt, startOfMonth)),
    ]);

    const totalFamiliesServed = Number(activeBeneficiaries);

    res.json({
      totalBeneficiaries: Number(totalBeneficiaries),
      activeBeneficiaries: Number(activeBeneficiaries),
      totalDistributions: Number(totalDistributions),
      totalFamiliesServed,
      totalCenters: Number(totalCenters),
      activeCenters: Number(activeCenters),
      totalAidItems: Number(totalAidItems),
      distributionsToday: Number(distributionsToday),
      distributionsThisMonth: Number(distributionsThisMonth),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/by-center", async (req, res) => {
  try {
    const rows = await db
      .select({
        centerId: distributionCentersTable.id,
        centerName: distributionCentersTable.name,
        distributionCount: count(distributionsTable.id),
        beneficiaryCount: sql<number>`COUNT(DISTINCT ${distributionsTable.beneficiaryId})`,
      })
      .from(distributionCentersTable)
      .leftJoin(distributionsTable, eq(distributionsTable.centerId, distributionCentersTable.id))
      .groupBy(distributionCentersTable.id, distributionCentersTable.name)
      .orderBy(distributionCentersTable.name);

    res.json(rows.map(r => ({
      centerId: r.centerId,
      centerName: r.centerName,
      distributionCount: Number(r.distributionCount),
      beneficiaryCount: Number(r.beneficiaryCount),
    })));
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/by-item", async (req, res) => {
  try {
    const rows = await db
      .select({
        itemId: aidItemsTable.id,
        itemName: aidItemsTable.name,
        totalQuantity: sum(distributionsTable.quantity),
        distributionCount: count(distributionsTable.id),
      })
      .from(aidItemsTable)
      .leftJoin(distributionsTable, eq(distributionsTable.aidItemId, aidItemsTable.id))
      .groupBy(aidItemsTable.id, aidItemsTable.name)
      .orderBy(aidItemsTable.name);

    res.json(rows.map(r => ({
      itemId: r.itemId,
      itemName: r.itemName,
      totalQuantity: Number(r.totalQuantity ?? 0),
      distributionCount: Number(r.distributionCount),
    })));
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/daily", async (req, res) => {
  try {
    const { days = "30" } = req.query as Record<string, string>;
    const daysNum = parseInt(days) || 30;
    const from = new Date();
    from.setDate(from.getDate() - daysNum);

    const rows = await db
      .select({
        date: sql<string>`DATE(${distributionsTable.distributedAt})::text`,
        count: count(),
      })
      .from(distributionsTable)
      .where(gte(distributionsTable.distributedAt, from))
      .groupBy(sql`DATE(${distributionsTable.distributedAt})`)
      .orderBy(sql`DATE(${distributionsTable.distributedAt})`);

    res.json(rows.map(r => ({ date: r.date, count: Number(r.count) })));
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
