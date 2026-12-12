const Expense = require('../models/Expense');

function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function parseDate(value, field, endOfDay = false) {
  if (typeof value !== 'string' || value.length === 0) {
    throw badRequest(`Invalid ${field}`);
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw badRequest(`Invalid ${field}`);
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    if (date.toISOString().slice(0, 10) !== value) {
      throw badRequest(`Invalid ${field}`);
    }
    if (endOfDay) {
      date.setUTCHours(23, 59, 59, 999);
    }
  }

  return date;
}

async function createExpense(req, res, next) {
  try {
    const expense = await Expense.create(req.body);
    res.status(201).json(expense);
  } catch (error) {
    next(error);
  }
}

async function getExpenses(req, res, next) {
  try {
    const filter = {};

    if (req.query.category !== undefined) {
      if (typeof req.query.category !== 'string') {
        throw badRequest('Invalid category');
      }
      filter.category = req.query.category;
    }

    const date = {};
    if (req.query.startDate !== undefined) {
      date.$gte = parseDate(req.query.startDate, 'startDate');
    }
    if (req.query.endDate !== undefined) {
      date.$lte = parseDate(req.query.endDate, 'endDate', true);
    }
    if (date.$gte && date.$lte && date.$gte > date.$lte) {
      throw badRequest('startDate must be on or before endDate');
    }
    if (Object.keys(date).length > 0) {
      filter.date = date;
    }

    const expenses = await Expense.find(filter).sort({ date: -1 });
    res.json(expenses);
  } catch (error) {
    next(error);
  }
}

async function updateExpense(req, res, next) {
  try {
    const expense = await Expense.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    res.json(expense);
  } catch (error) {
    next(error);
  }
}

async function deleteExpense(req, res, next) {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    res.json({ message: 'Expense deleted successfully' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createExpense,
  getExpenses,
  updateExpense,
  deleteExpense,
};
