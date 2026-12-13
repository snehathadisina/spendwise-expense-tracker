# SpendWise - Expense Tracker (MERN)

A full-stack expense tracker built with MongoDB, Express.js, React and Node.js. It helps you record daily spending, filter it by category and date, and see where your money goes through a summary calculated with a MongoDB aggregation.

**Demo video:** https://drive.google.com/file/d/1hSAjWJRdXVo1XRzRWE1nWnF_mykHCnLj/view?usp=sharing

**Live app:** https://client-five-bice-56.vercel.app/

**API health check:** https://spendwise-api-jp38.onrender.com/api/health

## Features
- Add, edit and delete expenses (title, amount, category, date, optional note)
- Filter the expense list by category and date range
- Summary cards: total spent, number of expenses, top categories (MongoDB aggregation)
- Validation on both the frontend and the backend, with clear error messages
- Loading, empty and error states, including a "Try again" button when the server is down
- Custom delete confirmation dialog
- Dark theme, responsive layout (phone, tablet, desktop) and amounts in INR (₹)

## Tech Stack
- **Frontend:** React (Vite), Axios, plain CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas with Mongoose
- **Testing:** Jest, Supertest
- **AI tool:** Code0 VS Code extension

## Application Architecture
```
spendwise-expense-tracker/
├── client/                      React app (Vite)
│   └── src/
│       ├── api/expenseApi.js    All API calls (Axios)
│       ├── components/          ExpenseForm, ExpenseList, ExpenseFilters,
│       │                        SummaryCards, ConfirmDialog
│       ├── App.jsx              State and data loading
│       └── constants.js         Category list
├── server/                      Express API
│   ├── config/db.js             MongoDB connection
│   ├── models/Expense.js        Mongoose schema and validation
│   ├── controllers/             Request handling logic
│   ├── routes/                  API routes
│   ├── middleware/              Central error handler
│   └── tests/                   Jest + Supertest tests
├── screenshots/
└── notes.md                     Development notes (Code0 usage log)
```

The React app calls the Express API, which validates the request, reads or writes MongoDB through Mongoose, and returns JSON. Errors from any controller go through one central error handler, which returns consistent status codes and messages.

### API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/expenses` | Create an expense |
| GET | `/api/expenses` | List expenses (optional `category`, `startDate`, `endDate`), newest first |
| GET | `/api/expenses/summary` | Total, count and per-category totals (optional `startDate`, `endDate`) |
| PUT | `/api/expenses/:id` | Update an expense (validators run on update) |
| DELETE | `/api/expenses/:id` | Delete an expense |
| GET | `/api/health` | Health check |

Error responses: `400` for validation errors, invalid dates or invalid IDs, `404` for unknown expenses or routes, `500` for unexpected errors.

## Setup and Installation
**Requirements:** Node.js 20 or newer, and a MongoDB Atlas account (or a local MongoDB).

```bash
git clone https://github.com/snehathadisina/spendwise-expense-tracker.git
cd spendwise-expense-tracker
```

**Backend**
```bash
cd server
npm install
```
Create `server/.env` by copying `server/.env.example`, then set your values:
```
PORT=5000
MONGO_URI=your_mongodb_connection_string_here
```
In MongoDB Atlas, make sure your IP address is allowed under **Network Access**.

**Frontend**
```bash
cd ../client
npm install
```
Create `client/.env` by copying `client/.env.example`:
```
VITE_API_URL=http://localhost:5000/api
```
(On Windows you can copy the files with `copy .env.example .env`.)

## Running the Application
Start the backend and the frontend in two separate terminals.

```bash
# Terminal 1 - backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2 - frontend (http://localhost:5173)
cd client
npm run dev
```
Open http://localhost:5173 in your browser.

**Run the tests**
```bash
cd server
npx jest --runInBand
```

## Screenshots

**Dashboard**

![Dashboard](screenshots/dashboard.png)

**Form validation**

![Validation](screenshots/validation.png)

**Data stored in MongoDB Atlas**

![Atlas](screenshots/atlas.png)

## AI Development Experience (Code0)
I used the Code0 VS Code extension for the main parts of this project: the database model, the server setup, the API, the summary aggregation, and the frontend. My workflow for every task was the same:

1. Describe exactly what I wanted, and ask Code0 to show me a **plan first**.
2. Read the plan and check it against my requirements before approving it. Code0 could not change files until I approved.
3. Review the generated code line by line until I could explain it.
4. Verify it myself by running it, testing it against the real database, and trying bad input.
5. Fix or improve what I found, and write it down in `notes.md`.

The full usage log is in [`notes.md`](notes.md).

### Code0 Tasks

#### Task 1: Expense Mongoose model
- **Asked Code0:** Create a Mongoose model with a required title, an amount (required, minimum 0.01), a category limited to 7 values, a date that defaults to now, an optional note (max 200 characters) and timestamps.
- **How it helped:** It showed a plan first, then generated the schema.
- **What I verified:** I checked in the code that `date` uses `default: Date.now` without brackets, so each expense gets its own date. I ran a test from the terminal with bad data (no title, negative amount, invalid category, 201-character note), and all four rules rejected it. I also ran a valid expense and saw no errors and the date filled in automatically.
- **Outcome:** `server/models/Expense.js` with working validation.

#### Task 2: Express server and MongoDB connection
- **Asked Code0:** Set up an Express app that loads environment variables, enables CORS and JSON parsing, connects to MongoDB with Mongoose, exposes `GET /api/health`, and adds `start` and `dev` scripts.
- **How it helped:** It created `server.js` and `config/db.js`, and exported the app without starting it, so tests can import it without opening a database connection.
- **What I verified:** I confirmed `dotenv` loads first and the connection string is read from `process.env`, not written in the code. I ran the server, checked `/api/health`, and tested the failure path with a wrong password. The generic error message hid the real cause, so I changed it to print `error.message`. That helped me quickly diagnose a blocked IP address in Atlas and a malformed `.env` file later.
- **Outcome:** A working server that connects to MongoDB Atlas, with clear connection errors.

#### Task 3: CRUD API, error handling and tests
- **Asked Code0:** Build create, list (with category and date filters), update and delete endpoints, a 404 handler and a central error handler, plus Jest/Supertest tests.
- **How it helped:** It generated the controller, routes, error middleware and tests.
- **What I verified:** I checked that updates use `runValidators: true`, so updating an amount to a negative number is still rejected. I tested the endpoints by hand against the real database (valid and invalid input, filters, unknown IDs). I noticed that every `CastError` returned "Invalid expense ID", even when the real problem was a wrong value type, so I changed the handler to name the field. That change made one test fail, because its mocked error had no `path`, so I updated the mock to match what Mongoose really sends.
- **Outcome:** A validated REST API with consistent errors, and 11 passing tests.

#### Task 4: Summary endpoint with MongoDB aggregation
- **Asked Code0:** Add `GET /api/expenses/summary` that returns the total, the count and totals per category (sorted by total), with optional date filters.
- **How it helped:** It wrote an aggregation pipeline using `$facet` to calculate the grand total and the per-category list in one query, reused the existing date validation, and returned zeros for an empty result.
- **What I verified:** I checked that the route is registered before `/:id`, that invalid dates return 400, and that an empty result returns `total: 0` instead of an error. I asked Code0 to explain each pipeline stage until I could explain it myself, and compared the totals with a manual calculation.
- **Outcome:** A summary endpoint that powers the dashboard cards.

#### Task 5: React frontend
- **Asked Code0:** Build the UI in the Vite app: an API module, form with validation, list, filters and summary cards, with the list and summary refreshing after every change, plus loading, error and empty states.
- **How it helped:** It created the components, the API file and the styles, and asked my permission before writing each file.
- **What I verified:** I confirmed the API URL comes from `VITE_API_URL` and that all API calls live in one file. I tested add, edit, delete, filters and validation in the browser, and stopped the server to check the error banner and "Try again" button. I found that any failed request hid the whole expense list, so I changed the condition to keep the list visible when data exists. I also fixed the form so it resets after a successful save.
- **Outcome:** A working frontend connected to the API.

I also used Code0 for a custom delete confirmation dialog, a dark theme and a responsive layout. In those tasks I limited the plan to CSS/component files and checked in Source Control that nothing else changed.

## Testing
- **Automated:** 11 Jest and Supertest tests cover create, validation errors, filters, the summary (including the empty case and invalid dates), update, 404 and invalid-ID handling, and unknown routes. The model is mocked, so they run without a database.
- **Manual:** I tested the real flows against MongoDB Atlas in the browser: add, edit, delete, validation, filters, summary totals compared with a hand calculation, and the behaviour when the server is stopped.

## Known Limitations
- There is no user login, so all expenses are shared.
- Dates are handled in UTC, so a late-night expense in India can fall on the neighbouring day when filtering, and the form's default date can show yesterday between midnight and 5:30 AM IST.
- The summary cards follow the date filters, but not the category filter.
- If filters change very quickly, an older response can briefly show stale results.
- The automated tests mock the database, so database behaviour is covered only by manual testing.