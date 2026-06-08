const express = require('express');
const router = express.Router();
const savingController = require('../controllers/savingController');
const auth = require('../middleware/auth');

// All saving routes are protected by JWT authentication
router.use(auth);

router.get('/', savingController.getSavings);
router.post('/', savingController.createSavingGoal);
router.put('/:id', savingController.updateSavingGoal);
router.delete('/:id', savingController.deleteSavingGoal);

module.exports = router;
