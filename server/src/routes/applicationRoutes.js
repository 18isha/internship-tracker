const router = require('express').Router();
const { body, query } = require('express-validator');
const validate = require('../middleware/validate');
const protect = require('../middleware/auth');
const ctrl = require('../controllers/applicationController');
const { STATUSES } = require('../models/Application');

// isCreate=true makes company and role required; on update every field is optional.
const rules = (isCreate) => {
  const req = (chain) => (isCreate ? chain : chain.optional());
  return [
    req(body('company').trim().notEmpty().withMessage('Company is required')).isLength({ max: 100 }),
    req(body('role').trim().notEmpty().withMessage('Role is required')).isLength({ max: 100 }),
    body('status').optional().isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
    body('workMode').optional().isIn(['On-site', 'Remote', 'Hybrid']).withMessage('Invalid work mode'),
    body('stipend').optional().isFloat({ min: 0 }).withMessage('Stipend must be a positive number').toFloat(),
    body('appliedOn').optional({ values: 'falsy' }).isISO8601().withMessage('appliedOn must be a date'),
    body('deadline').optional({ values: 'falsy' }).isISO8601().withMessage('deadline must be a date'),
    body('jobLink').optional({ values: 'falsy' }).isURL().withMessage('Job link must be a valid URL'),
    body('notes').optional().isLength({ max: 1000 }).withMessage('Notes can be at most 1000 characters'),
  ];
};

router.use(protect);

router.get(
  '/',
  [
    query('status').optional().isIn(STATUSES).withMessage('Unknown status'),
    query('sort').optional().isIn(['createdAt', '-createdAt', 'deadline', '-deadline', 'company', '-company']),
  ],
  validate,
  ctrl.list
);
router.get('/stats', ctrl.stats);
router.get('/:id', ctrl.getOne);
router.post('/', rules(true), validate, ctrl.create);
router.patch('/:id', rules(false), validate, ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
