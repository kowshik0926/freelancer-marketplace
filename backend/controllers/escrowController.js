const Escrow = require('../models/Escrow');
const Project = require('../models/Project');

exports.createEscrow = (req, res, next) => {
  // Escrow is created in acceptBid - this is for manual create if needed
  res.status(400).json({ message: 'Use accept bid to create escrow' });
};

exports.fundEscrow = async (req, res, next) => {
  try {
    const { escrowId } = req.body;
    const escrow = await Escrow.findById(escrowId);
    if (!escrow) return res.status(404).json({ message: 'Escrow not found' });
    if (escrow.client.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only client can fund escrow' });
    }
    if (escrow.status !== 'pending') {
      return res.status(400).json({ message: 'Escrow already funded or released' });
    }
    escrow.status = 'funded';
    escrow.fundedAt = new Date();
    await escrow.save();
    res.json({ success: true, escrow, message: 'Escrow funded successfully' });
  } catch (error) {
    next(error);
  }
};

exports.releasePayment = async (req, res, next) => {
  try {
    const { escrowId } = req.body;
    const escrow = await Escrow.findById(escrowId).populate('project');
    if (!escrow) return res.status(404).json({ message: 'Escrow not found' });
    if (escrow.client.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only client can release payment' });
    }
    if (escrow.status !== 'funded') {
      return res.status(400).json({ message: 'Escrow must be funded before release' });
    }

    escrow.status = 'released';
    escrow.releasedAt = new Date();
    await escrow.save();

    await Project.findByIdAndUpdate(escrow.project._id, { status: 'completed' });

    res.json({
      success: true,
      escrow,
      message: 'Payment released to freelancer. Project completed.',
    });
  } catch (error) {
    next(error);
  }
};

exports.getEscrowByProject = async (req, res, next) => {
  try {
    const escrow = await Escrow.findOne({ project: req.params.projectId })
      .populate('project')
      .populate('freelancer', 'name email profileImage')
      .populate('client', 'name email');
    if (!escrow) return res.status(404).json({ message: 'Escrow not found' });
    const canView =
      escrow.client._id.toString() === req.user.id || escrow.freelancer._id.toString() === req.user.id;
    if (!canView) return res.status(403).json({ message: 'Not authorized' });
    res.json({ success: true, escrow });
  } catch (error) {
    next(error);
  }
};

exports.getClientEscrows = async (req, res, next) => {
  try {
    const escrows = await Escrow.find({ client: req.user.id })
      .populate('project', 'title budget')
      .populate('freelancer', 'name profileImage')
      .sort({ createdAt: -1 });
    res.json({ success: true, escrows });
  } catch (error) {
    next(error);
  }
};

exports.getFreelancerEscrows = async (req, res, next) => {
  try {
    const escrows = await Escrow.find({ freelancer: req.user.id })
      .populate('project', 'title budget')
      .populate('client', 'name profileImage')
      .sort({ createdAt: -1 });
    const totalEarnings = escrows
      .filter((e) => e.status === 'released')
      .reduce((sum, e) => sum + e.amount, 0);
    res.json({ success: true, escrows, totalEarnings });
  } catch (error) {
    next(error);
  }
};
