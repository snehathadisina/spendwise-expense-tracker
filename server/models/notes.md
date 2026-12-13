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


## Task 5: React frontend

Prompt I gave Code0:
In the client folder (Vite + React), build the expense tracker UI that talks to the API at http://localhost:5000/api. Put the API base URL in client/.env as VITE_API_URL and add client/.env.example. Create src/api/expenseApi.js with axios functions for list (with category/startDate/endDate params), create, update, delete and summary. Create components: ExpenseForm (add and edit, with client-side validation matching the backend), ExpenseList, ExpenseFilters and SummaryCards. Manage state in App.jsx, refresh the list and summary after every create/update/delete, and show loading, error and empty states. Keep the styling simple in plain CSS. Show me the plan first.

What Code0 did:
Showed a plan first and I approved it. It then created the API file, the four components, App.jsx and App.css. It asked for permission before writing each file and before running npm run lint and npm run build.

What I checked myself:
- Read App.jsx and can explain it: loadData fetches the list and the summary together with Promise.all, a useEffect reloads the data whenever the filters change, and handleSave creates or updates depending on whether an expense is being edited.
- Confirmed the API URL comes from VITE_API_URL and that all API calls are in one file (expenseApi.js).
- Confirmed client/.env is ignored by Git and only client/.env.example is committed.
- Ran the app with the backend and tested in the browser: adding an expense, the list, the summary cards, and delete (with a confirmation).
- Ran npm run lint and npm run build in the client folder. (only if you did it)
- Stopped the backend and reloaded the page. The UI showed an error banner with "Try again" and not a blank screen, and the data came back after restarting the server. (only if you did it)

What I found and fixed:
- Found that when any API request failed, the whole expense list disappeared and only the error banner was left, even though the data was still safe. I changed the condition so the list stays visible when there is data. (only if you made this change)
- After saving a new expense the form kept the old values. I added a formVersion state that changes after each successful save, so the form resets. (only if you made this change)

Outcome:
Working React frontend connected to the Express API: add, edit, delete, filter and summary. It shows loading, empty and error states.

Known limitations:
- No user login, so all expenses are shared.
- The date filter uses UTC, so a late-night expense in India can land on the neighbouring day.
- If filters are changed quickly, an older request can finish after a newer one and briefly show stale results.


## Task 6: Custom delete confirmation dialog

Prompt I gave Code0:
In the client, replace window.confirm in handleDelete in App.jsx with a custom confirmation modal component ConfirmDialog (title "Delete expense?", the expense title in the message, Cancel and Delete buttons, closes on Escape and on clicking the backdrop). Track expenseToDelete in App.jsx state, and only call the delete API when the user clicks Delete. Style it in plain CSS to match the existing design. Show me the plan first.

What Code0 did:
Showed a plan first, then created a ConfirmDialog component, wired it into App.jsx and added styles.

What I checked myself:
- Confirmed window.confirm no longer appears anywhere in the code.
- Tested Cancel (nothing is deleted), Escape, clicking the backdrop, and Delete (the expense is removed and the summary updates).

Outcome:
A styled confirmation dialog replaces the browser popup.


## Task 7: Dark theme

Prompt I gave Code0:
Restyle the client UI as a professional dark theme. Define all colors as CSS variables in client/src/index.css (near-black background, slightly lighter card surfaces, subtle borders, light text, muted gray secondary text, one indigo or violet accent, a red for errors and delete). Update any hard-coded light colors in App.css (error banner, category pills, status dot, hover states) to use the variables. Set color-scheme: dark so date pickers and scrollbars are dark. Make sure inputs, selects, the table, the summary cards and the delete dialog all have enough contrast. Don't change any component logic or the layout. Show me the plan first.

What Code0 did:
Showed a plan first. It limited changes to index.css and App.css, and the only commands it could run were npm run build and npm run lint. After I approved it, it defined the dark color variables and updated the hard-coded light colors.

What I checked myself:
- Confirmed in the plan and in Source Control that only the two CSS files changed and no .jsx logic was touched.
- Checked the cards, form, filters, table, category pills, error banner and delete dialog for readability and contrast.
- Re-tested add, edit, delete and filters after the change.
- Ran npm run build and npm run lint.

What I changed by hand:
- Long notes were cut off with "..." in the list, so I changed the .expense-note style to let the full note wrap.
- Removed the Vite devtools overlay from the dev page and from vite.config.js so it doesn't appear in screenshots.

Outcome:
A professional dark UI with no behavior changes.


## Task 8: Responsive layout

Prompt I gave Code0:
Make the client UI fully responsive for phones (360px), tablets (768px) and desktops, using only CSS changes in client/src/App.css. Check the topbar, summary cards, form, filters, expense table (keep horizontal scroll inside its container), delete dialog and the edit form. No horizontal page scrolling at any width, tap targets at least 40px high on mobile, and don't change any .jsx logic. Show me the plan first.

What Code0 did:
Showed a plan first. It limited changes to client/src/App.css, and the only commands it could run were npm run build and npm run lint. After I approved it, it added responsive rules for the topbar, summary cards, form, filters, table scrolling and the delete dialog.

What I checked myself:
- Confirmed in the plan and in Source Control that only App.css changed.
- Tested the page in Chrome DevTools device mode at phone, tablet and desktop widths.
- Checked that the page doesn't scroll sideways and that the table scrolls only inside its own box.
- Checked that the delete dialog fits on a small screen and that buttons are easy to tap.
- Ran npm run build and npm run lint.

What I changed by hand:
- Hid the default scrollbar so it doesn't clash with the dark theme. The page still scrolls normally with the mouse wheel or touch.

Outcome:
The UI works on phone, tablet and desktop with no changes to component logic.