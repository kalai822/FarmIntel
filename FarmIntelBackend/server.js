const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());

// Utility: random price generator
function getTodayPrice(base, change) {
  const randomChange = Math.floor(Math.random() * change);
  return base + randomChange;
}

// Base price "database"
const basePrices = {
  Rice: { base: 2000, unit: "quintal", category: "Grain", risk: "Low" },
  Wheat: { base: 1900, unit: "quintal", category: "Grain", risk: "Low" },
  Tomato: { base: 30, unit: "kg", category: "Vegetable", risk: "High" },
  Potato: { base: 20, unit: "kg", category: "Vegetable", risk: "Medium" },
  Apple: { base: 90, unit: "kg", category: "Fruit", risk: "Medium" },
  Mango: { base: 70, unit: "kg", category: "Fruit", risk: "High" },
  Banana: { base: 40, unit: "kg", category: "Fruit", risk: "Medium" },
  Cotton: { base: 75, unit: "kg", category: "Commercial", risk: "Medium" }
};

// ROOT test
app.get("/", (req, res) => {
  res.send("FarmIntel Backend Running 🚜");
});

// 1️⃣ Crops Catalog API (for crops-catalog.html)
app.get("/api/prices", (req, res) => {
  const all = Object.keys(basePrices).map(crop => {
    const data = basePrices[crop];
    return {
      crop,
      category: data.category,
      price: `₹${getTodayPrice(data.base, 50)} / ${data.unit}`,
      risk: data.risk,
      updated: new Date().toDateString()
    };
  });

  res.json(all);
});

// 2️⃣ Price Prediction API (for price-prediction.html)
app.post("/api/predict", (req, res) => {
  const { crop } = req.body;

  const data = basePrices[crop];
  if (!data) {
    return res.json({ error: "Crop not found" });
  }

  const priceValue = getTodayPrice(data.base, 50);

  const result = {
    crop,
    category: data.category,
    price: `₹${priceValue} / ${data.unit}`,
    risk: data.risk,
    updated: new Date().toDateString()
  };

  // Store prediction (database simulation)
  fs.appendFileSync("predictions.json", JSON.stringify(result) + ",\n");

  res.json(result);
});

// 3️⃣ Prediction History API
app.get("/api/history", (req, res) => {
  if (!fs.existsSync("predictions.json")) {
    return res.send("No predictions yet");
  }

  const file = fs.readFileSync("predictions.json", "utf-8");
  res.send(file);
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log("Server running on http://localhost:" + PORT);
});