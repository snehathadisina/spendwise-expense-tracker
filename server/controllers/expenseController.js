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

function getDateFilter(query) {
  const date = {};
  if (query.startDate !== undefined) {
    date.$gte = parseDate(query.startDate, 'startDate');
  }
  if (query.endDate !== undefined) {
    date.$lte = parseDate(query.endDate, 'endDate', true);
  }
  if (date.$gte && date.$lte && date.$gte > date.$lte) {
    throw badRequest('startDate must be on or before endDate');
  }

  return Object.keys(date).length > 0 ? date : undefined;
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

    const dateFilter = getDateFilter(req.query);
    if (dateFilter) {
      filter.date = dateFilter;
    }

    const expenses = await Expense.find(filter).sort({ date: -1 });
    res.json(expenses);
  } catch (error) {
    next(error);
  }
}

async function getExpenseSummary(req, res, next) {
  try {
    const dateFilter = getDateFilter(req.query);
    const pipeline = [];

    if (dateFilter) {
      pipeline.push({ $match: { date: dateFilter } });
    }

    pipeline.push(
      {
        $facet: {
          overall: [
            {
              $group: {
                _id: null,
                total: { $sum: '$amount' },
                count: { $sum: 1 },
              },
            },
          ],
          byCategory: [
            {
              $group: {
                _id: '$category',
                total: { $sum: '$amount' },
                count: { $sum: 1 },
              },
            },
            { $sort: { total: -1, _id: 1 } },
          ],
        },
      },
      {
        $project: {
          _id: 0,
          total: { $ifNull: [{ $arrayElemAt: ['$overall.total', 0] }, 0] },
          count: { $ifNull: [{ $arrayElemAt: ['$overall.count', 0] }, 0] },
          byCategory: {
            $map: {
              input: '$byCategory',
              as: 'categorySummary',
              in: {
                category: '$$categorySummary._id',
                total: '$$categorySummary.total',
                count: '$$categorySummary.count',
              },
            },
          },
        },
      }
    );

    const [summary] = await Expense.aggregate(pipeline);
    res.json(summary || { total: 0, count: 0, byCategory: [] });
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
  getExpenseSummary,
  updateExpense,
  deleteExpense,
};
