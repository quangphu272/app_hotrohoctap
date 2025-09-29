const express = require('express');
const { authenticate, authorize } = require('../../middleware/auth');
const { 
	getProgressByChild, 
	updateProgress, 
	getProgressStats, 
	getRecentProgress,
	recordGameResult,
	recordLessonResult,
	getChildAchievements
} = require('../../controllers/progressController');
const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Progress routes for specific child
router.get('/child/:childId', authorize(['parent','admin']), getProgressByChild);
router.put('/child/:childId', authorize(['parent','admin']), updateProgress);
router.get('/child/:childId/stats', authorize(['parent','admin']), getProgressStats);
router.get('/child/:childId/recent', authorize(['parent','admin']), getRecentProgress);
router.get('/child/:childId/achievements', authorize(['parent','admin','child']), getChildAchievements);

// Record results
router.post('/game/result', authorize(['parent','child','admin']), recordGameResult);
router.post('/lesson/result', authorize(['parent','child','admin']), recordLessonResult);

// User progress stats
router.get('/stats/:userId', getProgressStats);
router.get('/recent/:userId', getRecentProgress);

module.exports = router;
