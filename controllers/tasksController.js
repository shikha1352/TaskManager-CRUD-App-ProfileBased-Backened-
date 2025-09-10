const Task = require('../models/tasksModel');

const VALID_STATUS = ['TO Do','In Progress','Completed'];

// Create task
exports.createTask = async (req, res) => {
  try {
    const { title, description, status } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });
    if (status && !VALID_STATUS.includes(status)) return res.status(400).json({ error: 'Invalid status' });
    const userId = req.user && req.user.id ? req.user.id : null;
    const id = await Task.createTask(title, description || '', status , userId);
    const created = await Task.getTaskById(id);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
// Get tasks (with filtering, sorting, search)
exports.getTasks = async (req, res) => {
  try {
    const { status, sort, order,search } = req.query;
    const sortBy = sort;
    const opts = {
      status,
      search,
      sortBy,
      order: order,
      userId: req.user && req.user.id,
      isAdmin: req.user && req.user.role === 'admin'
    };
    const tasks = await Task.getTasks(opts);
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get single task
exports.getTaskById = async (req, res) => {
  try {
    const id = req.params.id;
    const task = await Task.getTaskById(id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    // if not admin, check ownership
    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update entire task (PUT)
exports.updateTask = async (req, res) => {
  try {
    const id = req.params.id;
    const { title, description, status } = req.body;
    if (status && !VALID_STATUS.includes(status)) return res.status(400).json({ error: 'Invalid status' });
    const task = await Task.getTaskById(id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    await Task.updateTask(id, { title, description, status });
    const updated = await Task.getTaskById(id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Patch status
exports.updateStatus = async (req, res) => {
  try {
    const id = req.params.id;
    const { status } = req.body;
    if (!VALID_STATUS.includes(status)) return res.status(400).json({ error: 'Invalid status' });
    const task = await Task.getTaskById(id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    await Task.updateStatus(id, status);
    const updated = await Task.getTaskById(id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Mark complete
exports.markComplete = async (req, res) => {
  try {
    const id = req.params.id;
    const task = await Task.getTaskById(id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    await Task.markComplete(id);
    const updated = await Task.getTaskById(id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete task
exports.deleteTask = async (req, res) => {
  try {
    const id = req.params.id;
    const task = await Task.getTaskById(id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    await Task.deleteTask(id);
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};