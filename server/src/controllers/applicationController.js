const mongoose = require('mongoose');
const Application = require('../models/Application');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const EDITABLE = ['company', 'role', 'status', 'location', 'workMode', 'stipend', 'appliedOn', 'deadline', 'jobLink', 'notes'];
const pick = (body) => Object.fromEntries(EDITABLE.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Every query is scoped to req.user so users only ever see their own data.
async function findOwned(id, userId) {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid application id', 400);
  const app = await Application.findOne({ _id: id, user: userId });
  if (!app) throw new AppError('Application not found', 404);
  return app;
}

// GET /api/applications?status=&search=&sort=&page=&limit=
exports.list = asyncHandler(async (req, res) => {
  const { status, search, sort = '-createdAt' } = req.query;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);

  const filter = { user: req.user._id };
  if (status) filter.status = status;
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ company: rx }, { role: rx }, { location: rx }];
  }

  const [items, total] = await Promise.all([
    Application.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    Application.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) || 1 });
});

// GET /api/applications/stats -> count per status
exports.stats = asyncHandler(async (req, res) => {
  const rows = await Application.aggregate([
    { $match: { user: req.user._id } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  const byStatus = Object.fromEntries(Application.STATUSES.map((s) => [s, 0]));
  rows.forEach((r) => { byStatus[r._id] = r.count; });
  const total = rows.reduce((n, r) => n + r.count, 0);
  res.json({ total, byStatus });
});

exports.getOne = asyncHandler(async (req, res) => {
  res.json(await findOwned(req.params.id, req.user._id));
});

exports.create = asyncHandler(async (req, res) => {
  const app = await Application.create({ ...pick(req.body), user: req.user._id });
  res.status(201).json(app);
});

exports.update = asyncHandler(async (req, res) => {
  const app = await findOwned(req.params.id, req.user._id);
  Object.assign(app, pick(req.body));
  await app.save();
  res.json(app);
});

exports.remove = asyncHandler(async (req, res) => {
  const app = await findOwned(req.params.id, req.user._id);
  await app.deleteOne();
  res.status(204).end();
});
