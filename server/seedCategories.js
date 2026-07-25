// Seed script to create initial categories in the database
require("dotenv").config();
const mongoose = require("mongoose");
const Category = require("./Model/Category");

const categories = [
  {
    name: "Web Development",
    description:
      "Learn how to build modern, responsive web applications using the latest technologies like React, Node.js, and more.",
  },
  {
    name: "Mobile Development",
    description:
      "Master mobile app development for iOS and Android using React Native, Flutter, and native technologies.",
  },
  {
    name: "Data Science",
    description:
      "Explore data analysis, machine learning, and artificial intelligence with Python, TensorFlow, and more.",
  },
  {
    name: "Machine Learning",
    description:
      "Dive into machine learning algorithms, neural networks, and deep learning frameworks.",
  },
  {
    name: "DevOps",
    description:
      "Learn about CI/CD pipelines, containerization with Docker, Kubernetes, cloud infrastructure, and automation.",
  },
];

async function seedCategories() {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("Database connected");

    const existingCategories = await Category.find();
    if (existingCategories.length > 0) {
      console.log(
        `Found ${existingCategories.length} existing categories:`
      );
      existingCategories.forEach((cat) =>
        console.log(`  - ${cat.name} (${cat._id}) [${cat.courses.length} courses]`)
      );
      console.log("Skipping seed. Categories already exist.");
    } else {
      console.log("No categories found. Seeding...");
      for (const cat of categories) {
        const created = await Category.create(cat);
        console.log(`  Created: ${created.name} (${created._id})`);
      }
      console.log("Seeding complete!");
    }

    await mongoose.connection.close();
    console.log("Database connection closed.");
  } catch (error) {
    console.error("Error seeding categories:", error);
    process.exit(1);
  }
}

seedCategories();
