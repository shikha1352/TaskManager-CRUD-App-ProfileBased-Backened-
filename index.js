const express = require('express');
const app = express();
const authRouter = require('./routers/authRouter');
const tasksRouter = require('./routers/tasksRouter');

app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/tasks', tasksRouter);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log('Server running on port 5000');
});