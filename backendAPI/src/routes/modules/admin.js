const express = require('express');
const { authenticate, authorize } = require('../../middleware/auth');
const { getStats, getUsers, getChildren, getReports } = require('../../controllers/adminController');
const router = express.Router();

// All routes require authentication and admin role
router.use(authenticate);
router.use(authorize(['admin']));

// Admin dashboard stats
router.get('/stats', getStats);

// User management
router.get('/users', getUsers);

// Children management
router.get('/children', getChildren);

// Reports management
router.get('/reports', getReports);

module.exports = router;