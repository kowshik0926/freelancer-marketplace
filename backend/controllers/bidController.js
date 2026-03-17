const Bid = require('../models/Bid');
const Project = require('../models/Project');
const Escrow = require('../models/Escrow');

exports.placeBid = async (req, res, next) => {
  try {
    const { projectId, amount, proposal } = req.body;
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.client.toString() === req.user.id) {
      return res.status(400).json({ message: 'Cannot bid on your own project' });
    }
    if (project.status !== 'open') {
      return res.status(400).json({ message: 'Project is not accepting bids' });
    }
    const existing = await Bid.findOne({ project: projectId, freelancer: req.user.id });
    if (existing) return res.status(400).json({ message: 'You have already placed a bid on this project' });
    if (amount > project.budget) {
      return res.status(400).json({ message: 'Bid amount cannot exceed project budget' });
    }

    const bid = await Bid.create({
      project: projectId,
      freelancer: req.user.id,
      amount,
      proposal,
    });
    await bid.populate('freelancer', 'name profileImage');
    res.status(201).json({ success: true, bid });
  } catch (error) {
    next(error);
  }
};

exports.getBidsByProject = async (req, res, next) => {
  try {
    const bids = await Bid.find({ project: req.params.projectId })
      .populate('freelancer', 'name email profileImage skills bio')
      .sort({ amount: 1 });
    res.json({ success: true, bids });
  } catch (error) {
    next(error);
  }
};

exports.acceptBid = async (req, res, next) => {
  try {
    const { bidId } = req.body;
    const bid = await Bid.findById(bidId).populate('project');
    if (!bid) return res.status(404).json({ message: 'Bid not found' });
    if (bid.project.client.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to accept this bid' });
    }
    if (bid.status !== 'pending') {
      return res.status(400).json({ message: 'Bid already processed' });
    }

    const escrow = await Escrow.create({
      project: bid.project._id,
      bid: bid._id,
      client: req.user.id,
      freelancer: bid.freelancer,
      amount: bid.amount,
      status: 'pending',
    });

    bid.status = 'accepted';
    await bid.save();

    await Bid.updateMany({ project: bid.project._id, _id: { $ne: bidId } }, { status: 'rejected' });
    await Project.findByIdAndUpdate(bid.project._id, {
      status: 'in-progress',
      acceptedBid: bid._id,
    });

    res.json({
      success: true,
      message: 'Bid accepted. Escrow created. Fund the escrow to start.',
      escrow,
      bid,
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyBids = async (req, res, next) => {
  try {
    const bids = await Bid.find({ freelancer: req.user.id })
      .populate('project')
      .sort({ createdAt: -1 });
    res.json({ success: true, bids });
  } catch (error) {
    next(error);
  }
};
