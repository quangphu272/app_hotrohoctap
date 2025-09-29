const express = require('express');
const { authenticate, authorize } = require('../../middleware/auth');
const { listLessons, getLessonById, completeLesson, createLesson, updateLesson, deleteLesson, getLessonsByCategory, getRecommendedLessons, searchLessons } = require('../../controllers/lessonController');
const router = express.Router();

// Public routes (no authentication required)
router.get('/', listLessons);
router.get('/search', searchLessons);
router.get('/category/:category', getLessonsByCategory);
router.get('/:id', getLessonById);

// Protected routes
router.use(authenticate);

// Lesson completion (for parents/children)
router.post('/:id/complete', authorize(['parent','admin']), completeLesson);

// Recommended lessons for specific child
router.get('/child/:childId/recommended', authorize(['parent','admin']), getRecommendedLessons);

// Admin routes for lesson management
router.post('/', authorize(['admin']), createLesson);
router.put('/:id', authorize(['admin']), updateLesson);
router.delete('/:id', authorize(['admin']), deleteLesson);

module.exports = router;
