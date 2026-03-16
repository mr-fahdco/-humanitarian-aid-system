import { db } from "@workspace/db";
import {
  beneficiariesTable,
  aidItemsTable,
  distributionCentersTable,
  usersTable,
  distributionsTable,
} from "@workspace/db/schema";
import { count } from "drizzle-orm";

async function seed() {
  const [{ total }] = await db.select({ total: count() }).from(distributionCentersTable);
  if (Number(total) > 0) {
    console.log("Database already seeded, skipping.");
    process.exit(0);
  }

  console.log("Seeding database...");

  const centers = await db.insert(distributionCentersTable).values([
    { name: "مركز توزيع المنطقة الشمالية", location: "المنطقة الشمالية، الحي الأول", manager: "أحمد محمد", phone: "0501234567", capacity: 500, isActive: true },
    { name: "مركز توزيع المنطقة الجنوبية", location: "المنطقة الجنوبية، الحي الثاني", manager: "فاطمة علي", phone: "0507654321", capacity: 400, isActive: true },
    { name: "مركز توزيع المنطقة الشرقية", location: "المنطقة الشرقية", manager: "خالد إبراهيم", phone: "0509876543", capacity: 300, isActive: true },
    { name: "مركز توزيع المنطقة الغربية", location: "المنطقة الغربية", manager: "نورا سالم", phone: "0502345678", capacity: 600, isActive: false },
  ]).returning();

  const items = await db.insert(aidItemsTable).values([
    { name: "سلة غذائية", category: "غذاء", unit: "سلة", quantityPerFamily: "1", description: "سلة غذائية أساسية تكفي لشهر" },
    { name: "بطانيات", category: "ملابس", unit: "قطعة", quantityPerFamily: "3", description: "بطانيات شتوية" },
    { name: "مياه معبأة", category: "مشروبات", unit: "علبة 20 لتر", quantityPerFamily: "2", description: "مياه نقية معبأة" },
    { name: "مواد تنظيف", category: "نظافة", unit: "طقم", quantityPerFamily: "1", description: "طقم مواد النظافة الأساسية" },
    { name: "دواء أساسي", category: "صحة", unit: "طقم", quantityPerFamily: "1", description: "حقيبة إسعافات أولية" },
  ]).returning();

  await db.insert(usersTable).values([
    { username: "admin", fullName: "مدير النظام", email: "admin@aid.gov", role: "admin", passwordHash: "hashed_admin123", isActive: true },
    { username: "supervisor1", fullName: "المشرف العام", email: "supervisor@aid.gov", role: "supervisor", centerId: centers[0].id, passwordHash: "hashed_pass123", isActive: true },
    { username: "operator1", fullName: "مشغل المركز الشمالي", role: "operator", centerId: centers[0].id, passwordHash: "hashed_pass123", isActive: true },
    { username: "operator2", fullName: "مشغل المركز الجنوبي", role: "operator", centerId: centers[1].id, passwordHash: "hashed_pass123", isActive: true },
  ]);

  const beneficiaries = await db.insert(beneficiariesTable).values([
    { nationalId: "1001234567", name: "محمد عبدالله الأحمدي", phone: "0551234567", address: "حي الروضة، شارع الملك فهد", familySize: 5, status: "active", centerId: centers[0].id, cardNumber: "BNF-001" },
    { nationalId: "1009876543", name: "عائشة سالم المطيري", phone: "0559876543", address: "حي العزيزية", familySize: 3, status: "active", centerId: centers[0].id, cardNumber: "BNF-002" },
    { nationalId: "1005432167", name: "إبراهيم يوسف القحطاني", phone: "0555432167", address: "حي النزهة", familySize: 7, status: "active", centerId: centers[1].id, cardNumber: "BNF-003" },
    { nationalId: "1007654321", name: "مريم خالد الغامدي", phone: "0557654321", address: "حي الشرق", familySize: 4, status: "active", centerId: centers[1].id, cardNumber: "BNF-004" },
    { nationalId: "1003456789", name: "عمر حسن الزهراني", phone: "0553456789", address: "حي الغرب", familySize: 6, status: "active", centerId: centers[2].id, cardNumber: "BNF-005" },
    { nationalId: "1008901234", name: "زينب محمد العتيبي", phone: "0558901234", address: "حي الوسط", familySize: 2, status: "inactive", centerId: centers[2].id, cardNumber: "BNF-006" },
    { nationalId: "1002345678", name: "علي صالح الدوسري", phone: "0552345678", address: "حي السلام", familySize: 8, status: "active", centerId: centers[0].id, cardNumber: "BNF-007" },
    { nationalId: "1004567890", name: "هنود عبدالعزيز الشهري", phone: "0554567890", address: "حي الفيصلية", familySize: 5, status: "active", centerId: centers[1].id, cardNumber: "BNF-008" },
  ]).returning();

  // Seed some distribution records
  const now = new Date();
  for (let i = 0; i < 15; i++) {
    const daysAgo = Math.floor(Math.random() * 30);
    const date = new Date(now);
    date.setDate(date.getDate() - daysAgo);

    await db.insert(distributionsTable).values({
      beneficiaryId: beneficiaries[i % beneficiaries.length].id,
      centerId: centers[i % centers.length].id,
      aidItemId: items[i % items.length].id,
      quantity: "1",
      distributedAt: date,
      notes: i % 3 === 0 ? "تم التوزيع بشكل طبيعي" : null,
    });
  }

  console.log("✅ Database seeded successfully!");
  process.exit(0);
}

seed().catch(err => {
  console.error("Seed failed:", err);
  process.exit(1);
});
