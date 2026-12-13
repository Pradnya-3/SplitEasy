# SplitEasy

A simple app for splitting shared expenses among friends. Add people and expenses, see the total, each person's equal share, and who will receive or pay money. Data is saved in MongoDB, so it is still there after a page refresh.

Built with **React (Vite)**, **Node.js**, **Express**, **MongoDB Atlas**, and **Mongoose** for the CodGen MERN Full Stack virtual internship.

## Features

- Add 2 to 6 people to a group, and remove a person (their expenses are removed too)
- Add an expense with a description, amount, and who paid
- Expense list, newest first, with the date and a delete button
- Total spent, equal share per person, and a balance for each person
- Loading message, and an error message if the server is down or the input is wrong
- Works on laptop and phone screens

## Project structure

```
spliteasy/
├── client/   React (Vite) app
└── server/   Express API and MongoDB models
    ├── models/    Person.js, Expense.js
    ├── routes/    people.js, expenses.js
    ├── server.js
    └── .env.example
```

## How to run

You need Node.js and a free MongoDB Atlas cluster.

### 1. Server

```bash
cd server
npm install
```

Create a file named `.env` inside `server/` (copy `.env.example`) and add your own values:

```
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/spliteasy
PORT=5000
```

Use a password with letters and numbers only. In Atlas, allow your IP under Network Access.

```bash
npm run dev
```

You should see `Connected to MongoDB` and `Server running on port 5000`.

### 2. Client

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Open the `localhost` link that Vite prints (usually http://localhost:5173).

The client talks to `http://localhost:5000` by default. To use a different server address, create `client/.env` with `VITE_API_URL=https://your-server-address`.

## API

| Method and path | What it does | Success |
|---|---|---|
| GET `/api/people` | List all people | 200 |
| POST `/api/people` | Add a person. Body: `{ "name": "Aman" }`. Duplicate names are rejected. | 201 |
| DELETE `/api/people/:id` | Remove a person and their expenses | 200 |
| GET `/api/expenses` | List all expenses, newest first | 200 |
| POST `/api/expenses` | Add an expense. Body: `{ "description": "Dinner", "amount": 900, "paidBy": "Aman" }` | 201 |
| PUT `/api/expenses/:id` | Edit an expense | 200 |
| DELETE `/api/expenses/:id` | Delete an expense | 200 |

### Validation and errors

- `400` for a missing name or description, an amount that is not above 0, an unknown person, a duplicate name, or more than 6 people
- `404` when an id does not exist
- Errors are returned as `{ "error": "message" }`

## Example to check the logic

People: Aman, Riya, Karan. Expenses: Aman paid 900, Riya paid 300, Karan paid 0.
Total is 1200 and each share is 400, so Aman will receive 500, Riya will pay 100, and Karan will pay 400.

## Environment variables

Real secrets live in `server/.env`, which is not committed to Git. Use `server/.env.example` as a template.