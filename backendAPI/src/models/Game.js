const mongoose = require('mongoose');

const GameSchema = new mongoose.Schema(
	{
		key: { type: String, required: true, unique: true },
		type: { type: String, enum: ['puzzle', 'coloring', 'matching', 'memory', 'quiz'], required: true },
		title: { type: String, required: true },
		description: String,
		category: { type: String, enum: ['letter', 'number', 'color', 'action'], required: true },
		level: { 
			type: String, 
			enum: ['beginner', 'intermediate', 'advanced'], 
			default: 'beginner' 
		},
		data: {
			instructions: String,
			items: [{
				id: String,
				imageUrl: String,
				text: String,
				audioUrl: String,
				position: { x: Number, y: Number }
			}],
			scoring: {
				pointsPerItem: { type: Number, default: 10 },
				timeBonus: { type: Number, default: 5 },
				maxScore: { type: Number, default: 100 }
			}
		},
		imageUrl: String,
		estimatedTime: { type: Number, default: 5 }, // in minutes
		ageRange: {
			min: { type: Number, default: 3 },
			max: { type: Number, default: 6 }
		},
		isActive: { type: Boolean, default: true }
	},
	{ timestamps: true }
);

module.exports = mongoose.model('Game', GameSchema);
