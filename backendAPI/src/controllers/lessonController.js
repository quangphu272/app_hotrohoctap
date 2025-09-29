const Joi = require('joi');
const Lesson = require('../models/Lesson');
const Child = require('../models/Child');

const listLessons = async (req, res, next) => {
	try {
		const { category, level, limit = 20, page = 1 } = req.query;
		const filter = { isActive: true };
		if (category) filter.category = category;
		if (level) filter.level = level;
		
		const lessons = await Lesson.find(filter)
			.sort({ order: 1 })
			.limit(parseInt(limit))
			.skip((parseInt(page) - 1) * parseInt(limit));
		
		const total = await Lesson.countDocuments(filter);
		
		res.json({ 
			success: true, 
			data: { 
				lessons, 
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

const getLessonById = async (req, res, next) => {
	try {
		const lesson = await Lesson.findById(req.params.id);
		if (!lesson) return res.status(404).json({ success: false, message: 'Không tìm thấy' });
		res.json({ success: true, data: lesson });
	} catch (e) {
		next(e);
	}
};

const completeLesson = async (req, res, next) => {
	try {
		const schema = Joi.object({ childId: Joi.string().required() });
		const { childId } = await schema.validateAsync(req.body);
		const lesson = await Lesson.findById(req.params.id);
		if (!lesson) return res.status(404).json({ success: false, message: 'Không tìm thấy bài học' });
		const child = await Child.findOne({ _id: childId, parent: req.user.id });
		if (!child) return res.status(404).json({ success: false, message: 'Không tìm thấy trẻ' });
		switch (lesson.category) {
			case 'letter':
				child.progress.lettersCompleted = (child.progress.lettersCompleted || 0) + 1;
				break;
			case 'number':
				child.progress.numbersCompleted = (child.progress.numbersCompleted || 0) + 1;
				break;
			case 'color':
				child.progress.colorsCompleted = (child.progress.colorsCompleted || 0) + 1;
				break;
			case 'action':
				child.progress.actionsCompleted = (child.progress.actionsCompleted || 0) + 1;
				break;
			default:
				break;
		}
		await child.save();
		res.status(201).json({ success: true, data: child.progress });
	} catch (e) {
		next(e);
	}
};

const createLesson = async (req, res, next) => {
	try {
		const schema = Joi.object({
			category: Joi.string().valid('letter', 'number', 'color', 'action').required(),
			title: Joi.string().required(),
			description: Joi.string().optional(),
			imageUrl: Joi.string().uri().optional(),
			audioUrl: Joi.string().uri().optional(),
			content: Joi.object({
				text: Joi.string().optional(),
				examples: Joi.array().items(Joi.string()).optional(),
				exercises: Joi.array().items(Joi.object({
					type: Joi.string().valid('multiple_choice', 'drag_drop', 'matching', 'coloring', 'fill_blank').required(),
					question: Joi.string().required(),
					options: Joi.array().items(Joi.string()).optional(),
					correctAnswer: Joi.any().required(),
					imageUrl: Joi.string().uri().optional(),
					// For fill_blank exercises
					text: Joi.string().optional(),
					blanks: Joi.array().items(Joi.object({
						position: Joi.number().required(),
						correctAnswer: Joi.string().required(),
						options: Joi.array().items(Joi.string()).optional()
					})).optional()
				})).optional()
			}).optional(),
			level: Joi.string().valid('beginner', 'intermediate', 'advanced').optional(),
			order: Joi.number().optional(),
			estimatedTime: Joi.number().min(1).optional(),
			prerequisites: Joi.array().items(Joi.string()).optional()
		});
		const value = await schema.validateAsync(req.body);
		const lesson = await Lesson.create(value);
		res.status(201).json({ success: true, data: lesson });
	} catch (e) {
		next(e);
	}
};

const updateLesson = async (req, res, next) => {
	try {
		const schema = Joi.object({ category: Joi.string().valid('letter', 'number', 'color', 'action'), title: Joi.string(), imageUrl: Joi.string(), content: Joi.string(), order: Joi.number() });
		const value = await schema.validateAsync(req.body);
		const lesson = await Lesson.findByIdAndUpdate(req.params.id, value, { new: true });
		if (!lesson) return res.status(404).json({ success: false, message: 'Không tìm thấy' });
		res.json({ success: true, data: lesson });
	} catch (e) {
		next(e);
	}
};

const deleteLesson = async (req, res, next) => {
	try {
		const lesson = await Lesson.findByIdAndDelete(req.params.id);
		if (!lesson) return res.status(404).json({ success: false, message: 'Không tìm thấy' });
		res.json({ success: true });
	} catch (e) {
		next(e);
	}
};

const getLessonsByCategory = async (req, res, next) => {
	try {
		const { category } = req.params;
		const { level, limit = 20, page = 1 } = req.query;
		
		const filter = { category, isActive: true };
		if (level) filter.level = level;
		
		const lessons = await Lesson.find(filter)
			.sort({ order: 1 })
			.limit(parseInt(limit))
			.skip((parseInt(page) - 1) * parseInt(limit));
		
		const total = await Lesson.countDocuments(filter);
		
		res.json({ 
			success: true, 
			data: { 
				lessons, 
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

const getRecommendedLessons = async (req, res, next) => {
	try {
		const { childId } = req.params;
		const child = await Child.findOne({ _id: childId, parent: req.user.id });
		if (!child) return res.status(404).json({ success: false, message: 'Không tìm thấy trẻ' });
		
		// Get child's learning level and preferences
		const level = child.learningLevel || 'beginner';
		const learningStyle = child.preferences?.learningStyle || 'visual';
		
		// Find lessons suitable for the child
		const lessons = await Lesson.find({
			level: { $lte: level },
			isActive: true
		})
		.sort({ order: 1 })
		.limit(10);
		
		res.json({ success: true, data: lessons });
	} catch (e) {
		next(e);
	}
};

const searchLessons = async (req, res, next) => {
	try {
		const { q, category, level, limit = 20, page = 1 } = req.query;
		
		const filter = { isActive: true };
		if (q) {
			filter.$or = [
				{ title: { $regex: q, $options: 'i' } },
				{ description: { $regex: q, $options: 'i' } }
			];
		}
		if (category) filter.category = category;
		if (level) filter.level = level;
		
		const lessons = await Lesson.find(filter)
			.sort({ order: 1 })
			.limit(parseInt(limit))
			.skip((parseInt(page) - 1) * parseInt(limit));
		
		const total = await Lesson.countDocuments(filter);
		
		res.json({ 
			success: true, 
			data: { 
				lessons, 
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

module.exports = { 
	listLessons, 
	getLessonById, 
	completeLesson, 
	createLesson, 
	updateLesson, 
	deleteLesson,
	getLessonsByCategory,
	getRecommendedLessons,
	searchLessons
};
