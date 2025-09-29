const Joi = require('joi');
const Game = require('../models/Game');
const Child = require('../models/Child');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');

// Configure multer for image uploads
const storage = multer.diskStorage({
	destination: (req, file, cb) => {
		const uploadPath = 'uploads/games';
		if (!fs.existsSync(uploadPath)) {
			fs.mkdirSync(uploadPath, { recursive: true });
		}
		cb(null, uploadPath);
	},
	filename: (req, file, cb) => {
		const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
		cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
	}
});

const upload = multer({ 
	storage: storage,
	limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
	fileFilter: (req, file, cb) => {
		if (file.mimetype.startsWith('image/')) {
			cb(null, true);
		} else {
			cb(new Error('Only image files are allowed'), false);
		}
	}
});

const listGames = async (req, res, next) => {
	try {
		const { page = 1, limit = 20, type, category, level } = req.query;
		const filter = { isActive: true };
		if (type) filter.type = type;
		if (category) filter.category = category;
		if (level) filter.level = level;

		const games = await Game.find(filter)
			.sort({ createdAt: -1 })
			.limit(parseInt(limit))
			.skip((parseInt(page) - 1) * parseInt(limit));

		const total = await Game.countDocuments(filter);

		res.json({
			success: true,
			data: {
				games,
				pagination: {
					total,
					page: parseInt(page),
					limit: parseInt(limit),
					pages: Math.ceil(total / parseInt(limit))
				}
			}
		});
	} catch (e) {
		next(e);
	}
};

const getGameById = async (req, res, next) => {
	try {
		const game = await Game.findById(req.params.id);
		if (!game) return res.status(404).json({ success: false, message: 'Game not found' });
		res.json({ success: true, data: game });
	} catch (e) {
		next(e);
	}
};

const createGame = async (req, res, next) => {
	try {
		const schema = Joi.object({
			key: Joi.string().required(),
			type: Joi.string().valid('puzzle', 'coloring', 'matching', 'memory', 'quiz', 'guess_image', 'guess_number').required(),
			title: Joi.string().required(),
			description: Joi.string().optional(),
			category: Joi.string().valid('letter', 'number', 'color', 'action').required(),
			level: Joi.string().valid('beginner', 'intermediate', 'advanced').optional(),
			data: Joi.object({
				instructions: Joi.string().optional(),
				items: Joi.array().items(Joi.object({
					id: Joi.string().required(),
					imageUrl: Joi.string().optional(),
					text: Joi.string().optional(),
					audioUrl: Joi.string().optional(),
					position: Joi.object({
						x: Joi.number().required(),
						y: Joi.number().required()
					}).optional()
				})).optional(),
				scoring: Joi.object({
					pointsPerItem: Joi.number().optional(),
					timeBonus: Joi.number().optional(),
					maxScore: Joi.number().optional()
				}).optional(),
				// For puzzle games
				puzzlePieces: Joi.array().items(Joi.object({
					id: Joi.string().required(),
					imageUrl: Joi.string().required(),
					correctPosition: Joi.object({
						x: Joi.number().required(),
						y: Joi.number().required()
					}).required()
				})).optional(),
				// For guess games
				questions: Joi.array().items(Joi.object({
					id: Joi.string().required(),
					imageUrl: Joi.string().required(),
					question: Joi.string().required(),
					options: Joi.array().items(Joi.string()).required(),
					correctAnswer: Joi.string().required(),
					explanation: Joi.string().optional()
				})).optional()
			}).required(),
			imageUrl: Joi.string().optional(),
			estimatedTime: Joi.number().optional(),
			ageRange: Joi.object({
				min: Joi.number().optional(),
				max: Joi.number().optional()
			}).optional()
		});

		const gameData = await schema.validateAsync(req.body);
		const game = await Game.create(gameData);
		res.status(201).json({ success: true, data: game });
	} catch (e) {
		next(e);
	}
};

const updateGame = async (req, res, next) => {
	try {
		const schema = Joi.object({
			title: Joi.string().optional(),
			description: Joi.string().optional(),
			category: Joi.string().valid('letter', 'number', 'color', 'action').optional(),
			level: Joi.string().valid('beginner', 'intermediate', 'advanced').optional(),
			data: Joi.object().optional(),
			imageUrl: Joi.string().optional(),
			estimatedTime: Joi.number().optional(),
			ageRange: Joi.object({
				min: Joi.number().optional(),
				max: Joi.number().optional()
			}).optional(),
			isActive: Joi.boolean().optional()
		});

		const updateData = await schema.validateAsync(req.body);
		const game = await Game.findByIdAndUpdate(
			req.params.id,
			updateData,
			{ new: true }
		);

		if (!game) {
			return res.status(404).json({ success: false, message: 'Game not found' });
		}

		res.json({ success: true, data: game });
	} catch (e) {
		next(e);
	}
};

const deleteGame = async (req, res, next) => {
	try {
		const game = await Game.findByIdAndDelete(req.params.id);
		if (!game) {
			return res.status(404).json({ success: false, message: 'Game not found' });
		}
		res.json({ success: true, message: 'Game deleted successfully' });
	} catch (e) {
		next(e);
	}
};

// Upload image for puzzle game and split it into pieces
const uploadPuzzleImage = async (req, res, next) => {
	try {
		if (!req.file) {
			return res.status(400).json({ success: false, message: 'No image uploaded' });
		}

		const { rows = 3, cols = 3 } = req.body;
		const imagePath = req.file.path;
		const pieces = [];

		// Use sharp to split image into pieces
		const image = sharp(imagePath);
		const metadata = await image.metadata();
		const pieceWidth = Math.floor(metadata.width / cols);
		const pieceHeight = Math.floor(metadata.height / rows);

		for (let row = 0; row < rows; row++) {
			for (let col = 0; col < cols; col++) {
				const pieceId = `piece_${row}_${col}`;
				const piecePath = `uploads/games/pieces/${pieceId}_${Date.now()}.jpg`;
				
				// Ensure pieces directory exists
				const piecesDir = 'uploads/games/pieces';
				if (!fs.existsSync(piecesDir)) {
					fs.mkdirSync(piecesDir, { recursive: true });
				}

				await image
					.extract({
						left: col * pieceWidth,
						top: row * pieceHeight,
						width: pieceWidth,
						height: pieceHeight
					})
					.jpeg()
					.toFile(piecePath);

				pieces.push({
					id: pieceId,
					imageUrl: piecePath,
					correctPosition: {
						x: col * pieceWidth,
						y: row * pieceHeight
					}
				});
			}
		}

		res.json({
			success: true,
			data: {
				originalImage: req.file.path,
				pieces: pieces,
				rows: parseInt(rows),
				cols: parseInt(cols)
			}
		});
	} catch (e) {
		next(e);
	}
};

// Upload image for guess games
const uploadGuessImage = async (req, res, next) => {
	try {
		if (!req.file) {
			return res.status(400).json({ success: false, message: 'No image uploaded' });
		}

		res.json({
			success: true,
			data: {
				imageUrl: req.file.path,
				filename: req.file.filename
			}
		});
	} catch (e) {
		next(e);
	}
};

const playGame = async (req, res, next) => {
	try {
		const schema = Joi.object({
			childId: Joi.string().required(),
			gameKey: Joi.string().required(),
			score: Joi.number().required(),
			timeSpent: Joi.number().optional(),
			answers: Joi.array().items(Joi.object({
				questionId: Joi.string().required(),
				answer: Joi.string().required(),
				isCorrect: Joi.boolean().required()
			})).optional()
		});

		const { childId, gameKey, score, timeSpent, answers } = await schema.validateAsync(req.body);
		const child = await Child.findOne({ _id: childId, parent: req.user.id });
		if (!child) return res.status(404).json({ success: false, message: 'Child not found' });

		// Record game progress
		const game = await Game.findOne({ key: gameKey });
		if (!game) return res.status(404).json({ success: false, message: 'Game not found' });

		// Update child's progress
		child.progress.games.push({
			gameKey,
			score,
			timeSpent: timeSpent || 0,
			answers: answers || [],
			completedAt: new Date()
		});

		await child.save();

		// Calculate achievements
		const achievements = [];
		if (score >= 90) achievements.push('excellent');
		if (score >= 80) achievements.push('good');
		if (score >= 70) achievements.push('pass');

		res.json({
			success: true,
			data: {
				score,
				achievements,
				message: score >= 80 ? 'Tuyệt vời!' : score >= 60 ? 'Tốt lắm!' : 'Cố gắng thêm nhé!'
			}
		});
	} catch (e) {
		next(e);
	}
};

module.exports = {
	listGames,
	getGameById,
	createGame,
	updateGame,
	deleteGame,
	uploadPuzzleImage,
	uploadGuessImage,
	playGame,
	upload
};