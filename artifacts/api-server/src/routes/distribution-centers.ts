import { Router } from "express";
import { db } from "@workspace/db";
import { distributionCentersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const rows = await db.select().from(distributionCentersTable).orderBy(distributionCentersTable.name);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = req.body;
    const [row] = await db.insert(distributionCentersTable).values({
      name: body.name,
      location: body.location ?? null,
      manager: body.manager ?? null,
      phone: body.phone ?? null,
      capacity: body.capacity ?? null,
      isActive: body.isActive ?? true,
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
    const [row] = await db.update(distributionCentersTable).set({
      name: body.name,
      location: body.location ?? null,
      manager: body.manager ?? null,
      phone: body.phone ?? null,
      capacity: body.capacity ?? null,
      isActive: body.isActive ?? true,
    }).where(eq(distributionCentersTable.id, id)).returning();
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(row);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(distributionCentersTable).where(eq(distributionCentersTable.id, id));
    res.json({ success: true, message: "تم الحذف بنجاح" });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
