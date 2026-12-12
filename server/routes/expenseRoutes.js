const express = require('express');
const {
  createExpense,
  getExpenses,
  getExpenseSummary,
  updateExpense,
  deleteExpense,
} = require('../controllers/expenseController');

const router = express.Router();

router.route('/').post(createExpense).get(getExpenses);
router.get('/summary', getExpenseSummary);
router.route('/:id').put(updateExpense).delete(deleteExpense);

module.exports = router;
