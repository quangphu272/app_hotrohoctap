const express = require('express');
const { authenticate, authorize } = require('../../middleware/auth');
const { 
	listChildren, 
	createChild, 
	updateChild, 
	deleteChild, 
	getProgress, 
	updateProgress, 
	getChildById, 
	getChildStats, 
	linkChildToParent,
	getChildActivities,
	getChildGameResults
} = require('../../controllers/childController');
const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Child management routes
router.get('/', authorize(['parent','admin']), listChildren);
router.post('/', authorize(['parent','admin']), createChild);
router.get('/:id', authorize(['parent','admin']), getChildById);
router.put('/:id', authorize(['parent','admin']), updateChild);
router.delete('/:id', authorize(['parent','admin']), deleteChild);

// Progress routes
router.get('/:id/progress', authorize(['parent','admin']), getProgress);
router.put('/:id/progress', authorize(['parent','admin']), updateProgress);
router.get('/:id/stats', authorize(['parent','admin']), getChildStats);

// Activities and results
router.get('/:childId/activities', authorize(['parent','admin']), getChildActivities);
router.get('/:childId/game-results', authorize(['parent','admin']), getChildGameResults);

// Link child to parent
router.post('/link', authorize(['parent','admin']), linkChildToParent);

module.exports = router;
