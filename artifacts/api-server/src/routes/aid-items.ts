import { Router } from "express";
import { db } from "@workspace/db";
import { aidItemsTable } from "@workspace/db/schema";
import { eq, ilike } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { search, category } = req.query as Record<string, string>;
    let rows = await db.select().from(aidItemsTable).orderBy(aidItemsTable.name);
    if (search) rows = rows.filter(r => r.name.includes(search));
    if (category) rows = rows.filter(r => r.category === category);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = req.body;
    const [row] = await db.insert(aidItemsTable).values({
      name: body.name,
      category: body.category ?? null,
      unit: body.unit ?? null,
      quantityPerFamily: String(body.quantityPerFamily ?? 1),
      description: body.description ?? null,
    }).returning();
    res.status(201).json(row);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const body = req.body;
    const [row] = await db.update(aidItemsTable).set({
      name: body.name,
      category: body.category ?? null,
      unit: body.unit ?? null,
      quantityPerFamily: String(body.quantityPerFamily ?? 1),
      description: body.description ?? null,
    }).where(eq(aidItemsTable.id, id)).returning();
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(row);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(aidItemsTable).where(eq(aidItemsTable.id, id));
    res.json({ success: true, message: "تم الحذف بنجاح" });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
