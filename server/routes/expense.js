const express = require("express");
const mongoose = require("mongoose");
const Group = require("../models/Group");
const Expense = require("../models/Expense");

const router = express.Router({ mergeParams: true });

async function loadGroup(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: "Group not found" });
    }
    const group = await Group.findOne({ _id: req.params.id, owner: req.user._id });
    if (!group) return res.status(404).json({ error: "Group not found" });
    req.group = group;
    next();
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
}

function validate(body, group) {
  const description = (body.description || "").toString().trim();
  const amount = Number(body.amount);
  const paidBy = (body.paidBy || "").toString().trim();

  if (!description) return { error: "Description is required" };
  if (!(amount > 0)) return { error: "Amount must be greater than 0" };
  if (!paidBy) return { error: "paidBy is required" };

  const member = group.members.find((m) => m.toLowerCase() === paidBy.toLowerCase());
  if (!member) return { error: `${paidBy} is not a member of this group` };

  return { data: { description, amount, paidBy: member } };
}

// GET /api/groups/:id/expenses  (newest first)
router.get("/", loadGroup, async (req, res) => {
  try {
    const expenses = await Expense.find({ group: req.group._id }).sort({ date: -1 });
    res.status(200).json(expenses);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/groups/:id/expenses
router.post("/", loadGroup, async (req, res) => {
  try {
    const { error, data } = validate(req.body, req.group);
    if (error) return res.status(400).json({ error });

    const expense = await Expense.create({ ...data, group: req.group._id });
    res.status(201).json(expense);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// PUT /api/groups/:id/expenses/:expenseId
router.put("/:expenseId", loadGroup, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.expenseId)) {
      return res.status(404).json({ error: "Expense not found" });
    }
    const { error, data } = validate(req.body, req.group);
    if (error) return res.status(400).json({ error });

    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.expenseId, group: req.group._id },
      data,
      { new: true }
    );
    if (!expense) return res.status(404).json({ error: "Expense not found" });
    res.status(200).json(expense);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /api/groups/:id/expenses/:expenseId
router.delete("/:expenseId", loadGroup, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.expenseId)) {
      return res.status(404).json({ error: "Expense not found" });
    }
    const expense = await Expense.findOneAndDelete({
      _id: req.params.expenseId,
      group: req.group._id,
    });
    if (!expense) return res.status(404).json({ error: "Expense not found" });
    res.status(200).json({ message: "Expense deleted" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;