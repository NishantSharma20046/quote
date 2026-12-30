import { prisma } from "../src/lib/prisma.js";

interface SeedRequest {
  title: string;
  category: string;
  budget: number;
  city: string;
  quotes: { vendorName: string; amount: number }[];
}

const SEED_REQUESTS: SeedRequest[] = [
  {
    title: "AC Maintenance & Duct Cleaning",
    category: "Home Services",
    budget: 1200,
    city: "Dubai",
    quotes: [
      { vendorName: "CoolBreeze Technical Services LLC", amount: 950 },
      { vendorName: "Desert Air AC Maintenance", amount: 1050 },
      { vendorName: "Marina Home Care", amount: 1150 },
      { vendorName: "Al Barsha Duct Cleaning Co.", amount: 1200 },
      { vendorName: "FreshFlow Facilities Management", amount: 1350 },
    ],
  },
  {
    title: "Corporate Event Catering",
    category: "Events",
    budget: 15000,
    city: "Abu Dhabi",
    quotes: [
      { vendorName: "Corniche Catering Co.", amount: 13200 },
      { vendorName: "Saffron Table Events", amount: 13800 },
      { vendorName: "Al Reem Hospitality Services", amount: 14250 },
      { vendorName: "Capital Feast Caterers", amount: 14500 },
      { vendorName: "Yas Gourmet Kitchen", amount: 14900 },
      { vendorName: "Date Palm Banquets", amount: 15300 },
      { vendorName: "Mina Zayed Food Works", amount: 15750 },
      { vendorName: "Pearl Coast Catering", amount: 16400 },
    ],
  },
  {
    title: "Website Development & Design",
    category: "IT & Tech",
    budget: 9500,
    city: "Dubai",
    quotes: [
      { vendorName: "PixelDune Studio", amount: 7500 },
      { vendorName: "Falcon Web Solutions FZ-LLC", amount: 7900 },
      { vendorName: "Creek Digital Agency", amount: 8200 },
      { vendorName: "Skyline Software House", amount: 8500 },
      { vendorName: "Mirage Interactive", amount: 8800 },
      { vendorName: "Oryx Tech Labs", amount: 9000 },
      { vendorName: "JLT Code Crafters", amount: 9250 },
      { vendorName: "Sandstorm Creative", amount: 9500 },
      { vendorName: "Blue Dhow Digital", amount: 9800 },
      { vendorName: "Emirates Pixel Works", amount: 10200 },
      { vendorName: "Silicon Oasis Systems", amount: 10900 },
      { vendorName: "Downtown UX Collective", amount: 11500 },
    ],
  },
  {
    title: "Office Relocation & Packing",
    category: "Logistics",
    budget: 3200,
    city: "Sharjah",
    quotes: [
      { vendorName: "Al Majaz Movers & Packers", amount: 2800 },
      { vendorName: "SafeShift Relocation LLC", amount: 3150 },
      { vendorName: "Gulf Gate Logistics", amount: 3600 },
    ],
  },
];

async function main(): Promise<void> {
  const now = Date.now();
  for (const [index, { quotes, ...request }] of SEED_REQUESTS.entries()) {
    const createdAt = new Date(now - index * 60_000);
    const existing = await prisma.request.findFirst({
      where: { title: request.title },
      select: { id: true },
    });
    if (existing) {
      console.log(`Skipped "${request.title}" (already exists)`);
      continue;
    }
    await prisma.request.create({
      data: { ...request, createdAt, quotes: { create: quotes } },
    });
    console.log(`Created "${request.title}" with ${quotes.length} quotes`);
  }
}

try {
  await main();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
