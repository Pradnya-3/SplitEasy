const express = require("express");
const mongoose = require("mongoose");
const Expense = require("../models/Expense");
const Person = require("../models/Person");

const router = express.Router();

// Checks the body. Returns { error } or { data }
async function validate(body) {
  const description = (body.description || "").toString().trim();
  const amount = Number(body.amount);
  const paidBy = (body.paidBy || "").toString().trim();

  if (!description) return { error: "Description is required" };
  if (!(amount > 0)) return { error: "Amount must be greater than 0" };
  if (!paidBy) return { error: "paidBy is required" };

  const person = await Person.findOne({ name: paidBy }).collation({ locale: "en", strength: 2 });
  if (!person) return { error: `Unknown person: ${paidBy}` };

  return { data: { description, amount, paidBy: person.name } };
}

// GET /api/expenses  (newest first)
router.get("/", async (req, res) => {
  try {
    const expenses = await Expense.find().sort({ date: -1 });
    res.status(200).json(expenses);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/expenses
router.post("/", async (req, res) => {
  try {
    const { error, data } = await validate(req.body);
    if (error) return res.status(400).json({ error });

    const expense = await Expense.create(data);
    res.status(201).json(expense);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// PUT /api/expenses/:id
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: "Expense not found" });
    }
    const { error, data } = await validate(req.body);
    if (error) return res.status(400).json({ error });

    const expense = await Expense.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!expense) return res.status(404).json({ error: "Expense not found" });
    res.status(200).json(expense);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /api/expenses/:id
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: "Expense not found" });
    }
    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) return res.status(404).json({ error: "Expense not found" });
    res.status(200).json({ message: "Expense deleted" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;