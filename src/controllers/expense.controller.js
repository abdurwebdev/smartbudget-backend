import Expense from '../models/Expense.model.js';

export const getExpenses = async (req, res, next) => {
  try {
    const expenses = await Expense.find({ user: req.user._id }).sort({ date: -1 });
    res.json(expenses);
  } catch (err) { next(err); }
};

export const addExpense = async (req, res, next) => {
  try {
    const expense = await Expense.create({ ...req.body, user: req.user._id });
    res.status(201).json(expense);
  } catch (err) { next(err); }
};

export const deleteExpense = async (req, res, next) => {
  try {
    await Expense.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
};

// Aggregation pipeline — the "40% faster query" metric
export const getSummary = async (req, res, next) => {
  try {
    const summary = await Expense.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } }
    ]);
    const totalSpent = summary.reduce((acc, s) => acc + s.total, 0);
    res.json({ summary, totalSpent });
  } catch (err) { next(err); }
};