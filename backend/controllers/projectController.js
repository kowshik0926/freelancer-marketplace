const Project = require('../models/Project');
const Bid = require('../models/Bid');

exports.createProject = async (req, res, next) => {
  try {
    req.body.client = req.user.id;
    const project = await Project.create(req.body);
    res.status(201).json({ success: true, project });
  } catch (error) {
    next(error);
  }
};

exports.getProjects = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';
    const category = req.query.category || '';
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

    const filter = { status: { $ne: 'cancelled' } };
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { skills: { $regex: search, $options: 'i' } },
      ];
    }
    if (category) filter.category = new RegExp(category, 'i');

    const [projects, total] = await Promise.all([
      Project.find(filter)
        .populate('client', 'name profileImage')
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit)
        .lean(),
      Project.countDocuments(filter),
    ]);

    res.json({
      success: true,
      projects,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

exports.getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('client', 'name email profileImage')
      .populate('acceptedBid');
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json({ success: true, project });
  } catch (error) {
    next(error);
  }
};

exports.updateProject = async (req, res, next) => {
  try {
    let project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.client.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update' });
    }
    if (project.status !== 'open') {
      return res.status(400).json({ message: 'Cannot edit project in progress' });
    }
    project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, project });
  } catch (error) {
    next(error);
  }
};

exports.deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.client.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete' });
    }
    if (project.status !== 'open') {
      return res.status(400).json({ message: 'Cannot delete project with active bids' });
    }
    await project.deleteOne();
    res.json({ success: true, message: 'Project deleted' });
  } catch (error) {
    next(error);
  }
};

exports.getMyProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({ client: req.user.id })
      .populate('acceptedBid')
      .sort({ createdAt: -1 });
    res.json({ success: true, projects });
  } catch (error) {
    next(error);
  }
};
