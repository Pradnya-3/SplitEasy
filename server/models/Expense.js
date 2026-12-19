const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema({
  description: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0.01 },
  paidBy: { type: String, required: true, trim: true }, // must be a member of the group
  date: { type: Date, default: Date.now },
  group: { type: mongoose.Schema.Types.ObjectId, ref: "Group", required: true },
});

module.exports = mongoose.model("Expense", expenseSchema);