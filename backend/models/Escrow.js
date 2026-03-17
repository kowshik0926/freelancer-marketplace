const mongoose = require('mongoose');

const escrowSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    bid: { type: mongoose.Schema.Types.ObjectId, ref: 'Bid', required: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    freelancer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'funded', 'released'],
      default: 'pending',
    },
    fundedAt: Date,
    releasedAt: Date,
  },
  { timestamps: true }
);

escrowSchema.index({ project: 1 }, { unique: true });
escrowSchema.index({ client: 1, status: 1 });
escrowSchema.index({ freelancer: 1, status: 1 });

module.exports = mongoose.model('Escrow', escrowSchema);
