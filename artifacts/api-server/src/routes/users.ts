import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, distributionCentersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const rows = await db
      .select({
        id: usersTable.id,
        username: usersTable.username,
        fullName: usersTable.fullName,
        email: usersTable.email,
        role: usersTable.role,
        centerId: usersTable.centerId,
        centerName: distributionCentersTable.name,
        isActive: usersTable.isActive,
        createdAt: usersTable.createdAt,
      })
      .from(usersTable)
      .leftJoin(distributionCentersTable, eq(usersTable.centerId, distributionCentersTable.id))
      .orderBy(usersTable.fullName);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = req.body;
    const [row] = await db.insert(usersTable).values({
      username: body.username,
      fullName: body.fullName,
      email: body.email ?? null,
      role: body.role ?? "operator",
      centerId: body.centerId ?? null,
      passwordHash: body.password ? `hashed_${body.password}` : "",
      isActive: body.isActive ?? true,
    }).returning();
    res.status(201).json({ ...row, centerName: null, passwordHash: undefined });
  } catch (err: any) {
    if (err.code === "23505") return res.status(409).json({ error: "اسم المستخدم مستخدم مسبقاً" });
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const body = req.body;
    const [row] = await db.update(usersTable).set({
      fullName: body.fullName,
      email: body.email ?? null,
      role: body.role,
      centerId: body.centerId ?? null,
      isActive: body.isActive ?? true,
    }).where(eq(usersTable.id, id)).returning();
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json({ ...row, centerName: null });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(usersTable).where(eq(usersTable.id, id));
    res.json({ success: true, message: "تم الحذف بنجاح" });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
