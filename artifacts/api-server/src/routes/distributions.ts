import { Router } from "express";
import { db } from "@workspace/db";
import { distributionsTable, beneficiariesTable, distributionCentersTable, aidItemsTable } from "@workspace/db/schema";
import { eq, and, gte, lte, count, desc } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { centerId, beneficiaryId, dateFrom, dateTo, page = "1", limit = "50" } = req.query as Record<string, string>;
    const pageNum = parseInt(page) || 1;
    const limitNum = Math.min(parseInt(limit) || 50, 200);
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    if (centerId) conditions.push(eq(distributionsTable.centerId, parseInt(centerId)));
    if (beneficiaryId) conditions.push(eq(distributionsTable.beneficiaryId, parseInt(beneficiaryId)));
    if (dateFrom) conditions.push(gte(distributionsTable.distributedAt, new Date(dateFrom)));
    if (dateTo) conditions.push(lte(distributionsTable.distributedAt, new Date(dateTo)));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, [{ total }]] = await Promise.all([
      db
        .select({
          id: distributionsTable.id,
          beneficiaryId: distributionsTable.beneficiaryId,
          beneficiaryName: beneficiariesTable.name,
          beneficiaryNationalId: beneficiariesTable.nationalId,
          centerId: distributionsTable.centerId,
          centerName: distributionCentersTable.name,
          aidItemId: distributionsTable.aidItemId,
          aidItemName: aidItemsTable.name,
          quantity: distributionsTable.quantity,
          distributedAt: distributionsTable.distributedAt,
          notes: distributionsTable.notes,
          createdAt: distributionsTable.createdAt,
        })
        .from(distributionsTable)
        .leftJoin(beneficiariesTable, eq(distributionsTable.beneficiaryId, beneficiariesTable.id))
        .leftJoin(distributionCentersTable, eq(distributionsTable.centerId, distributionCentersTable.id))
        .leftJoin(aidItemsTable, eq(distributionsTable.aidItemId, aidItemsTable.id))
        .where(whereClause)
        .orderBy(desc(distributionsTable.distributedAt))
        .limit(limitNum)
        .offset(offset),
      db.select({ total: count() }).from(distributionsTable).where(whereClause),
    ]);

    res.json({ data: rows, total: Number(total), page: pageNum, limit: limitNum });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/scan", async (req, res) => {
  try {
    const { cardNumber, centerId, aidItemId } = req.body;

    const [beneficiary] = await db
      .select({
        id: beneficiariesTable.id,
        nationalId: beneficiariesTable.nationalId,
        name: beneficiariesTable.name,
        phone: beneficiariesTable.phone,
        address: beneficiariesTable.address,
        familySize: beneficiariesTable.familySize,
        status: beneficiariesTable.status,
        centerId: beneficiariesTable.centerId,
        centerName: distributionCentersTable.name,
        notes: beneficiariesTable.notes,
        cardNumber: beneficiariesTable.cardNumber,
        createdAt: beneficiariesTable.createdAt,
        updatedAt: beneficiariesTable.updatedAt,
      })
      .from(beneficiariesTable)
      .leftJoin(distributionCentersTable, eq(beneficiariesTable.centerId, distributionCentersTable.id))
      .where(eq(beneficiariesTable.cardNumber, cardNumber))
      .limit(1);

    if (!beneficiary) {
      return res.status(404).json({ error: "البطاقة غير مسجلة في النظام" });
    }

    if (beneficiary.status !== "active") {
      return res.status(400).json({ error: "المستفيد غير نشط" });
    }

    // Check if already distributed this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [lastDist] = await db
      .select({
        id: distributionsTable.id,
        beneficiaryId: distributionsTable.beneficiaryId,
        beneficiaryName: beneficiariesTable.name,
        beneficiaryNationalId: beneficiariesTable.nationalId,
        centerId: distributionsTable.centerId,
        centerName: distributionCentersTable.name,
        aidItemId: distributionsTable.aidItemId,
        aidItemName: aidItemsTable.name,
        quantity: distributionsTable.quantity,
        distributedAt: distributionsTable.distributedAt,
        notes: distributionsTable.notes,
        createdAt: distributionsTable.createdAt,
      })
      .from(distributionsTable)
      .leftJoin(beneficiariesTable, eq(distributionsTable.beneficiaryId, beneficiariesTable.id))
      .leftJoin(distributionCentersTable, eq(distributionsTable.centerId, distributionCentersTable.id))
      .leftJoin(aidItemsTable, eq(distributionsTable.aidItemId, aidItemsTable.id))
      .where(and(eq(distributionsTable.beneficiaryId, beneficiary.id), gte(distributionsTable.distributedAt, startOfMonth)))
      .orderBy(desc(distributionsTable.distributedAt))
      .limit(1);

    const alreadyDistributed = !!lastDist;

    res.json({
      beneficiary,
      alreadyDistributed,
      lastDistribution: lastDist ?? null,
      message: alreadyDistributed
        ? `تنبيه: تم توزيع مساعدة لهذا المستفيد هذا الشهر`
        : `المستفيد ${beneficiary.name} جاهز لاستلام المساعدة`,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = req.body;
    const [row] = await db.insert(distributionsTable).values({
      beneficiaryId: body.beneficiaryId,
      centerId: body.centerId ?? null,
      aidItemId: body.aidItemId ?? null,
      quantity: String(body.quantity ?? 1),
      distributedAt: body.distributedAt ? new Date(body.distributedAt) : new Date(),
      notes: body.notes ?? null,
    }).returning();
    res.status(201).json({ ...row, beneficiaryName: null, beneficiaryNationalId: null, centerName: null, aidItemName: null });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
