const Joi = require('joi');
const Child = require('../models/Child');

const listChildren = async (req, res, next) => {
	try {
		const query = req.user.role === 'parent' ? { parent: req.user.id } : {};
		const children = await Child.find(query).populate('parent', 'name email');
		res.json({ success: true, data: children });
	} catch (e) {
		next(e);
	}
};

const createChild = async (req, res, next) => {
	try {
		const schema = Joi.object({
			name: Joi.string().required(),
			birthdate: Joi.date().required(),
			gender: Joi.string().valid('male', 'female').required(),
			classroom: Joi.string().optional(),
			avatarUrl: Joi.string().uri().optional(),
			learningLevel: Joi.string().valid('beginner', 'intermediate', 'advanced').optional(),
			preferences: Joi.object({
				favoriteColors: Joi.array().items(Joi.string()).optional(),
				favoriteActivities: Joi.array().items(Joi.string()).optional(),
				learningStyle: Joi.string().valid('visual', 'auditory', 'kinesthetic').optional()
			}).optional(),
			// For adding child via email
			email: Joi.string().email().optional(),
			inviteMessage: Joi.string().optional()
		});
		const value = await schema.validateAsync(req.body);
		
		// If email is provided, create invitation instead of direct child
		if (value.email) {
			const Invitation = require('../models/Invitation');
			const invitation = await Invitation.create({
				parent: req.user.id,
				childEmail: value.email,
				childName: value.name,
				message: value.inviteMessage || 'Bạn được mời tham gia hệ thống học tập',
				status: 'pending'
			});
			
			// Send invitation email (implement email service)
			// await sendInvitationEmail(value.email, invitation);
			
			return res.status(201).json({ 
				success: true, 
				message: 'Lời mời đã được gửi đến email',
				data: { invitation }
			});
		}
		
		const child = await Child.create({ ...value, parent: req.user.id });
		res.status(201).json({ success: true, data: child });
	} catch (e) {
		next(e);
	}
};

const updateChild = async (req, res, next) => {
	try {
		const schema = Joi.object({ 
			name: Joi.string().optional(), 
			birthdate: Joi.date().optional(), 
			gender: Joi.string().valid('male', 'female').optional(),
			classroom: Joi.string().optional(),
			avatarUrl: Joi.string().uri().optional(),
			learningLevel: Joi.string().valid('beginner', 'intermediate', 'advanced').optional(),
			preferences: Joi.object({
				favoriteColors: Joi.array().items(Joi.string()).optional(),
				favoriteActivities: Joi.array().items(Joi.string()).optional(),
				learningStyle: Joi.string().valid('visual', 'auditory', 'kinesthetic').optional()
			}).optional()
		});
		const value = await schema.validateAsync(req.body);
		const child = await Child.findOneAndUpdate({ _id: req.params.id, parent: req.user.id }, value, { new: true });
		if (!child) return res.status(404).json({ success: false, message: 'Không tìm thấy' });
		res.json({ success: true, data: child });
	} catch (e) {
		next(e);
	}
};

const deleteChild = async (req, res, next) => {
	try {
		const child = await Child.findOneAndDelete({ _id: req.params.id, parent: req.user.id });
		if (!child) return res.status(404).json({ success: false, message: 'Không tìm thấy' });
		res.json({ success: true });
	} catch (e) {
		next(e);
	}
};

const getProgress = async (req, res, next) => {
	try {
		const child = await Child.findOne({ _id: req.params.id, parent: req.user.id });
		if (!child) return res.status(404).json({ success: false, message: 'Không tìm thấy' });
		res.json({ success: true, data: child.progress });
	} catch (e) {
		next(e);
	}
};

const updateProgress = async (req, res, next) => {
	try {
		const schema = Joi.object({ lettersCompleted: Joi.number(), numbersCompleted: Joi.number(), colorsCompleted: Joi.number(), actionsCompleted: Joi.number() });
		const value = await schema.validateAsync(req.body);
		const child = await Child.findOneAndUpdate({ _id: req.params.id, parent: req.user.id }, { $set: Object.fromEntries(Object.entries(value).map(([k, v]) => [`progress.${k}`, v])) }, { new: true });
		if (!child) return res.status(404).json({ success: false, message: 'Không tìm thấy' });
		res.json({ success: true, data: child.progress });
	} catch (e) {
		next(e);
	}
};

const getChildById = async (req, res, next) => {
	try {
		const child = await Child.findOne({ _id: req.params.id, parent: req.user.id });
		if (!child) return res.status(404).json({ success: false, message: 'Không tìm thấy' });
		res.json({ success: true, data: child });
	} catch (e) {
		next(e);
	}
};

const getChildStats = async (req, res, next) => {
	try {
		const child = await Child.findOne({ _id: req.params.id, parent: req.user.id });
		if (!child) return res.status(404).json({ success: false, message: 'Không tìm thấy' });

		// Get progress statistics
		const Progress = require('../models/Progress');
		const stats = await Progress.aggregate([
			{ $match: { child: child._id } },
			{
				$group: {
					_id: null,
					totalLessons: { $sum: 1 },
					completedLessons: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
					averageScore: { $avg: '$score' },
					totalTimeSpent: { $sum: '$timeSpent' }
				}
			}
		]);

		res.json({ success: true, data: stats[0] || { totalLessons: 0, completedLessons: 0, averageScore: 0, totalTimeSpent: 0 } });
	} catch (e) {
		next(e);
	}
};

const getChildActivities = async (req, res, next) => {
	try {
		const { childId } = req.params;
		const { page = 1, limit = 20, type, startDate, endDate } = req.query;
		
		const child = await Child.findOne({ _id: childId, parent: req.user.id });
		if (!child) return res.status(404).json({ success: false, message: 'Child not found' });

		const filter = { child: child._id };
		if (type) filter.type = type;
		if (startDate && endDate) {
			filter.createdAt = {
				$gte: new Date(startDate),
				$lte: new Date(endDate)
			};
		}

		const Progress = require('../models/Progress');
		const activities = await Progress.find(filter)
			.populate('lesson', 'title category level')
			.populate('game', 'title type category')
			.sort({ createdAt: -1 })
			.limit(parseInt(limit))
			.skip((parseInt(page) - 1) * parseInt(limit));

		const total = await Progress.countDocuments(filter);

		res.json({
			success: true,
			data: {
				activities,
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

const getChildGameResults = async (req, res, next) => {
	try {
		const { childId } = req.params;
		const { page = 1, limit = 20, gameType, startDate, endDate } = req.query;
		
		const child = await Child.findOne({ _id: childId, parent: req.user.id });
		if (!child) return res.status(404).json({ success: false, message: 'Child not found' });

		const filter = { child: child._id, type: 'game' };
		if (gameType) {
			const Game = require('../models/Game');
			const games = await Game.find({ type: gameType });
			filter.game = { $in: games.map(g => g._id) };
		}
		if (startDate && endDate) {
			filter.createdAt = {
				$gte: new Date(startDate),
				$lte: new Date(endDate)
			};
		}

		const Progress = require('../models/Progress');
		const gameResults = await Progress.find(filter)
			.populate('game', 'title type category')
			.sort({ createdAt: -1 })
			.limit(parseInt(limit))
			.skip((parseInt(page) - 1) * parseInt(limit));

		const total = await Progress.countDocuments(filter);

		// Calculate game statistics
		const gameStats = await Progress.aggregate([
			{ $match: { child: child._id, type: 'game' } },
			{
				$group: {
					_id: '$game',
					totalGames: { $sum: 1 },
					averageScore: { $avg: '$score' },
					bestScore: { $max: '$score' },
					totalTimeSpent: { $sum: '$timeSpent' }
				}
			},
			{
				$lookup: {
					from: 'games',
					localField: '_id',
					foreignField: '_id',
					as: 'gameInfo'
				}
			}
		]);

		res.json({
			success: true,
			data: {
				gameResults,
				gameStats,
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

const linkChildToParent = async (req, res, next) => {
	try {
		const schema = Joi.object({ childId: Joi.string().required() });
		const { childId } = await schema.validateAsync(req.body);
		const child = await Child.findById(childId);
		if (!child) return res.status(404).json({ success: false, message: 'Không tìm thấy trẻ' });
		if (child.parent.toString() !== req.user.id) {
			return res.status(403).json({ success: false, message: 'Không có quyền liên kết trẻ này' });
		}
		res.json({ success: true, data: child });
	} catch (e) {
		next(e);
	}
};

module.exports = {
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
};
