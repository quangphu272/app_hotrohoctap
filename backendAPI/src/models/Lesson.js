const mongoose = require('mongoose');

const LessonSchema = new mongoose.Schema(
	{
		category: { type: String, enum: ['letter', 'number', 'color', 'action'], required: true },
		title: { type: String, required: true },
		description: String,
		imageUrl: String,
		audioUrl: String,
		content: {
			text: String,
			examples: [String],
			exercises: [{
				type: { type: String, enum: ['multiple_choice', 'drag_drop', 'matching', 'coloring'] },
				question: String,
				options: [String],
				correctAnswer: mongoose.Schema.Types.Mixed,
				imageUrl: String
			}]
		},
		level: { 
			type: String, 
			enum: ['beginner', 'intermediate', 'advanced'], 
			default: 'beginner' 
		},
		order: Number,
		estimatedTime: { type: Number, default: 10 }, // in minutes
		prerequisites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' }],
		isActive: { type: Boolean, default: true }
	},
	{ timestamps: true }
);

module.exports = mongoose.model('Lesson', LessonSchema);
