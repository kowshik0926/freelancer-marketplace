const express = require('express');
const router = express.Router();
const {
  fundEscrow,
  releasePayment,
  getEscrowByProject,
  getClientEscrows,
  getFreelancerEscrows,
} = require('../controllers/escrowController');
const { protect, authorize } = require('../middleware/auth');

router.post('/fund', protect, authorize('client'), fundEscrow);
router.post('/release', protect, authorize('client'), releasePayment);
router.get('/project/:projectId', protect, getEscrowByProject);
router.get('/client', protect, authorize('client'), getClientEscrows);
router.get('/freelancer', protect, authorize('freelancer'), getFreelancerEscrows);

module.exports = router;
