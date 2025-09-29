const mongoose = require('mongoose');

const ProgressSchema = new mongoose.Schema(
	{
		child: { type: mongoose.Schema.Types.ObjectId, ref: 'Child', required: true },
		lesson: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
		status: { 
			type: String, 
			enum: ['not_started', 'in_progress', 'completed'], 
			default: 'not_started' 
		},
		score: { type: Number, default: 0 },
		timeSpent: { type: Number, default: 0 }, // in minutes
		attempts: { type: Number, default: 0 },
		completedAt: Date,
		notes: String
	},
	{ timestamps: true }
);

// Index for efficient queries
ProgressSchema.index({ child: 1, lesson: 1 }, { unique: true });

module.exports = mongoose.model('Progress', ProgressSchema);
