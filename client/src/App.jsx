import { useState, useEffect } from "react";
import "./App.css";

// Address of your Express server
const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Colors for each person's circle (by their position in the group)
const COLORS = ["#1f8a5b", "#e4572e", "#3b82c4", "#d99a1c", "#8b5cc6", "#d6457b"];

// Small helper: calls the server and throws a clear error message if it fails
async function request(path, options) {
  let res;
  try {
    res = await fetch(API + path, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch (err) {
    throw new Error("Cannot reach the server. Is it running?");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

function App() {
  const [people, setPeople] = useState([]); // [{ _id, name }]
  const [expenses, setExpenses] = useState([]); // [{ _id, description, amount, paidBy, date }]
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState("");

  // Load everything from the server when the page opens
  useEffect(() => {
    async function loadData() {
      try {
        const [p, e] = await Promise.all([request("/api/people"), request("/api/expenses")]);
        setPeople(p);
        setExpenses(e);
        if (p.length > 0) setPaidBy(p[0].name);
        setError("");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  async function addPerson() {
    if (name.trim() === "") return;
    try {
      const person = await request("/api/people", {
        method: "POST",
        body: JSON.stringify({ name: name.trim() }),
      });
      setPeople([...people, person]);
      if (paidBy === "") setPaidBy(person.name);
      setName("");
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function removePerson(person) {
    if (!window.confirm(`Remove ${person.name} and all their expenses?`)) return;
    try {
      await request("/api/people/" + person._id, { method: "DELETE" });
      const remaining = people.filter((p) => p._id !== person._id);
      setPeople(remaining);
      setExpenses(expenses.filter((e) => e.paidBy !== person.name));
      if (paidBy === person.name) setPaidBy(remaining.length > 0 ? remaining[0].name : "");
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function addExpense() {
    if (people.length < 2) return;
    try {
      const expense = await request("/api/expenses", {
        method: "POST",
        body: JSON.stringify({ description: desc, amount: Number(amount), paidBy: paidBy }),
      });
      setExpenses([expense, ...expenses]); // newest first
      setDesc("");
      setAmount("");
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteExpense(id) {
    try {
      await request("/api/expenses/" + id, { method: "DELETE" });
      setExpenses(expenses.filter((e) => e._id !== id));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  // Calculations (done on every render, not stored)
  let total = 0;
  for (const e of expenses) total = total + e.amount;
  const share = people.length > 0 ? total / people.length : 0;

  function paidByPerson(personName) {
    let sum = 0;
    for (const e of expenses) {
      if (e.paidBy === personName) sum = sum + e.amount;
    }
    return sum;
  }

  // Small colored circle with the first letter of the name
  function Avatar({ person }) {
    const index = people.findIndex((p) => p.name === person);
    const color = COLORS[(index < 0 ? 0 : index) % COLORS.length];
    return (
      <span className="avatar" style={{ background: color }}>
        {person.charAt(0).toUpperCase()}
      </span>
    );
  }

  if (loading) {
    return <p className="loading">Loading your data...</p>;
  }

  return (
    <div className="app">
      <header className="hero">
        <h1>SplitEasy</h1>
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
            <b>{people.length}</b>
          </div>
        </div>
      </header>

      {error && (
        <div className="error">
          {error}
          <button onClick={() => setError("")} aria-label="Close message">
            ✕
          </button>
        </div>
      )}

      <div className="layout">
        <div className="col">
          <section className="card">
            <h2>Who is in the group? ({people.length}/6)</h2>
            <div className="row">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addPerson()}
                placeholder="Type a name"
              />
              <button className="btn" onClick={addPerson} disabled={people.length >= 6}>
                Add
              </button>
            </div>
            <div className="people">
              {people.map((p) => (
                <span key={p._id} className="chip">
                  <Avatar person={p.name} /> {p.name}
                  <button
                    className="chip-x"
                    onClick={() => removePerson(p)}
                    aria-label={"Remove " + p.name}
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
            {people.length < 2 && <p className="hint">Add at least 2 people to start.</p>}
          </section>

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
                {people.map((p) => (
                  <option key={p._id}>{p.name}</option>
                ))}
              </select>
            </div>
            <button className="btn full" onClick={addExpense} disabled={people.length < 2}>
              Add expense
            </button>
          </section>
        </div>

        <div className="col">
          <section className="card">
            <h2>Expenses</h2>
            {expenses.length === 0 && (
              <p className="hint">No expenses yet. Add the first one on the left.</p>
            )}
            {expenses.map((e) => (
              <div key={e._id} className="item">
                <Avatar person={e.paidBy} />
                <div className="item-text">
                  <b>{e.description}</b>
                  <small>
                    Paid by {e.paidBy} · {new Date(e.date).toLocaleDateString()}
                  </small>
                </div>
                <span className="item-amount">₹{e.amount}</span>
                <button
                  className="del"
                  onClick={() => deleteExpense(e._id)}
                  aria-label="Delete expense"
                >
                  Delete
                </button>
              </div>
            ))}
          </section>

          <section className="card">
            <h2>Who gets and who pays</h2>
            {people.length === 0 && <p className="hint">Add people to see balances.</p>}
            {people.map((p) => {
              const balance = paidByPerson(p.name) - share;
              const gets = balance >= 0;
              return (
                <div key={p._id} className={"balance " + (gets ? "gets" : "pays")}>
                  <Avatar person={p.name} />
                  <div className="item-text">
                    <b>{p.name}</b>
                    <small>Paid ₹{paidByPerson(p.name).toFixed(2)}</small>
                  </div>
                  <span className="pill">
                    {gets ? "will receive" : "will pay"} ₹{Math.abs(balance).toFixed(2)}
                  </span>
                </div>
              );
            })}
          </section>
        </div>
      </div>
    </div>
  );
}

export default App;