import { Router } from "express";
import { db } from "@workspace/db";
import { beneficiariesTable, distributionCentersTable } from "@workspace/db/schema";
import { eq, ilike, or, and, count, sql } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { search, status, centerId, page = "1", limit = "50" } = req.query as Record<string, string>;
    const pageNum = parseInt(page) || 1;
    const limitNum = Math.min(parseInt(limit) || 50, 200);
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    if (search) {
      conditions.push(or(ilike(beneficiariesTable.name, `%${search}%`), ilike(beneficiariesTable.nationalId, `%${search}%`)));
    }
    if (status) conditions.push(eq(beneficiariesTable.status, status));
    if (centerId) conditions.push(eq(beneficiariesTable.centerId, parseInt(centerId)));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, [{ total }]] = await Promise.all([
      db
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
        .where(whereClause)
        .limit(limitNum)
        .offset(offset)
        .orderBy(beneficiariesTable.createdAt),
      db.select({ total: count() }).from(beneficiariesTable).where(whereClause),
    ]);

    res.json({ data: rows, total: Number(total), page: pageNum, limit: limitNum });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/import", async (req, res) => {
  try {
    const { records } = req.body as { records: any[] };
    let imported = 0;
    let skipped = 0;
    const errors: string[] = [];

    for (const rec of records) {
      try {
        const existing = await db.select({ id: beneficiariesTable.id }).from(beneficiariesTable).where(eq(beneficiariesTable.nationalId, rec.nationalId)).limit(1);
        if (existing.length > 0) {
          skipped++;
          continue;
        }
        await db.insert(beneficiariesTable).values({
          nationalId: String(rec.nationalId),
          name: String(rec.name),
          phone: rec.phone ? String(rec.phone) : null,
          address: rec.address ? String(rec.address) : null,
          familySize: parseInt(rec.familySize) || 1,
          status: rec.status || "active",
          centerId: rec.centerId ? parseInt(rec.centerId) : null,
          notes: rec.notes ? String(rec.notes) : null,
          cardNumber: rec.cardNumber ? String(rec.cardNumber) : null,
        });
        imported++;
      } catch (e: any) {
        errors.push(`خطأ في السجل ${rec.nationalId}: ${e.message}`);
      }
    }

    res.json({ imported, skipped, errors });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = req.body;
    const [row] = await db.insert(beneficiariesTable).values({
      nationalId: body.nationalId,
      name: body.name,
      phone: body.phone ?? null,
      address: body.address ?? null,
      familySize: body.familySize ?? 1,
      status: body.status ?? "active",
      centerId: body.centerId ?? null,
      notes: body.notes ?? null,
      cardNumber: body.cardNumber ?? null,
    }).returning();
    res.status(201).json({ ...row, centerName: null });
  } catch (err: any) {
    console.error(err);
    if (err.code === "23505") return res.status(409).json({ error: "الرقم الوطني مسجل مسبقاً" });
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [row] = await db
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
      .where(eq(beneficiariesTable.id, id))
      .limit(1);

    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(row);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const body = req.body;
    const [row] = await db.update(beneficiariesTable).set({
      nationalId: body.nationalId,
      name: body.name,
      phone: body.phone ?? null,
      address: body.address ?? null,
      familySize: body.familySize,
      status: body.status,
      centerId: body.centerId ?? null,
      notes: body.notes ?? null,
      cardNumber: body.cardNumber ?? null,
      updatedAt: new Date(),
    }).where(eq(beneficiariesTable.id, id)).returning();
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json({ ...row, centerName: null });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(beneficiariesTable).where(eq(beneficiariesTable.id, id));
    res.json({ success: true, message: "تم الحذف بنجاح" });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
