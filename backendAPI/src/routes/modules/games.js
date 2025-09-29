const express = require('express');
const { authenticate, authorize } = require('../../middleware/auth');
const { 
	listGames, 
	getGameById, 
	playGame, 
	createGame, 
	updateGame, 
	deleteGame,
	uploadPuzzleImage,
	uploadGuessImage,
	upload
} = require('../../controllers/gameController');
const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Public routes (no authentication required)
router.get('/', listGames);
router.get('/:id', getGameById);

// Protected routes
router.post('/:id/play', authorize(['parent', 'child', 'admin']), playGame);

// Admin routes for game management
router.post('/', authorize(['admin']), createGame);
router.put('/:id', authorize(['admin']), updateGame);
router.delete('/:id', authorize(['admin']), deleteGame);

// Image upload routes
router.post('/upload/puzzle', authorize(['admin']), upload.single('image'), uploadPuzzleImage);
router.post('/upload/guess', authorize(['admin']), upload.single('image'), uploadGuessImage);

module.exports = router;