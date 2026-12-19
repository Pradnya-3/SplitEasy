import { useState, useEffect } from "react";
import { request } from "./api";

const COLORS = ["#1f8a5b", "#e4572e", "#3b82c4", "#d99a1c", "#8b5cc6", "#d6457b"];

function Avatar({ name, members }) {
  const index = Math.max(members.indexOf(name), 0);
  return (
    <span className="avatar" style={{ background: COLORS[index % COLORS.length] }}>
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

export default function GroupPage({ group, onBack }) {
  const members = group.members; // list of names
  const base = `/api/groups/${group._id}/expenses`;

  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [desc, setDesc] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState(members[0]);

  useEffect(() => {
    request(base)
      .then(setExpenses)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [base]);

  async function addExpense() {
    try {
      const expense = await request(base, {
        method: "POST",
        body: JSON.stringify({ description: desc, amount: Number(amount), paidBy }),
      });
      setExpenses([expense, ...expenses]);
      setDesc("");
      setAmount("");
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteExpense(id) {
    try {
      await request(base + "/" + id, { method: "DELETE" });
      setExpenses(expenses.filter((e) => e._id !== id));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  // Calculations (done on every render, not stored)
  let total = 0;
  for (const e of expenses) total = total + e.amount;
  const share = total / members.length;

  function paidByPerson(person) {
    let sum = 0;
    for (const e of expenses) {
      if (e.paidBy === person) sum = sum + e.amount;
    }
    return sum;
  }

  if (loading) return <p className="loading">Loading expenses...</p>;

  return (
    <div>
      <header className="hero">
        <button className="back" onClick={onBack}>
          ← All groups
        </button>
        <h1>{group.name}</h1>
        <div className="stats">
          <div className="stat">
            <small>Total spent</small>
            <b>₹{total.toFixed(2)}</b>
          </div>
          <div className="stat">
            <small>Share per person</small>
            <b>₹{share.toFixed(2)}</b>
          </div>
          <div className="stat">
            <small>People</small>
            <b>{members.length}</b>
          </div>
        </div>
      </header>

      {error && (
        <div className="error">
          {error}
          <button onClick={() => setError("")} aria-label="Close message">✕</button>
        </div>
      )}

      <div className="layout">
        <div className="col">
          <section className="card">
            <h2>Add an expense</h2>
            <input
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="What was it for? (e.g. Dinner)"
            />
            <div className="row">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount ₹"
              />
              <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
                {members.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </div>
            <button className="btn full" onClick={addExpense}>
              Add expense
            </button>
          </section>

          <section className="card">
            <h2>Who gets and who pays</h2>
            {members.map((m) => {
              const balance = paidByPerson(m) - share;
              const gets = balance >= 0;
              return (
                <div key={m} className={"balance " + (gets ? "gets" : "pays")}>
                  <Avatar name={m} members={members} />
                  <div className="item-text">
                    <b>{m}</b>
                    <small>Paid ₹{paidByPerson(m).toFixed(2)}</small>
                  </div>
                  <span className="pill">
                    {gets ? "will receive" : "will pay"} ₹{Math.abs(balance).toFixed(2)}
                  </span>
                </div>
              );
            })}
          </section>
        </div>

        <div className="col">
          <section className="card">
            <h2>Expenses</h2>
            {expenses.length === 0 && <p className="hint">No expenses yet. Add the first one.</p>}
            {expenses.map((e) => (
              <div key={e._id} className="item">
                <Avatar name={e.paidBy} members={members} />
                <div className="item-text">
                  <b>{e.description}</b>
                  <small>
                    Paid by {e.paidBy} · {new Date(e.date).toLocaleDateString()}
                  </small>
                </div>
                <span className="item-amount">₹{e.amount}</span>
                <button className="del" onClick={() => deleteExpense(e._id)}>
                  Delete
                </button>
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}