// R.K FREE FIRE PK TOURNAMENTS - Backend Server
// Powered by Express.js (Node.js framework)

import express from "express";
import cors from "cors";
import mongoose from "mongoose";

const app = express();
app.use(express.json());
app.use(cors());

// MongoDB connection
mongoose
  .connect("mongodb+srv://<your_mongo_uri_here>")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

// ================== SCHEMAS ==================
const userSchema = new mongoose.Schema({
  email: String,
  password: String,
  coins: { type: Number, default: 100 },
  isAdmin: { type: Boolean, default: false },
});

const tournamentSchema = new mongoose.Schema({
  name: String,
  date: String,
  entryFee: Number,
  players: [String],
});

const User = mongoose.model("User", userSchema);
const Tournament = mongoose.model("Tournament", tournamentSchema);

// ================== ROUTES ==================

// Register
app.post("/register", async (req, res) => {
  const { email, password } = req.body;
  const existing = await User.findOne({ email });
  if (existing) return res.json({ message: "Email already registered" });

  const user = new User({ email, password });
  await user.save();
  res.json({ message: "Registration successful", user });
});

// Login
app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email, password });
  if (!user) return res.json({ message: "Invalid email or password" });
  res.json({ message: "Login successful", user });
});

// Create Tournament (Admin only)
app.post("/tournaments", async (req, res) => {
  const { name, date, entryFee } = req.body;
  const tournament = new Tournament({ name, date, entryFee, players: [] });
  await tournament.save();
  res.json({ message: "Tournament created", tournament });
});

// Join Tournament
app.post("/join", async (req, res) => {
  const { email, tournamentId } = req.body;
  const user = await User.findOne({ email });
  const tournament = await Tournament.findById(tournamentId);

  if (!user || !tournament) return res.json({ message: "Invalid request" });
  if (user.coins < tournament.entryFee)
    return res.json({ message: "Not enough coins" });

  user.coins -= tournament.entryFee;
  tournament.players.push(email);

  await user.save();
  await tournament.save();
  res.json({ message: "Joined successfully" });
});

// Get all tournaments
app.get("/tournaments", async (req, res) => {
  const tournaments = await Tournament.find();
  res.json(tournaments);
});

// ================== SERVER ==================
app.listen(5000, () => console.log("Server running on port 5000"));
