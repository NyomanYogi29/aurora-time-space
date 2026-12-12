import {
  AddOnPricingUnit,
  prisma,
  SpaceCategory,
  SpaceStatus,
} from "../../src/index";

interface SeedSpaceInput {
  id: string;
  venueId: string;
  slug: string;
  name: string;
  description: string;
  category: SpaceCategory;
  pricePerHour: number;
  capacity: number;
  status: SpaceStatus;
  images: string[];
  facilities: Array<{ name: string; icon?: string; notes?: string }>;
  additionalItems: Array<{
    name: string;
    description?: string;
    price: number;
    pricingUnit: AddOnPricingUnit;
    maxQty: number;
  }>;
}

export async function seedVenuesAndSpaces(vendorId: string): Promise<string[]> {
  const venues = [
    {
      id: "seed-venue-renon",
      vendorId,
      name: "Aurora Hub Renon",
      city: "Denpasar",
      address: "Jl. Raya Puputan No. 88, Renon, Denpasar Selatan",
      description:
        "Pusat ruang kerja & ruang rapat modern di jantung pemerintahan dan bisnis Denpasar.",
      isVerified: true,
    },
    {
      id: "seed-venue-ubud",
      vendorId,
      name: "Ubud Art & Work Sanctuary",
      city: "Gianyar",
      address: "Jl. Monkey Forest No. 42, Ubud, Gianyar",
      description:
        "Coworking dan creative glasshouse bernuansa tropis dengan koneksi fiber optik.",
      isVerified: true,
    },
    {
      id: "seed-venue-canggu",
      vendorId,
      name: "Echo Soundlab Canggu",
      city: "Badung",
      address: "Jl. Pantai Batu Bolong No. 105, Canggu, Kuta Utara",
      description:
        "Kompleks studio musik & podcast berstandar akustik profesional di Canggu.",
      isVerified: true,
    },
  ];

  for (const venue of venues) {
    await prisma.venue.upsert({
      where: { id: venue.id },
      update: {
        name: venue.name,
        city: venue.city,
        address: venue.address,
        description: venue.description,
        isVerified: venue.isVerified,
      },
      create: venue,
    });
  }

  const spaces: SeedSpaceInput[] = [
    {
      id: "seed-space-1",
      venueId: "seed-venue-renon",
      slug: "renon-executive-boardroom",
      name: "Renon Executive Boardroom",
      description:
        "Ruang rapat eksekutif kedap suara dengan meja konferensi kayu jati, layar 4K 75 inci, dan sistem konferensi video terintegrasi.",
      category: SpaceCategory.MEETING_ROOM,
      pricePerHour: 150000,
      capacity: 12,
      status: SpaceStatus.APPROVED,
      images: [
        "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=1200&q=80",
      ],
      facilities: [
        { name: "Wi-Fi Fiber 300 Mbps", icon: "wifi" },
        { name: "Smart TV 4K 75\"", icon: "monitor" },
        { name: "Whiteboard & Spidol", icon: "pen-tool" },
        { name: "AC Central", icon: "wind" },
      ],
      additionalItems: [
        {
          name: "Portable Full-HD Projector",
          description: "Termasuk kabel HDMI & USB-C adapter",
          price: 75000,
          pricingUnit: AddOnPricingUnit.PER_BOOKING,
          maxQty: 2,
        },
        {
          name: "Coffee Break & Mineral Water",
          description: "Kopi, teh, dan 2 pilihan snack per orang",
          price: 25000,
          pricingUnit: AddOnPricingUnit.PER_HOUR,
          maxQty: 12,
        },
      ],
    },
    {
      id: "seed-space-2",
      venueId: "seed-venue-renon",
      slug: "nusa-huddle-meeting-pod",
      name: "Nusa Huddle Meeting Pod",
      description:
        "Ruang diskusi ringkas untuk tim startup atau sesi wawancara, lengkap dengan pencahayaan natural dan akustik nyaman.",
      category: SpaceCategory.MEETING_ROOM,
      pricePerHour: 95000,
      capacity: 6,
      status: SpaceStatus.APPROVED,
      images: [
        "https://images.unsplash.com/photo-1577412647305-991150c7d163?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80",
      ],
      facilities: [
        { name: "Wi-Fi Fiber 300 Mbps", icon: "wifi" },
        { name: "LED Display 55\"", icon: "monitor" },
        { name: "Power Strip di Setiap Kursi", icon: "plug" },
      ],
      additionalItems: [
        {
          name: "Flipchart Stand & Spidol",
          description: "1 set kertas 20 lembar",
          price: 35000,
          pricingUnit: AddOnPricingUnit.PER_BOOKING,
          maxQty: 2,
        },
        {
          name: "Webcam 1080p Conference Kit",
          description: "Mikrofon omnidirectional USB",
          price: 20000,
          pricingUnit: AddOnPricingUnit.PER_HOUR,
          maxQty: 1,
        },
      ],
    },
    {
      id: "seed-space-3",
      venueId: "seed-venue-renon",
      slug: "aurora-focus-coworking-lounge",
      name: "Aurora Focus Coworking Lounge",
      description:
        "Area coworking ergonomis dengan meja kerja luas, kursi lumbar support, dan akses pantry kopi sepuasnya.",
      category: SpaceCategory.COWORKING_SPACE,
      pricePerHour: 45000,
      capacity: 18,
      status: SpaceStatus.APPROVED,
      images: [
        "https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80",
      ],
      facilities: [
        { name: "Wi-Fi Dual ISP 500 Mbps", icon: "wifi" },
        { name: "Kursi Ergonomis", icon: "armchair" },
        { name: "Free Flow Brewed Coffee", icon: "coffee" },
      ],
      additionalItems: [
        {
          name: "External Monitor 24\" IPS",
          description: "Resolusi 1080p + kabel HDMI",
          price: 15000,
          pricingUnit: AddOnPricingUnit.PER_HOUR,
          maxQty: 4,
        },
        {
          name: "Locker Penyimpanan Harian",
          description: "Kunci PIN digital",
          price: 20000,
          pricingUnit: AddOnPricingUnit.PER_BOOKING,
          maxQty: 4,
        },
      ],
    },
    {
      id: "seed-space-4",
      venueId: "seed-venue-ubud",
      slug: "ubud-canopy-coworking-deck",
      name: "Ubud Canopy Coworking Deck",
      description:
        "Ruang kerja semi-terbuka menghadap taman tropis Ubud, ideal untuk deep work, remote sprint, dan komunitas kreatif.",
      category: SpaceCategory.COWORKING_SPACE,
      pricePerHour: 65000,
      capacity: 14,
      status: SpaceStatus.APPROVED,
      images: [
        "https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
      ],
      facilities: [
        { name: "Wi-Fi Fiber 250 Mbps", icon: "wifi" },
        { name: "Pemandangan Taman Tropis", icon: "trees" },
        { name: "Stopkontak Universal", icon: "plug" },
      ],
      additionalItems: [
        {
          name: "Webcam & Ring Light Studio",
          description: "Cocok untuk live webinar / call",
          price: 25000,
          pricingUnit: AddOnPricingUnit.PER_HOUR,
          maxQty: 2,
        },
        {
          name: "Ubud Herbal Tea Set",
          description: "Teh serai & jahe hangat",
          price: 30000,
          pricingUnit: AddOnPricingUnit.PER_BOOKING,
          maxQty: 6,
        },
      ],
    },
    {
      id: "seed-space-5",
      venueId: "seed-venue-canggu",
      slug: "echo-analog-recording-suite-a",
      name: "Echo Analog Recording Suite A",
      description:
        "Studio rekaman dan latihan band dengan acoustic treatment penuh, drum kit Pearl Masters, dan console mixing 24-channel.",
      category: SpaceCategory.MUSIC_STUDIO,
      pricePerHour: 185000,
      capacity: 8,
      status: SpaceStatus.APPROVED,
      images: [
        "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?auto=format&fit=crop&w=1200&q=80",
      ],
      facilities: [
        { name: "Peredam Akustik Full Room", icon: "volume-2" },
        { name: "Pearl Masters Drum Kit", icon: "music" },
        { name: "Marshall & Fender Tube Amps", icon: "speaker" },
        { name: "Control Room Terpisah", icon: "sliders" },
      ],
      additionalItems: [
        {
          name: "Audio Engineer On-Duty",
          description: "Pendampingan tracking & rough mix",
          price: 100000,
          pricingUnit: AddOnPricingUnit.PER_HOUR,
          maxQty: 1,
        },
        {
          name: "Shure SM7B Vocal Mic Set",
          description: "Termasuk pop filter & boom arm",
          price: 60000,
          pricingUnit: AddOnPricingUnit.PER_BOOKING,
          maxQty: 3,
        },
      ],
    },
    {
      id: "seed-space-6",
      venueId: "seed-venue-canggu",
      slug: "canggu-podcast-vocal-booth",
      name: "Canggu Podcast & Vocal Booth",
      description:
        "Studio podcast 4 kursi dengan mikrofon kondensor broadcast, pencahayaan video softbox, dan acoustic panel kedap suara.",
      category: SpaceCategory.MUSIC_STUDIO,
      pricePerHour: 120000,
      capacity: 4,
      status: SpaceStatus.APPROVED,
      images: [
        "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=1200&q=80",
      ],
      facilities: [
        { name: "4x Broadcast Dynamic Mic", icon: "mic" },
        { name: "Rodecaster Pro II", icon: "sliders" },
        { name: "Dual Softbox Video Lighting", icon: "sun" },
      ],
      additionalItems: [
        {
          name: "Kamera Sony Alpha 4K + Operator",
          description: "Rekam video multi-angle podcast",
          price: 150000,
          pricingUnit: AddOnPricingUnit.PER_BOOKING,
          maxQty: 1,
        },
        {
          name: "Headphone Monitoring Extra",
          description: "Audio-Technica ATH-M50x",
          price: 20000,
          pricingUnit: AddOnPricingUnit.PER_HOUR,
          maxQty: 4,
        },
      ],
    },
    {
      id: "seed-space-7",
      venueId: "seed-venue-ubud",
      slug: "ubud-creative-glasshouse-studio",
      name: "Ubud Creative Glasshouse Studio",
      description:
        "Ruang kolaborasi berdinding kaca dengan pencahayaan alami 360 derajat, menunggu persetujuan kurasi Admin.",
      category: SpaceCategory.COWORKING_SPACE,
      pricePerHour: 85000,
      capacity: 10,
      status: SpaceStatus.PENDING_REVIEW,
      images: [
        "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80",
      ],
      facilities: [
        { name: "Wi-Fi Fiber 200 Mbps", icon: "wifi" },
        { name: "Meja Kolaborasi 10 Kursi", icon: "users" },
      ],
      additionalItems: [
        {
          name: "External Monitor 24\"",
          price: 15000,
          pricingUnit: AddOnPricingUnit.PER_HOUR,
          maxQty: 2,
        },
      ],
    },
    {
      id: "seed-space-8",
      venueId: "seed-venue-canggu",
      slug: "canggu-acoustic-jamming-room-b",
      name: "Canggu Acoustic Jamming Room B",
      description:
        "Ruang latihan akustik intim untuk solois, duo, dan trio. Diajukan vendor untuk demo moderasi Admin.",
      category: SpaceCategory.MUSIC_STUDIO,
      pricePerHour: 110000,
      capacity: 5,
      status: SpaceStatus.PENDING_REVIEW,
      images: [
        "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1200&q=80",
      ],
      facilities: [
        { name: "Digital Piano 88-Key", icon: "music" },
        { name: "Acoustic Treatment", icon: "volume-2" },
      ],
      additionalItems: [
        {
          name: "Gitar Akustik Taylor",
          price: 40000,
          pricingUnit: AddOnPricingUnit.PER_BOOKING,
          maxQty: 2,
        },
      ],
    },
  ];

  const seededSpaceIds: string[] = [];

  for (const sp of spaces) {
    const primaryImage = sp.images[0] ?? "";

    await prisma.space.upsert({
      where: { slug: sp.slug },
      update: {
        venueId: sp.venueId,
        name: sp.name,
        description: sp.description,
        category: sp.category,
        pricePerHour: sp.pricePerHour,
        capacity: sp.capacity,
        primaryImage,
        status: sp.status,
      },
      create: {
        id: sp.id,
        venueId: sp.venueId,
        slug: sp.slug,
        name: sp.name,
        description: sp.description,
        category: sp.category,
        pricePerHour: sp.pricePerHour,
        capacity: sp.capacity,
        primaryImage,
        status: sp.status,
      },
    });

    const spaceRecord = await prisma.space.findUniqueOrThrow({
      where: { slug: sp.slug },
      select: { id: true },
    });

    seededSpaceIds.push(spaceRecord.id);

    // Replace images, facilities, and additional items cleanly so re-seeding is idempotent
    await prisma.spaceImage.deleteMany({ where: { spaceId: spaceRecord.id } });
    await prisma.spaceImage.createMany({
      data: sp.images.slice(0, 3).map((url, index) => ({
        spaceId: spaceRecord.id,
        url,
        sortOrder: index,
      })),
    });

    await prisma.facility.deleteMany({ where: { spaceId: spaceRecord.id } });
    await prisma.facility.createMany({
      data: sp.facilities.map((facility) => ({
        spaceId: spaceRecord.id,
        name: facility.name,
        icon: facility.icon ?? null,
        notes: facility.notes ?? null,
      })),
    });

    const existingAddOns = await prisma.additionalItem.count({
      where: { spaceId: spaceRecord.id },
    });
    if (existingAddOns === 0) {
      await prisma.additionalItem.createMany({
        data: sp.additionalItems.map((item) => ({
          spaceId: spaceRecord.id,
          name: item.name,
          description: item.description ?? null,
          price: item.price,
          pricingUnit: item.pricingUnit,
          maxQty: item.maxQty,
          isActive: true,
        })),
      });
    }
  }

  console.info(
    `[seed:spaces] Upserted ${venues.length} venues & ${spaces.length} spaces (6 APPROVED, 2 PENDING_REVIEW)`,
  );

  return seededSpaceIds;
}
