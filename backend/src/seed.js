require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Admin = require("./models/Admin");
const Cake = require("./models/Cake");
const Branch = require("./models/Branch");

// Replace these names, addresses, and WhatsApp numbers (country code + digits only)
const SAMPLE_BRANCHES = [
  {
    name: "Kozhikode",
    slug: "shop1",
    whatsappNumber: "919656586984",
    address: "Mavoor Road, Kozhikode, Kerala",
    isActive: true,
  },
  {
    name: "Kochi",
    slug: "shop2",
    whatsappNumber: "919656586984",
    address: "MG Road, Ernakulam, Kochi, Kerala",
    isActive: true,
  },
  {
    name: "Thrissur",
    slug: "shop3",
    whatsappNumber: "919656586984",
    address: "Round North, Thrissur, Kerala",
    isActive: true,
  },
  {
    name: "Kannur",
    slug: "shop4",
    whatsappNumber: "919656586984",
    address: "Fort Road, Kannur, Kerala",
    isActive: true,
  },
  {
    name: "Malappuram",
    slug: "shop5",
    whatsappNumber: "919656586984",
    address: "Up Hill, Malappuram, Kerala",
    isActive: true,
  },
];

const SAMPLE_CAKES = [
  {
    name: "Belgian Chocolate Truffle",
    category: "Birthday",
    description:
      "Rich dark chocolate sponge layered with silky 55% Belgian ganache and glossy chocolate drip.",
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80",
    flavours: ["Chocolate Truffle", "Dark Mocha", "Hazelnut Choco"],
    pricing: [
      { unit: "Half Kg", price: 550 },
      { unit: "1 Kg", price: 1050 },
      { unit: "2 Kg", price: 1990 },
    ],
    inStock: true,
  },
  {
    name: "Velvet Berry Celebration",
    category: "Anniversary",
    description:
      "Classic red velvet sponge frosted in lightly sweetened cream cheese with fresh berry glaze.",
    image:
      "https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?auto=format&fit=crop&w=900&q=80",
    flavours: ["Red Velvet", "Strawberry Cream", "White Chocolate"],
    pricing: [
      { unit: "Half Kg", price: 620 },
      { unit: "1 Kg", price: 1180 },
      { unit: "2 Kg", price: 2250 },
    ],
    inStock: true,
  },
  {
    name: "Classic Black Forest",
    category: "Birthday",
    description:
      "Light cocoa layers soaked in cherry compote, whipped chantilly cream, and shaved dark chocolate.",
    image:
      "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=900&q=80",
    flavours: ["Black Forest", "Vancho", "White Forest"],
    pricing: [
      { unit: "Half Kg", price: 480 },
      { unit: "1 Kg", price: 890 },
      { unit: "2 Kg", price: 1690 },
    ],
    inStock: true,
  },
  {
    name: "Floral Ivory Tier Cake",
    category: "Wedding",
    description:
      "Elegant multi-tier buttercream celebration cake accented with delicate sugar florals.",
    image:
      "https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=900&q=80",
    flavours: ["Vanilla Bean", "Almond Praline", "Lemon Elderflower"],
    pricing: [
      { unit: "2 Kg", price: 2900 },
      { unit: "3 Kg", price: 4200 },
      { unit: "5 Kg", price: 6800 },
    ],
    inStock: true,
  },
  {
    name: "Salted Caramel Swirl Cupcakes",
    category: "Cupcakes",
    description:
      "Moist brown-butter cupcakes topped with fluffy caramel cream swirl and sea salt flakes.",
    image:
      "https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&w=900&q=80",
    flavours: ["Salted Caramel", "Vanilla Bean", "Double Chocolate"],
    pricing: [
      { unit: "Piece", price: 95 },
      { unit: "Box of 6", price: 520 },
      { unit: "Box of 12", price: 980 },
    ],
    inStock: true,
  },
  {
    name: "Biscoff Cheesecake Slice",
    category: "Pastry",
    description:
      "Creamy baked cheesecake on a spiced biscuit crust finished with warm Lotus Biscoff spread.",
    image:
      "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=900&q=80",
    flavours: ["Biscoff", "Blueberry", "Classic Vanilla"],
    pricing: [
      { unit: "Piece", price: 180 },
      { unit: "Half Kg", price: 780 },
      { unit: "1 Kg", price: 1490 },
    ],
    inStock: false,
  },
];

const seed = async () => {
  try {
    await connectDB();

    const adminName = process.env.ADMIN_NAME || "Bakery Owner";
    const adminEmail = (process.env.ADMIN_EMAIL || "owner@cake.shop").toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMe@123";

    const existingAdmin = await Admin.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      await Admin.create({
        name: adminName,
        email: adminEmail,
        password: hashedPassword,
      });
      console.log(`Admin created: ${adminEmail} / ${adminPassword}`);
    } else {
      console.log(`Admin already exists: ${adminEmail}`);
    }

    const cakeCount = await Cake.countDocuments();
    if (cakeCount === 0) {
      await Cake.insertMany(SAMPLE_CAKES);
      console.log(`Seeded ${SAMPLE_CAKES.length} sample cakes.`);
    } else {
      console.log(`Skipping sample cakes (found ${cakeCount} existing cakes).`);
    }

    let createdBranches = 0;
    for (const branchData of SAMPLE_BRANCHES) {
      const result = await Branch.updateOne(
        { slug: branchData.slug },
        { $setOnInsert: branchData },
        { upsert: true }
      );
      if (result.upsertedCount > 0) createdBranches += 1;
    }
    if (createdBranches > 0) {
      console.log(`Seeded ${createdBranches} branch(es).`);
    } else {
      console.log("All 5 sample branches already exist.");
    }

    console.log("Seed complete.");
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();
