const express = require('express');
const router = express.Router();
const TaskController = require('../controllers/tasksController');
const { authenticate } = require('../middlewares/auth');

// Create
router.post('/', authenticate, TaskController.createTask);

// Read all (with filters)
router.get('/', authenticate, TaskController.getTasks);

// Read single
router.get('/:id', authenticate, TaskController.getTaskById);

// Update entire task
router.put('/:id', authenticate, TaskController.updateTask);

// Patch status
router.patch('/:id/status', authenticate, TaskController.updateStatus);

// Mark completed
router.patch('/:id/complete', authenticate, TaskController.markComplete);

// Delete
router.delete('/:id', authenticate, TaskController.deleteTask);

module.exports = router;