const mongoose = require('mongoose');
const crypto = require('crypto');

const passwordResetTokenSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  token: { type: String, required: true },
  expiresAt: { type: Date, required: true },
});

passwordResetTokenSchema.index({ token: 1 });
passwordResetTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index

passwordResetTokenSchema.statics.createToken = async function (userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  await this.create({ user: userId, token, expiresAt });
  return token;
};

passwordResetTokenSchema.statics.verifyToken = async function (token) {
  const record = await this.findOne({ token }).populate('user');
  if (!record || record.expiresAt < new Date()) return null;
  return record.user;
};

module.exports = mongoose.model('PasswordResetToken', passwordResetTokenSchema);
