const pool = require('../utils/db');

/**
 * Create a new task
 */
exports.createTask = async (title, description, status, userId) => {
  const [result] = await pool.query(
    'INSERT INTO tasks (title, description, status, user_id, created_at, updated_at) VALUES (?, ?, ?, ?, NOW(), NOW())',
    [title, description, status, userId]
  );
  return result.insertId;
};

/**
 * Get tasks with filtering, sorting, pagination and search
 * options: { status, search, sortBy, order, userId, isAdmin }
 */
exports.getTasks = async (options = {}) => {
  const { status, search, sortBy='id', order='desc', page=1, limit=10, userId, isAdmin } = options;
  const where = [];
  const params = [];

  if (!isAdmin && userId) {
    where.push('user_id = ?');
    params.push(userId);
  }

  if (status) {
    where.push('status = ?');
    params.push(status);
  }

  if (search) {
    where.push('(title LIKE ? OR description LIKE ?)');
    params.push('%' + search + '%', '%' + search + '%');
  }

  const whereClause = where.length ? ('WHERE ' + where.join(' AND ')) : '';

  const offset = (page - 1) * limit;
  const orderClause = `ORDER BY ${pool.escapeId ? pool.escapeId(sortBy) : sortBy} ${order === 'desc' ? 'DESC' : 'ASC'}`;

  const sql = `SELECT * FROM tasks ${whereClause} ${orderClause} LIMIT ? OFFSET ?`;
  params.push(Number(limit), Number(offset));

  const [rows] = await pool.query(sql, params);
  return rows;
};

exports.getTaskById = async (id) => {
  const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [id]);
  return rows[0];
};

exports.updateTask = async (id, fields = {}) => {
  const sets = [];
  const params = [];
  if (fields.title !== undefined) { sets.push('title = ?'); params.push(fields.title); }
  if (fields.description !== undefined) { sets.push('description = ?'); params.push(fields.description); }
  if (fields.status !== undefined) { sets.push('status = ?'); params.push(fields.status); }
  if (!sets.length) return;
  params.push(id);
  const sql = `UPDATE tasks SET ${sets.join(', ')}, updated_at = NOW() WHERE id = ?`;
  const [result] = await pool.query(sql, params);
  return result.affectedRows;
};

exports.updateStatus = async (id, status) => {
  const [result] = await pool.query('UPDATE tasks SET status = ?, updated_at = NOW() WHERE id = ?', [status, id]);
  return result.affectedRows;
};

exports.markComplete = async (id) => {
  const [result] = await pool.query('UPDATE tasks SET status = ?, updated_at = NOW() WHERE id = ?', ['Completed', id]);
  return result.affectedRows;
};

exports.deleteTask = async (id) => {
  const [result] = await pool.query('DELETE FROM tasks WHERE id = ?', [id]);
  return result.affectedRows;
};