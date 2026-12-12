# Code0 Usage Notes

## Task 1: Expense Mongoose model

Prompt I gave Code0:
In the server folder, create a Mongoose model models/Expense.js with fields: title (required string), amount (required number, min 0.01), category (required, enum: Food, Transport, Shopping, Bills, Health, Entertainment, Other), date (default now), note (optional string, max 200 chars). Enable timestamps. Show me the plan first.

What Code0 did:
Showed a plan first, then created server/models/Expense.js after I approved it.

What I checked myself:
- Read the plan and confirmed all fields matched what I asked for.
- Checked that date uses Date.now (no brackets), so each expense gets its own date.
- Ran a test with bad data (no title, amount -5, category "Games", 201-char note). Output: [ 'title', 'amount', 'category', 'note' ], so all four validations work.
- Ran a test with valid data. No errors, and the date was filled in automatically.
- Mongoose warned that validateSync() is deprecated. It only affects my test command, not the model.

Outcome:
Working Expense model with validation, committed to Git.

Test with bad data:
```
node -e "const E=require('./models/Expense'); const bad=new E({amount:-5,category:'Games',note:'x'.repeat(201)}); const err=bad.validateSync(); console.log(Object.keys(err.errors));"
```
Output: `[ 'title', 'amount', 'category', 'note' ]`

Test with valid data:
```
node -e "const E=require('./models/Expense'); const ok=new E({title:'Lunch',amount:150,category:'Food'}); console.log(ok.validateSync(), ok.date);"
```
Output: `undefined 2026-12-11T03:19:30.107Z`


## Task 2: Express server and MongoDB connection

Prompt I gave Code0:
In the server folder, set up an Express app. Create config/db.js that connects to MongoDB using Mongoose and the MONGO_URI from .env (log success, and exit with an error message if the connection fails). Create server.js that loads dotenv, enables cors and express.json(), connects to the database, adds a GET /api/health route returning { status: "ok" }, and listens on PORT. Add start and dev scripts to package.json. Show me the plan first.

What Code0 did:
Showed a plan first, then created server/server.js and server/config/db.js and added the scripts after I approved.

What I checked myself:
- Confirmed in the plan that dotenv loads first and the connection string comes from process.env, not from the code.
- Confirmed server.js exports the app and only starts when run directly (require.main === module), which will let me test routes without a database connection.
- Ran npm run dev: MongoDB connected and the server started on port 5000.
- Opened /api/health in the browser and got {"status":"ok"}.
- Changed the password in .env on purpose and confirmed the connection error appears and the process exits.
- Code0's error message was generic, so I changed it to include error.message to make connection problems easier to diagnose.

Outcome:
Working Express server connected to MongoDB Atlas with a health endpoint.git commit -m "Add Task 2 notes"


## Task 3: Expense CRUD API

Prompt I gave Code0:
In the server folder, build the expense API using the existing models/Expense.js. Create controllers/expenseController.js with: createExpense, getExpenses (support optional category, startDate, endDate query filters, newest first), updateExpense, deleteExpense. Create routes/expenseRoutes.js for POST/GET /api/expenses and PUT/DELETE /api/expenses/:id, and register it in server.js. Return 201 on create, 400 with the validation messages for invalid input, 404 when an expense isn't found, and handle an invalid ID format. Add a 404 handler for unknown routes and a central error-handling middleware in middleware/errorHandler.js. Show me the plan first.

What Code0 did:
Showed a plan first, then created the controller, routes, error handler, 404 handler and Jest/Supertest tests.

What I checked myself:
- Confirmed updateExpense uses runValidators: true, so updates can't bypass the model rules.
- Tested all endpoints by hand in Thunder Client against the real database: create (201), bad input (400), list, category filter, update, bad update (400), invalid ID (400), unknown ID (404), delete.
- Confirmed the data appears in MongoDB Atlas.
- Found that every CastError returned "Invalid expense ID", even when the real problem was a wrong value type like amount: "abc". I changed the error handler to name the field.
- Added console.error for 500 errors so they show in the terminal.
- Code0's tests mock the model, so they don't check the real database. I covered that with manual tests.

Outcome:
Working, validated CRUD API with filtering and error handling.

Known limitation:
The end-of-day date filter uses UTC, so an expense late at night in India can fall on the neighbouring day. There is also no authentication.

## Task 4: Expense summary endpoint (MongoDB aggregation)

Prompt I gave Code0:
In the server folder, add GET /api/expenses/summary using a MongoDB aggregation on the Expense model. It should accept optional startDate and endDate query filters (same format and validation as the list endpoint) and return { total, count, byCategory: [{ category, total, count }] }, with byCategory sorted by total descending. Add the controller function and route, and add Jest tests that mock the model (including aggregate). Show me the plan first.

What Code0 did:
Showed a plan first, then added GET /api/expenses/summary with an aggregation pipeline ($match, $group, $sort), the controller function, the route, and Jest tests with a mocked model.

What I checked myself:
- Confirmed the route is registered before /:id.
- Asked Code0 to explain each aggregation stage and can now explain: $match filters by date, $group sums amounts per category and counts them, $sort orders by total descending.
- Confirmed an empty result returns total 0 and an empty byCategory array instead of an error.
- Confirmed the date validation reuses the same parseDate helper as the list endpoint.
- Created 5 test expenses, calculated the totals by hand (total 1940; Bills 900, Food 400, Entertainment 300, Transport 40), and the API response matched exactly.
- Tested startDate/endDate filters and invalid dates (400).


Outcome:
Working summary endpoint, verified against manual calculation. It will power the summary card in the frontend.