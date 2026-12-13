const express = require("express");
const mongoose = require("mongoose");
const Person = require("../models/Person");
const Expense = require("../models/Expense");

const router = express.Router();

// GET /api/people
router.get("/", async (req, res) => {
  try {
    const people = await Person.find().sort({ createdAt: 1 });
    res.status(200).json(people);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/people
router.post("/", async (req, res) => {
  try {
    const name = (req.body.name || "").toString().trim();
    if (!name) return res.status(400).json({ error: "Name is required" });

    const count = await Person.countDocuments();
    if (count >= 6) return res.status(400).json({ error: "Maximum 6 people allowed" });

    // duplicate check, ignoring upper/lower case
    const exists = await Person.findOne({ name }).collation({ locale: "en", strength: 2 });
    if (exists) return res.status(400).json({ error: `${name} already exists` });

    const person = await Person.create({ name });
    res.status(201).json(person);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /api/people/:id  (also deletes their expenses)
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: "Person not found" });
    }
    const person = await Person.findByIdAndDelete(req.params.id);
    if (!person) return res.status(404).json({ error: "Person not found" });

    await Expense.deleteMany({ paidBy: person.name });
    res.status(200).json({ message: `${person.name} and their expenses were deleted` });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;