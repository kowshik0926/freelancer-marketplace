
const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  name:String,
  email:String,
  password:String,
  role:{type:String,enum:['client','freelancer'],default:'freelancer'}
});
module.exports = mongoose.model('User',userSchema);
