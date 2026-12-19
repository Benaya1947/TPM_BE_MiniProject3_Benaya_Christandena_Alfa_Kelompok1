import { prisma } from "../src/utils/prismaClient.js";
import bcrypt from "bcrypt";

const categories = [
  "Microcontroller",
  "Sensor",
  "Accessories",
  "Tools",
  "Other",
];

const items = [
  {
    name: "Arduino Uno R3",
    quantity: 10,
    condition: "Good",
    location: "Lab A",
    categoryName: "Microcontroller",
  },
  {
    name: "ESP32 DevKit",
    quantity: 8,
    condition: "Good",
    location: "Lab A",
    categoryName: "Microcontroller",
  },
  {
    name: "Raspberry Pi Pico",
    quantity: 5,
    condition: "Good",
    location: "Lab B",
    categoryName: "Microcontroller",
  },
  {
    name: "NodeMCU ESP8266",
    quantity: 6,
    condition: "Fair",
    location: "Lab B",
    categoryName: "Microcontroller",
  },

  {
    name: "Ultrasonic HC-SR04",
    quantity: 15,
    condition: "Good",
    location: "Storage Room",
    categoryName: "Sensor",
  },
  {
    name: "DHT11 Sensor",
    quantity: 10,
    condition: "Good",
    location: "Storage Room",
    categoryName: "Sensor",
  },
  {
    name: "IR Sensor",
    quantity: 7,
    condition: "Fair",
    location: "Lab A",
    categoryName: "Sensor",
  },
  {
    name: "LDR Sensor",
    quantity: 12,
    condition: "Good",
    location: "Lab B",
    categoryName: "Sensor",
  },

  {
    name: "Jumper Wires",
    quantity: 25,
    condition: "Good",
    location: "Storage Room",
    categoryName: "Accessories",
  },
  {
    name: "Breadboard",
    quantity: 12,
    condition: "Good",
    location: "Lab A",
    categoryName: "Accessories",
  },
  {
    name: "USB Cable",
    quantity: 10,
    condition: "Fair",
    location: "Storage Room",
    categoryName: "Accessories",
  },
  {
    name: "9V Battery",
    quantity: 20,
    condition: "Good",
    location: "Storage Room",
    categoryName: "Accessories",
  },

  {
    name: "Digital Multimeter",
    quantity: 5,
    condition: "Good",
    location: "Lab A",
    categoryName: "Tools",
  },
  {
    name: "Soldering Iron",
    quantity: 4,
    condition: "Fair",
    location: "Lab B",
    categoryName: "Tools",
  },
  {
    name: "Wire Stripper",
    quantity: 3,
    condition: "Good",
    location: "Lab A",
    categoryName: "Tools",
  },
  {
    name: "Screwdriver Set",
    quantity: 6,
    condition: "Good",
    location: "Storage Room",
    categoryName: "Tools",
  },

  {
    name: "Power Supply",
    quantity: 3,
    condition: "Good",
    location: "Lab A",
    categoryName: "Other",
  },
  {
    name: "Relay Module",
    quantity: 8,
    condition: "Good",
    location: "Lab B",
    categoryName: "Other",
  },
  {
    name: "LCD 16x2",
    quantity: 6,
    condition: "Fair",
    location: "Storage Room",
    categoryName: "Other",
  },
  {
    name: "DC Motor",
    quantity: 10,
    condition: "Good",
    location: "Lab B",
    categoryName: "Other",
  },
];

async function main() {
  const hashedPassword = await bcrypt.hash("Password123!", 10);

  const demoUser = await prisma.user.upsert({
    where: {
      email: "demo@geartrack.com",
    },
    update: {},
    create: {
      email: "demo@geartrack.com",
      password: hashedPassword,
    },
  });

  const categoryIdByName = {};

  for (const name of categories) {
    const category = await prisma.category.upsert({
      where: { name: name },
      update: {},
      create: { name: name },
    });

    categoryIdByName[name] = category.id;
  }

  console.log("Categories inserted successfully!");

  const existingItems = await prisma.item.count();

  if (existingItems === 0) {
    await prisma.item.createMany({
      data: items.map(({ categoryName, ...item }) => ({
        ...item,
        categoryId: categoryIdByName[categoryName],
        userId: demoUser.id,
      })),
    });

    console.log("20 items inserted successfully!");
  } else {
    console.log(
      `Items already exist (${existingItems}), skipping item insertion.`,
    );
  }
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
