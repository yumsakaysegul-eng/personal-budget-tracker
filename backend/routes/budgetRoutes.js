const express = require('express');
const router = express.Router();
const budgetController = require('../controllers/budgetController');
const auth = require('../middleware/auth');

// All budget routes are protected by JWT authentication
router.use(auth);

router.get('/', budgetController.getBudget);
router.post('/', budgetController.setBudget);

module.exports = router;
