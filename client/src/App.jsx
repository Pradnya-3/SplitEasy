import { useState } from "react";
import "./App.css";

// Colors for each person's circle (by their position in the group)
const COLORS = ["#1f8a5b", "#e4572e", "#3b82c4", "#d99a1c", "#8b5cc6", "#d6457b"];

function App() {
  const [people, setPeople] = useState([]);
  const [expenses, setExpenses] = useState([]);

  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState("");

  function addPerson() {
    const cleanName = name.trim();
    if (cleanName === "" || people.length >= 6) return;
    if (people.includes(cleanName)) return;
    setPeople([...people, cleanName]);
    if (paidBy === "") setPaidBy(cleanName);
    setName("");
  }

  function addExpense() {
    if (people.length < 2) return;
    if (desc.trim() === "" || Number(amount) <= 0 || paidBy === "") return;
    setExpenses([
      ...expenses,
      { id: Date.now(), description: desc.trim(), amount: Number(amount), paidBy: paidBy },
    ]);
    setDesc("");
    setAmount("");
  }

  function deleteExpense(id) {
    setExpenses(expenses.filter((e) => e.id !== id));
  }

  // Calculations (done on every render, not stored)
  let total = 0;
  for (const e of expenses) total = total + e.amount;
  const share = people.length > 0 ? total / people.length : 0;

  function paidByPerson(person) {
    let sum = 0;
    for (const e of expenses) {
      if (e.paidBy === person) sum = sum + e.amount;
    }
    return sum;
  }

  // Small colored circle with the first letter of the name
  function Avatar({ person }) {
    const color = COLORS[people.indexOf(person) % COLORS.length];
    return (
      <span className="avatar" style={{ background: color }}>
        {person.charAt(0).toUpperCase()}
      </span>
    );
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
            <span key={p} className="chip">
              <Avatar person={p} /> {p}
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
              <option key={p}>{p}</option>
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
        {expenses.length === 0 && <p className="hint">No expenses yet. Add the first one above.</p>}
        {expenses.map((e) => (
          <div key={e.id} className="item">
            <Avatar person={e.paidBy} />
            <div className="item-text">
              <b>{e.description}</b>
              <small>Paid by {e.paidBy}</small>
            </div>
            <span className="item-amount">₹{e.amount}</span>
            <button className="del" onClick={() => deleteExpense(e.id)} aria-label="Delete expense">
              Delete
            </button>
          </div>
        ))}
      </section>

      <section className="card">
        <h2>Who gets and who pays</h2>
        {people.length === 0 && <p className="hint">Add people to see balances.</p>}
        {people.map((p) => {
          const balance = paidByPerson(p) - share;
          const gets = balance >= 0;
          return (
            <div key={p} className={"balance " + (gets ? "gets" : "pays")}>
              <Avatar person={p} />
              <div className="item-text">
                <b>{p}</b>
                <small>Paid ₹{paidByPerson(p).toFixed(2)}</small>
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