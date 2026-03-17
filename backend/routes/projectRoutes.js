
const express = require('express');
const router = express.Router();

router.post('/create', (req,res)=>res.json({msg:"Create Project"}));
router.get('/', (req,res)=>res.json({msg:"All Projects"}));
router.get('/:id', (req,res)=>res.json({msg:"Single Project"}));

module.exports = router;
