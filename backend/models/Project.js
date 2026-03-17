const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'] },
    description: { type: String, required: [true, 'Description is required'] },
    budget: { type: Number, required: [true, 'Budget is required'] },
    category: { type: String, required: [true, 'Category is required'] },
    skills: [{ type: String }],
    deadline: Date,
    status: {
      type: String,
      enum: ['open', 'in-progress', 'completed', 'cancelled'],
      default: 'open',
    },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    acceptedBid: { type: mongoose.Schema.Types.ObjectId, ref: 'Bid' },
  },
  { timestamps: true }
);

projectSchema.index({ title: 'text', description: 'text', skills: 'text', category: 'text' });
projectSchema.index({ client: 1, status: 1 });
projectSchema.index({ budget: 1 });
projectSchema.index({ category: 1 });

module.exports = mongoose.model('Project', projectSchema);
