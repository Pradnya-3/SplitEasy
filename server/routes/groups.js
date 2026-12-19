const express = require("express");
const mongoose = require("mongoose");
const Group = require("../models/Group");
const Expense = require("../models/Expense");
const auth = require("../middleware/auth");
const expenseRoutes = require("./expenses");

const router = express.Router();

router.use(auth);

function checkMembers(input) {
  if (!Array.isArray(input)) return { error: "Members must be a list of names" };

  const members = input.map((m) => (m || "").toString().trim()).filter((m) => m !== "");

  if (members.length < 2 || members.length > 6) {
    return { error: "A group needs 2 to 6 members" };
  }


  const lower = members.map((m) => m.toLowerCase());
  if (new Set(lower).size !== lower.length) {
    return { error: "Member names must be different from each other" };
  }

  return { members };
}

// GET /api/groups 
router.get("/", async (req, res) => {
  try {
    const groups = await Group.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(groups);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/groups
router.post("/", async (req, res) => {
  try {
    const name = (req.body.name || "").toString().trim();
    if (!name) return res.status(400).json({ error: "Group name is required" });

    const { error, members } = checkMembers(req.body.members);
    if (error) return res.status(400).json({ error });

    const group = await Group.create({ name, members, owner: req.user._id });
    res.status(201).json(group);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /api/groups/:id  
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: "Group not found" });
    }

    const group = await Group.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!group) return res.status(404).json({ error: "Group not found" });

    await Expense.deleteMany({ group: group._id });
    res.status(200).json({ message: "Group and its expenses were deleted" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.use("/:id/expenses", expenseRoutes);

module.exports = router;