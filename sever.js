const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const hbs = require('hbs');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());

// Set view engine
app.set('view engine', 'hbs');

// Set views directory
app.set('views', path.join(__dirname, 'views'));

// Serve static files (CSS, images)
app.use(express.static("public"));

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/swap-app')
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

// Schemas
const ItemSchema = new mongoose.Schema({
  owner: String,
  name: String,
  description: String,
  status: { type: String, default: "available" }
});

const SwapSchema = new mongoose.Schema({
  item1: String,
  item2: String,
  status: { type: String, default: "pending" }
});

const Item = mongoose.model("Item", ItemSchema);
const Swap = mongoose.model("Swap", SwapSchema);

// ---- HBS ROUTES ----

// Home Page
app.get('/', (req, res) => {
  res.render('home', { title: "Welcome" });
});

// ---- API ROUTES ----

// Create new item
app.post('/items', async (req, res) => {
  const item = new Item(req.body);
  await item.save();
  res.json({ message: "Item created", item });
});

// Get all items
app.get('/items', async (req, res) => {
  const items = await Item.find();
  res.json(items);
});

// Create swap request
app.post('/swap', async (req, res) => {
  const swap = new Swap(req.body);
  await swap.save();
  res.json({ message: "Swap request created", swap });
});

// Approve swap
app.post('/swap/complete/:id', async (req, res) => {
  const swap = await Swap.findById(req.params.id);
  if (!swap) return res.status(404).json({ message: "Swap not found" });

  swap.status = "completed";
  await swap.save();

  await Item.findByIdAndUpdate(swap.item1, { status: "swapped" });
  await Item.findByIdAndUpdate(swap.item2, { status: "swapped" });

  res.json({ message: "Swap completed", swap });
});

app.listen(3000, () => console.log("Server running on port 3000"));
