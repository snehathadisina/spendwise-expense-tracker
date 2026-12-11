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