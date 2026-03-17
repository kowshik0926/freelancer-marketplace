
const express = require('express');
const router = express.Router();

router.post('/place', (req,res)=>res.json({msg:"Place Bid"}));
router.get('/project/:id', (req,res)=>res.json({msg:"Project Bids"}));

module.exports = router;
