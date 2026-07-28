const Task = require('../models/Task');

// @desc    Create a new task
// @route   POST /api/tasks
const createTask = async (req, res) => {
    try {
        const { title, description, status, dueDate } = req.body;
        
        const task = await Task.create({
            title,
            description,
            status,
            dueDate,
            user: req.user.id // Assign the logged-in user to the task
        });

        res.status(201).json(task);
    } catch (error) {
        res.status(400).json({ message: 'Failed to create task', error: error.message });
    }
};

// @desc    Get logged-in user's tasks
// @route   GET /api/tasks
const getTasks = async (req, res) => {
    try {
        // Only fetch tasks belonging to this user
        const tasks = await Task.find({ user: req.user.id });
        res.status(200).json(tasks);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch tasks', error: error.message });
    }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
const updateTask = async (req, res) => {
    try {
        const { id } = req.params;
        const task = await Task.findById(id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        // Check if the user owns the task
        if (task.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized to update this task' });
        }

        const updatedTask = await Task.findByIdAndUpdate(id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json(updatedTask);
    } catch (error) {
        res.status(400).json({ message: 'Failed to update task', error: error.message });
    }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
    try {
        const { id } = req.params;
        const task = await Task.findById(id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        // Check if the user owns the task
        if (task.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized to delete this task' });
        }

        await task.deleteOne();

        res.status(200).json({ message: 'Task deleted successfully', id });
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete task', error: error.message });
    }
};

module.exports = {
    createTask,
    getTasks,
    updateTask,
    deleteTask
};
