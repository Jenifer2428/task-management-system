
const mongoose = require("mongoose");
const Task = require("../models/taskModel");

// Create Task
const createTask = async (req, res, next) => {
    try {
        const { title, description, status, priority, dueDate } = req.body;

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Task title is required"
            });
        }

        if (status && !["Pending", "In Progress", "Completed"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status"
            });
        }

        if (priority && !["Low", "Medium", "High"].includes(priority)) {
            return res.status(400).json({
                success: false,
                message: "Invalid priority"
            });
        }

        if (dueDate && Number.isNaN(Date.parse(dueDate))) {
            return res.status(400).json({
                success: false,
                message: "Invalid due date"
            });
        }

        const task = await Task.create({
            title,
            description,
            status,
            priority,
            dueDate
        });

        res.status(201).json({
            success: true,
            message: "Task created successfully",
            data: task
        });

    } catch (error) {
        next(error);
    }
};

// Get All Tasks with Search, Filter and Sort
const getTasks = async (req, res, next) => {
    try {
        const { status, priority, search, sort } = req.query;

        const filter = {};

        if (status) {
            if (!["Pending", "In Progress", "Completed"].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid status filter"
                });
            }
            filter.status = status;
        }

        if (priority) {
            if (!["Low", "Medium", "High"].includes(priority)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid priority filter"
                });
            }
            filter.priority = priority;
        }

        if (search) {
            filter.title = {
                $regex: search,
                $options: "i"
            };
        }

        const sortOptions = {
            latest: { createdAt: -1 },
            oldest: { createdAt: 1 },
            dueDate: { dueDate: 1 }
        };

        if (sort && !sortOptions[sort]) {
            return res.status(400).json({
                success: false,
                message: "Invalid sort option"
            });
        }

        const tasks = await Task.find(filter)
            .sort(sortOptions[sort] || { createdAt: -1 });

        res.status(200).json({
            success: true,
            count: tasks.length,
            data: tasks
        });

    } catch (error) {
        next(error);
    }
};

// Get Single Task
const getTaskById = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            data: task
        });

    } catch (error) {
        next(error);
    }
};

// Update Task
const updateTask = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        const allowedFields = [
            "title",
            "description",
            "status",
            "priority",
            "dueDate"
        ];

        const keys = Object.keys(req.body);

        if (
            keys.length === 0 ||
            keys.some(key => !allowedFields.includes(key))
        ) {
            return res.status(400).json({
                success: false,
                message: "Provide valid fields to update"
            });
        }

        if (
            req.body.title !== undefined &&
            (typeof req.body.title !== "string" || !req.body.title.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Title cannot be empty"
            });
        }

        if (
            req.body.status !== undefined &&
            !["Pending", "In Progress", "Completed"].includes(req.body.status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid status"
            });
        }

        if (
            req.body.priority !== undefined &&
            !["Low", "Medium", "High"].includes(req.body.priority)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid priority"
            });
        }

        if (
            req.body.dueDate &&
            Number.isNaN(Date.parse(req.body.dueDate))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid due date"
            });
        }

        if (req.body.title !== undefined) {
            req.body.title = req.body.title.trim();
        }

        const task = await Task.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task updated successfully",
            data: task
        });

    } catch (error) {
        next(error);
    }
};

// Delete Task
const deleteTask = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        const task = await Task.findByIdAndDelete(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};

// Task Statistics
const getTaskStats = async (req, res, next) => {
    try {
        const total = await Task.countDocuments();
        const pending = await Task.countDocuments({ status: "Pending" });
        const inProgress = await Task.countDocuments({ status: "In Progress" });
        const completed = await Task.countDocuments({ status: "Completed" });

        res.status(200).json({
            success: true,
            data: {
                total,
                pending,
                inProgress,
                completed
            }
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask,
    getTaskStats
};
