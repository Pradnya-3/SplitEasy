# SplitEasy

A multi-user app for splitting shared expenses among friends. Each user registers, logs in, and creates their own private groups. In a group, add expenses and see the total, each person's equal share, and who will receive or pay money. Everything is saved in MongoDB.

Built with **React (Vite)**, **Node.js**, **Express**, **MongoDB Atlas**, **Mongoose**, **bcryptjs**, and **JSON Web Tokens**, for the CodGen MERN Full Stack virtual internship.

## Features

- Register and login with a hashed password and a JWT that expires in 7 days
- Groups belong to a user: each account sees only its own groups and expenses
- A group has a name and 2 to 6 member names
- Add, list, and delete expenses inside a group (and edit through the API)
- Total spent, equal share per person, and a balance for each person
- Logout, and automatic logout when the token is missing, wrong, or expired
- Works on laptop and phone screens

## Project structure

```
spliteasy/
├── client/   React (Vite) app
│   └── src/  App.jsx, AuthPage.jsx, GroupList.jsx, GroupPage.jsx, api.js
└── server/   Express API
    ├── middleware/  auth.js
    ├── models/      User.js, Group.js, Expense.js
    ├── routes/      auth.js, groups.js, expenses.js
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
JWT_SECRET=change_me
```

Use a long random text for `JWT_SECRET`. Generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Use a database password with letters and numbers only, and allow your IP under Network Access in Atlas.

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

The client talks to `http://localhost:5000` by default. To use another server address, create `client/.env` with `VITE_API_URL=https://your-server-address`.

## API

Send the token on protected routes: `Authorization: Bearer <token>`

| Method and path | What it does | Login needed | Success |
|---|---|---|---|
| POST `/api/auth/register` | Create an account. Body: `{ name, email, password }`. Returns token and user. | No | 201 |
| POST `/api/auth/login` | Body: `{ email, password }`. Returns token and user. | No | 200 |
| GET `/api/auth/me` | Return the logged-in user | Yes | 200 |
| GET `/api/groups` | List only your groups | Yes | 200 |
| POST `/api/groups` | Create a group. Body: `{ name, members }` (2 to 6 names) | Yes | 201 |
| DELETE `/api/groups/:id` | Delete a group and its expenses | Yes | 200 |
| GET `/api/groups/:id/expenses` | List a group's expenses, newest first | Yes | 200 |
| POST `/api/groups/:id/expenses` | Add an expense. Body: `{ description, amount, paidBy }`. `paidBy` must be a member. | Yes | 201 |
| PUT `/api/groups/:id/expenses/:expenseId` | Edit an expense | Yes | 200 |
| DELETE `/api/groups/:id/expenses/:expenseId` | Delete an expense | Yes | 200 |

### Status codes

- `400` for bad input: missing name or description, an invalid email, a short password, a duplicate email, an amount not above 0, a `paidBy` who is not a member, or a wrong number of members
- `401` when the token is missing, wrong, or expired, or when the email or password is wrong at login
- `404` when a group or expense does not exist, **or belongs to another user**, so nobody can tell that someone else's group exists
- Errors are returned as `{ "error": "message" }`

### Security notes

- Passwords are hashed with bcryptjs and are never returned in any response
- Every group query filters by the logged-in user's id
- Secrets live in `server/.env`, which is not committed. Use `server/.env.example` as a template

## Example to check the logic

Members: Aman, Riya, Karan. Aman paid 900, Riya paid 300, Karan paid 0.
Total is 1200 and each share is 400, so Aman will receive 500, Riya will pay 100, and Karan will pay 400.