jest.mock('../models/Expense', () => ({
  create: jest.fn(),
  find: jest.fn(),
  aggregate: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findByIdAndDelete: jest.fn(),
}));

const request = require('supertest');
const Expense = require('../models/Expense');
const app = require('../server');

describe('expense routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('creates an expense with status 201', async () => {
    const expense = { _id: 'expense-1', title: 'Lunch', amount: 12 };
    Expense.create.mockResolvedValue(expense);

    const response = await request(app)
      .post('/api/expenses')
      .send({ title: 'Lunch', amount: 12, category: 'Food' });

    expect(response.status).toBe(201);
    expect(response.body).toEqual(expense);
  });

  test('returns validation messages with status 400', async () => {
    Expense.create.mockRejectedValue({
      name: 'ValidationError',
      errors: { title: { message: 'Path `title` is required.' } },
    });

    const response = await request(app).post('/api/expenses').send({});

    expect(response.status).toBe(400);
    expect(response.body.errors).toEqual(['Path `title` is required.']);
  });

  test('filters expenses by category and inclusive date range, newest first', async () => {
    const expenses = [{ _id: 'expense-1', title: 'Lunch' }];
    const sort = jest.fn().mockResolvedValue(expenses);
    Expense.find.mockReturnValue({ sort });

    const response = await request(app).get('/api/expenses').query({
      category: 'Food',
      startDate: '2025-01-02',
      endDate: '2025-01-03',
    });

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expenses);
    expect(Expense.find).toHaveBeenCalledWith({
      category: 'Food',
      date: {
        $gte: new Date('2025-01-02T00:00:00.000Z'),
        $lte: new Date('2025-01-03T23:59:59.999Z'),
      },
    });
    expect(sort).toHaveBeenCalledWith({ date: -1 });
  });

  test('rejects invalid date filters with status 400', async () => {
    const response = await request(app).get('/api/expenses').query({ startDate: 'not-a-date' });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Invalid startDate');
    expect(Expense.find).not.toHaveBeenCalled();
  });

  test('returns an aggregated summary with category totals sorted descending', async () => {
    const summary = {
      total: 40,
      count: 3,
      byCategory: [
        { category: 'Food', total: 30, count: 2 },
        { category: 'Bills', total: 10, count: 1 },
      ],
    };
    Expense.aggregate.mockResolvedValue([summary]);

    const response = await request(app).get('/api/expenses/summary').query({
      startDate: '2025-01-02',
      endDate: '2025-01-03',
    });

    expect(response.status).toBe(200);
    expect(response.body).toEqual(summary);
    expect(Expense.aggregate).toHaveBeenCalledWith([
      {
        $match: {
          date: {
            $gte: new Date('2025-01-02T00:00:00.000Z'),
            $lte: new Date('2025-01-03T23:59:59.999Z'),
          },
        },
      },
      expect.objectContaining({
        $facet: expect.objectContaining({
          byCategory: expect.arrayContaining([
            expect.objectContaining({ $sort: { total: -1, _id: 1 } }),
          ]),
        }),
      }),
      expect.objectContaining({ $project: expect.any(Object) }),
    ]);
  });

  test('returns a zero summary when there are no matching expenses', async () => {
    Expense.aggregate.mockResolvedValue([{ total: 0, count: 0, byCategory: [] }]);

    const response = await request(app).get('/api/expenses/summary');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ total: 0, count: 0, byCategory: [] });
    expect(Expense.aggregate).toHaveBeenCalledWith([
      expect.objectContaining({ $facet: expect.any(Object) }),
      expect.objectContaining({ $project: expect.any(Object) }),
    ]);
  });

  test('rejects invalid summary date filters', async () => {
    const response = await request(app).get('/api/expenses/summary').query({ endDate: 'invalid' });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Invalid endDate');
    expect(Expense.aggregate).not.toHaveBeenCalled();
  });

  test('updates an expense', async () => {
    const expense = { _id: 'expense-1', title: 'Dinner' };
    Expense.findByIdAndUpdate.mockResolvedValue(expense);

    const response = await request(app).put('/api/expenses/expense-1').send({ title: 'Dinner' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expense);
    expect(Expense.findByIdAndUpdate).toHaveBeenCalledWith('expense-1', { title: 'Dinner' }, {
      new: true,
      runValidators: true,
    });
  });

  test('returns 404 when an expense does not exist', async () => {
    Expense.findByIdAndDelete.mockResolvedValue(null);

    const response = await request(app).delete('/api/expenses/missing');

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Expense not found');
  });

  test('returns 400 for an invalid expense ID', async () => {
    Expense.findByIdAndDelete.mockRejectedValue({ name: 'CastError', path: '_id' });

    const response = await request(app).delete('/api/expenses/not-an-id');

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Invalid expense ID');
  });

  test('returns 404 for an unknown route', async () => {
    const response = await request(app).get('/api/unknown');

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Route not found');
  });
});
