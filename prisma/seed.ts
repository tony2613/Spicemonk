import { PrismaClient } from "@prisma/client";
import crypto from "crypto";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function main() {
  console.log("Seeding SpiceRoute database...");

  // 1. Users (one for each role)
  const adminPassword = hashPassword("Admin@12345");
  const superAdmin = await prisma.user.upsert({
    where: { email: "admin@spiceroute.io" },
    update: {},
    create: {
      email: "admin@spiceroute.io",
      name: "Arjun Menon",
      passwordHash: adminPassword,
      role: "SUPER_ADMIN",
      department: "Executive",
    },
  });

  await prisma.user.upsert({
    where: { email: "ops@spiceroute.io" },
    update: {},
    create: {
      email: "ops@spiceroute.io",
      name: "Priya Nair",
      passwordHash: hashPassword("Ops@12345"),
      role: "ADMIN",
      department: "Export Operations",
    },
  });

  await prisma.user.upsert({
    where: { email: "qa@spiceroute.io" },
    update: {},
    create: {
      email: "qa@spiceroute.io",
      name: "Rohan Verma",
      passwordHash: hashPassword("Qa@12345"),
      role: "EMPLOYEE",
      department: "Quality Assurance",
    },
  });

  await prisma.user.upsert({
    where: { email: "viewer@spiceroute.io" },
    update: {},
    create: {
      email: "viewer@spiceroute.io",
      name: "Elena Richter",
      passwordHash: hashPassword("View@12345"),
      role: "VIEWER",
      department: "Trade Finance",
    },
  });

  // 2. Products (7 core spice varieties)
  const productsData = [
    {
      slug: "black-pepper",
      name: "Black Pepper",
      category: "Whole Spices",
      origin: "Malabar & Idukki, Kerala",
      shortSummary: "Bold, aromatic Malabar black pepper prized for high piperine and deep pungency.",
      description:
        "Sourced directly from smallholder estates in the Western Ghats of Kerala, our Black Pepper is sun-dried, machine-cleaned, and steam-sterilized on request. Ideal for European and North American retail packers, food processors, and oleoresin extractors.",
      grades: JSON.stringify(["MG1", "TGEB", "TGSEB", "500 G/L", "550 G/L", "570 G/L"]),
      packagingOptions: JSON.stringify(["25 kg PP bags", "50 kg jute sacks", "1000 kg jumbo bags", "Vacuum packs"]),
      specifications: JSON.stringify({ Moisture: "Max 11.5%", Piperine: "4.5% – 6.2%", "Volatile Oil": "Min 2.5%", "Foreign Matter": "Max 0.5%" }),
      certifications: JSON.stringify(["FSSAI", "Spices Board India", "ISO 22000", "Phytosanitary"]),
      pricePerKgUsd: 7.4,
      isFeatured: true,
    },
    {
      slug: "cardamom",
      name: "Cardamom",
      category: "Whole Spices",
      origin: "Cardamom Hills, Kerala",
      shortSummary: "Vibrant green Alleppey cardamom pods with intense sweet-spicy eucalyptus notes.",
      description:
        "Hand-harvested at peak maturity from high-altitude estates in Idukki, our green cardamom is gently cured in controlled drying rooms to lock in its bright emerald hue and rich essential oil content.",
      grades: JSON.stringify(["8mm Bold", "7-8mm", "6-7mm", "AGEB", "AGB"]),
      packagingOptions: JSON.stringify(["5 kg vacuum foil", "10 kg master carton", "25 kg multi-wall bag"]),
      specifications: JSON.stringify({ Moisture: "Max 10.5%", "Volatile Oil": "Min 5.5%", "Green Color": "90%+ retained", "Foreign Matter": "Max 0.3%" }),
      certifications: JSON.stringify(["FSSAI", "Spices Board India", "ISO 22000"]),
      pricePerKgUsd: 26.5,
      isFeatured: true,
    },
    {
      slug: "cloves",
      name: "Cloves",
      category: "Whole Spices",
      origin: "Kanyakumari & Nagercoil",
      shortSummary: "Hand-picked whole clove buds rich in eugenol with warm, sweet aroma.",
      description:
        "Our export-grade cloves feature unbroken heads, deep reddish-brown coloration, and naturally high oil yields suited for culinary blends, baking, and pharmaceutical distillation.",
      grades: JSON.stringify(["Handpicked Bold", "FAQ", "CG-1", "CG-2"]),
      packagingOptions: JSON.stringify(["25 kg jute bags", "50 kg PP bags", "10 kg corrugated cartons"]),
      specifications: JSON.stringify({ Moisture: "Max 12.0%", Eugenol: "15% – 18%", "Headless Cloves": "Max 2.0%", "Foreign Matter": "Max 0.5%" }),
      certifications: JSON.stringify(["FSSAI", "ISO 22000", "Phytosanitary"]),
      pricePerKgUsd: 11.2,
      isFeatured: true,
    },
    {
      slug: "cinnamon",
      name: "Cinnamon",
      category: "Bark & Quills",
      origin: "Western Ghats & Sri Lanka Partner Estates",
      shortSummary: "Delicate, fragrant cinnamon quills and cassia graded for global foodservice.",
      description:
        "Carefully peeled and rolled into uniform quills with low coumarin options, delivering refined sweetness for bakery chains, beverage brands, and specialty spice importers.",
      grades: JSON.stringify(["Alba", "C5 Special", "C4", "M4", "Cassia Split"]),
      packagingOptions: JSON.stringify(["10 kg bales", "25 kg master cartons", "Custom retail tubes"]),
      specifications: JSON.stringify({ Moisture: "Max 12.0%", "Volatile Oil": "Min 1.8%", "Ash Content": "Max 5.0%", "Foreign Matter": "Max 0.5%" }),
      certifications: JSON.stringify(["FSSAI", "ISO 22000", "Organic Ready"]),
      pricePerKgUsd: 14.8,
      isFeatured: true,
    },
    {
      slug: "turmeric",
      name: "Turmeric",
      category: "Roots & Powders",
      origin: "Erode & Sangli",
      shortSummary: "High-curcumin turmeric fingers and vibrant golden powder with zero adulteration.",
      description:
        "Sourced from GI-tagged growing belts in Tamil Nadu and Maharashtra, every batch is lab-tested for curcumin levels, heavy metals, and lead chromate absence.",
      grades: JSON.stringify(["Alleppey 5%+", "Erode Finger", "Salem Double Polished", "Powder 3%"]),
      packagingOptions: JSON.stringify(["25 kg kraft bags", "50 kg jute bags", "1000 kg FIBC totes"]),
      specifications: JSON.stringify({ Moisture: "Max 10.0%", Curcumin: "3.0% – 5.5%", "Total Ash": "Max 7.0%", "Foreign Matter": "Max 0.5%" }),
      certifications: JSON.stringify(["FSSAI", "Spices Board India", "ISO 22000", "Halal"]),
      pricePerKgUsd: 2.9,
      isFeatured: true,
    },
    {
      slug: "dry-ginger",
      name: "Dry Ginger",
      category: "Roots & Powders",
      origin: "Wayanad & Assam",
      shortSummary: "Clean-peeled bleached and unbleached dry ginger rich in gingerol.",
      description:
        "Our sun-cured dry ginger preserves intense citrusy heat and fibrous character, ideal for tea blending, nutraceutical extraction, and savory seasoning houses.",
      grades: JSON.stringify(["NUGC Unbleached", "NGC Bleached", "Cochin Split", "Powder 60 Mesh"]),
      packagingOptions: JSON.stringify(["25 kg PP bags", "50 kg jute sacks", "1000 kg jumbo bags"]),
      specifications: JSON.stringify({ Moisture: "Max 11.0%", "Volatile Oil": "Min 1.5%", "Calcium Oxide": "Max 2.0%", "Foreign Matter": "Max 0.5%" }),
      certifications: JSON.stringify(["FSSAI", "ISO 22000", "Phytosanitary"]),
      pricePerKgUsd: 4.6,
      isFeatured: false,
    },
    {
      slug: "nutmeg",
      name: "Nutmeg",
      category: "Whole Spices",
      origin: "Thrissur & Kottayam, Kerala",
      shortSummary: "Whole nutmeg with and without shell plus bright red mace from Kerala orchards.",
      description:
        "Sun-dried naturally over bamboo mats to prevent oil loss, our nutmeg is sorted by density and size to guarantee uniform aroma and zero insect damage.",
      grades: JSON.stringify(["ABCD", "80/85 Count", "110 Count", "Shrivelled", "With Shell"]),
      packagingOptions: JSON.stringify(["25 kg vacuum bags", "50 kg jute sacks", "10 kg cartons"]),
      specifications: JSON.stringify({ Moisture: "Max 10.0%", "Volatile Oil": "Min 6.5%", "Aflatoxin": "Below EU MRL", "Foreign Matter": "Max 0.3%" }),
      certifications: JSON.stringify(["FSSAI", "Spices Board India", "ISO 22000"]),
      pricePerKgUsd: 9.8,
      isFeatured: false,
    },
  ];

  const products = new Map<string, { id: string; pricePerKgUsd: number }>();
  for (const p of productsData) {
    const record = await prisma.product.upsert({
      where: { slug: p.slug },
      update: p,
      create: p,
    });
    products.set(p.slug, { id: record.id, pricePerKgUsd: record.pricePerKgUsd });
  }

  // 3. Warehouses
  const whKochi = await prisma.warehouse.upsert({
    where: { code: "WH-COK-01" },
    update: {},
    create: {
      code: "WH-COK-01",
      name: "Kochi Port Central Cold & Dry Hub",
      location: "Willingdon Island, Kochi",
      capacityMt: 450,
      usedMt: 312,
      temperatureC: 21.8,
      humidityPct: 48,
      status: "OPTIMAL",
    },
  });

  const whErode = await prisma.warehouse.upsert({
    where: { code: "WH-ERD-02" },
    update: {},
    create: {
      code: "WH-ERD-02",
      name: "Erode Spice Grading Facility",
      location: "Erode, Tamil Nadu",
      capacityMt: 300,
      usedMt: 198,
      temperatureC: 24.5,
      humidityPct: 52,
      status: "OPTIMAL",
    },
  });

  // 4. Suppliers
  const sup1 = await prisma.supplier.upsert({
    where: { code: "SUP-001" },
    update: {},
    create: {
      code: "SUP-001",
      name: "Malabar Hill Planters Co-op",
      contactPerson: "Suresh Kumar",
      email: "trade@malabarplanters.in",
      phone: "+91 4862 234 890",
      address: "Kattappana, Idukki, Kerala",
      region: "Kerala",
      rating: 4.8,
      onTimeRatePct: 96,
    },
  });

  const sup2 = await prisma.supplier.upsert({
    where: { code: "SUP-002" },
    update: {},
    create: {
      code: "SUP-002",
      name: "Erode Golden Agro Exports",
      contactPerson: "Karthik Subramanian",
      email: "sales@erodegolden.in",
      phone: "+91 424 225 6120",
      address: "Perundurai Road, Erode, TN",
      region: "Tamil Nadu",
      rating: 4.6,
      onTimeRatePct: 91,
    },
  });

  // 5. Inventory Batches
  const batchSeeds = [
    { batchNumber: "BP-2026-101", slug: "black-pepper", sup: sup1.id, wh: whKochi.id, grade: "TGSEB", qty: 18500, avail: 12000, res: 6500, status: "AVAILABLE" },
    { batchNumber: "BP-2026-102", slug: "black-pepper", sup: sup1.id, wh: whKochi.id, grade: "550 G/L", qty: 9200, avail: 9200, res: 0, status: "AVAILABLE" },
    { batchNumber: "CM-2026-204", slug: "cardamom", sup: sup1.id, wh: whKochi.id, grade: "8mm Bold", qty: 4200, avail: 2800, res: 1400, status: "AVAILABLE" },
    { batchNumber: "CL-2026-308", slug: "cloves", sup: sup1.id, wh: whKochi.id, grade: "Handpicked Bold", qty: 6800, avail: 4800, res: 2000, status: "AVAILABLE" },
    { batchNumber: "CN-2026-412", slug: "cinnamon", sup: sup1.id, wh: whKochi.id, grade: "C5 Special", qty: 3600, avail: 1900, res: 1700, status: "LOW_STOCK" },
    { batchNumber: "TR-2026-515", slug: "turmeric", sup: sup2.id, wh: whErode.id, grade: "Alleppey 5%+", qty: 42000, avail: 30000, res: 12000, status: "AVAILABLE" },
    { batchNumber: "DG-2026-603", slug: "dry-ginger", sup: sup2.id, wh: whErode.id, grade: "NUGC Unbleached", qty: 11400, avail: 8400, res: 3000, status: "AVAILABLE" },
    { batchNumber: "NM-2026-709", slug: "nutmeg", sup: sup1.id, wh: whKochi.id, grade: "ABCD", qty: 800, avail: 800, res: 0, status: "LOW_STOCK" },
  ];

  for (const b of batchSeeds) {
    const prod = products.get(b.slug)!;
    const batch = await prisma.inventoryBatch.upsert({
      where: { batchNumber: b.batchNumber },
      update: {},
      create: {
        batchNumber: b.batchNumber,
        productId: prod.id,
        supplierId: b.sup,
        warehouseId: b.wh,
        grade: b.grade,
        quantityKg: b.qty,
        availableKg: b.avail,
        reservedKg: b.res,
        unit: "kg",
        procurementDate: new Date("2026-10-15"),
        expiryDate: new Date("2028-10-15"),
        status: b.status,
      },
    });

    const existingQa = await prisma.qualityInspection.findFirst({ where: { batchId: batch.id } });
    if (!existingQa) {
      await prisma.qualityInspection.create({
        data: {
          batchId: batch.id,
          inspectorId: superAdmin.id,
          moisturePct: 10.2,
          foreignMatterPct: 0.25,
          colorAppearance: "Uniform export grade",
          aflatoxinResult: "Below 5 ppb (Pass)",
          pesticideResult: "Compliant EU MRL",
          microbialResult: "Negative Salmonella",
          status: b.batchNumber === "NM-2026-709" ? "PENDING" : "APPROVED",
          notes: "Standard pre-shipment lab verification completed.",
        },
      });
    }
  }

  // 6. Buyers
  const buyer1 = await prisma.buyer.upsert({
    where: { id: "buyer-hamburg-spice" },
    update: {},
    create: {
      id: "buyer-hamburg-spice",
      companyName: "Nordic Spice Imports GmbH",
      country: "Germany",
      contactPerson: "Markus Weber",
      email: "m.weber@nordicspice.de",
      phone: "+49 40 5550 1920",
      shippingAddress: "Speicherstadt Block C, 20457 Hamburg, Germany",
      billingAddress: "Speicherstadt Block C, 20457 Hamburg, Germany",
    },
  });

  const buyer2 = await prisma.buyer.upsert({
    where: { id: "buyer-rotterdam-foods" },
    update: {},
    create: {
      id: "buyer-rotterdam-foods",
      companyName: "Delta Culinary Trading B.V.",
      country: "Netherlands",
      contactPerson: "Sophie van Dijk",
      email: "procurement@deltaculinary.nl",
      phone: "+31 10 442 8810",
      shippingAddress: "Waalhaven Oostzijde 142, Rotterdam",
      billingAddress: "Waalhaven Oostzijde 142, Rotterdam",
    },
  });

  const buyer3 = await prisma.buyer.upsert({
    where: { id: "buyer-ny-botanicals" },
    update: {},
    create: {
      id: "buyer-ny-botanicals",
      companyName: "Hudson Botanicals LLC",
      country: "United States",
      contactPerson: "David Carter",
      email: "dcarter@hudsonbotanicals.com",
      phone: "+1 212 555 0184",
      shippingAddress: "88 Maritime Way, Newark, NJ 07114",
      billingAddress: "410 Lexington Ave, New York, NY 10174",
    },
  });

  const buyer4 = await prisma.buyer.upsert({
    where: { id: "buyer-dubai-gulf" },
    update: {},
    create: {
      id: "buyer-dubai-gulf",
      companyName: "Al Marina Global Foods LLC",
      country: "UAE",
      contactPerson: "Tariq Al Mansoor",
      email: "tariq@almarinafoods.ae",
      phone: "+971 4 388 9200",
      shippingAddress: "Jebel Ali Free Zone, Plot S214, Dubai",
      billingAddress: "Business Bay Tower 2, Dubai",
    },
  });

  // 7. Export Orders
  const orderSeeds = [
    { orderNumber: "EXP-2026-084", buyerId: buyer1.id, value: 118400, paymentStatus: "PAID", status: "DISPATCHED" },
    { orderNumber: "EXP-2026-085", buyerId: buyer2.id, value: 94250, paymentStatus: "PARTIAL", status: "PACKAGING" },
    { orderNumber: "EXP-2026-086", buyerId: buyer3.id, value: 162800, paymentStatus: "PENDING", status: "ORDER_CONFIRMED" },
    { orderNumber: "EXP-2026-087", buyerId: buyer4.id, value: 78600, paymentStatus: "PAID", status: "COMPLETED" },
  ];

  const orderMap = new Map<string, string>();
  for (const o of orderSeeds) {
    const rec = await prisma.exportOrder.upsert({
      where: { orderNumber: o.orderNumber },
      update: {},
      create: {
        orderNumber: o.orderNumber,
        buyerId: o.buyerId,
        totalValueUsd: o.value,
        paymentStatus: o.paymentStatus,
        status: o.status,
        orderDate: new Date("2026-12-02"),
        dueDate: new Date("2027-01-15"),
      },
    });
    orderMap.set(o.orderNumber, rec.id);

    if (o.paymentStatus === "PAID") {
      const existingPay = await prisma.payment.findFirst({ where: { orderId: rec.id } });
      if (!existingPay) {
        await prisma.payment.create({
          data: {
            orderId: rec.id,
            amountUsd: o.value,
            method: "WIRE_TRANSFER",
            status: "COMPLETED",
            reference: `WT-${o.orderNumber}`,
          },
        });
      }
    }
  }

  // 8. Containers & Shipments
  const containerSeeds = [
    { num: "MSKU 423198 5", type: "40ft High Cube", tare: 3800, max: 26500, util: 88, health: 94, temp: 21, hum: 46, status: "IN_TRANSIT" },
    { num: "YMLU 890123 4", type: "40ft Reefer", tare: 4200, max: 25800, util: 79, health: 91, temp: 18, hum: 44, status: "ACTIVE" },
    { num: "TCLU 559871 2", type: "20ft Standard", tare: 2280, max: 21700, util: 92, health: 89, temp: 23, hum: 49, status: "AT_PORT" },
    { num: "MSCU 765432 1", type: "40ft High Cube", tare: 3800, max: 26500, util: 64, health: 82, temp: 25, hum: 55, status: "DELAYED" },
  ];

  const shipmentSeeds = [
    { code: "SHP-2026-401", cNum: "MSKU 423198 5", ord: "EXP-2026-084", carrier: "Maersk Line", vessel: "MV Maersk Sentosa", orig: "Kochi (INCOK)", dest: "Hamburg (DEHAM)", country: "Germany", cargo: "Malabar Black Pepper TGSEB & Cardamom", wt: 21400, status: "IN_TRANSIT", prog: 68, etaDays: 9 },
    { code: "SHP-2026-402", cNum: "YMLU 890123 4", ord: "EXP-2026-085", carrier: "Hapag-Lloyd", vessel: "MV Express Berlin", orig: "Kochi (INCOK)", dest: "Rotterdam (NLRTM)", country: "Netherlands", cargo: "Alleppey Turmeric & Cloves", wt: 18900, status: "LOADED_ON_VESSEL", prog: 42, etaDays: 14 },
    { code: "SHP-2026-403", cNum: "TCLU 559871 2", ord: "EXP-2026-086", carrier: "MSC", vessel: "MV MSC Orion", orig: "Tuticorin (INTUT)", dest: "Newark (USEWR)", country: "United States", cargo: "Dry Ginger & Cinnamon Quills", wt: 16200, status: "AT_ORIGIN_PORT", prog: 28, etaDays: 22 },
    { code: "SHP-2026-404", cNum: "MSCU 765432 1", ord: "EXP-2026-087", carrier: "CMA CGM", vessel: "MV Gulf Horizon", orig: "Kochi (INCOK)", dest: "Jebel Ali (AEJEA)", country: "UAE", cargo: "Whole Black Pepper 550 G/L", wt: 14500, status: "CUSTOMS_CLEARANCE", prog: 88, etaDays: 2 },
  ];

  for (const c of containerSeeds) {
    await prisma.container.upsert({
      where: { containerNumber: c.num },
      update: {},
      create: {
        containerNumber: c.num,
        type: c.type,
        tareWeightKg: c.tare,
        maxPayloadKg: c.max,
        utilizationPct: c.util,
        healthPct: c.health,
        temperatureC: c.temp,
        humidityPct: c.hum,
        status: c.status,
      },
    });
  }

  for (const s of shipmentSeeds) {
    const container = await prisma.container.findUnique({ where: { containerNumber: s.cNum } });
    const orderId = orderMap.get(s.ord);
    if (!container || !orderId) continue;

    await prisma.shipment.upsert({
      where: { shipmentCode: s.code },
      update: {},
      create: {
        shipmentCode: s.code,
        containerId: container.id,
        orderId,
        shippingCompany: s.carrier,
        vesselName: s.vessel,
        originPort: s.orig,
        destinationPort: s.dest,
        destinationCountry: s.country,
        departureDate: new Date("2026-12-12"),
        eta: new Date(Date.now() + s.etaDays * 86400000),
        cargoDescription: s.cargo,
        cargoWeightKg: s.wt,
        status: s.status,
        progressPct: s.prog,
        trackingSource: "MANUAL",
      },
    });
  }

  // 9. Notifications & Activity Logs
  const notifCount = await prisma.notification.count();
  if (notifCount === 0) {
    await prisma.notification.createMany({
      data: [
        { title: "Low Stock Alert", message: "Nutmeg batch NM-2026-709 is below reorder level (800 kg remaining).", severity: "WARNING" },
        { title: "Shipment In Transit", message: "Container MSKU 423198 5 departed Kochi en route to Hamburg.", severity: "INFO" },
        { title: "Quality Approved", message: "Batch BP-2026-101 passed aflatoxin and pesticide screening.", severity: "SUCCESS" },
      ],
    });
  }

  const logCount = await prisma.activityLog.count();
  if (logCount === 0) {
    await prisma.activityLog.createMany({
      data: [
        { userId: superAdmin.id, action: "DISPATCHED", entity: "Shipment", entityId: "SHP-2026-401", details: "Dispatched 21.4 MT spice cargo to Hamburg, Germany" },
        { userId: superAdmin.id, action: "APPROVED", entity: "QualityInspection", entityId: "BP-2026-101", details: "Approved Black Pepper TGSEB batch for export allocation" },
        { userId: superAdmin.id, action: "PAYMENT_RECEIVED", entity: "ExportOrder", entityId: "EXP-2026-084", details: "Received wire transfer of $118,400 from Nordic Spice Imports GmbH" },
      ],
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
