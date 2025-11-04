const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true, // No two users can share an email
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email',
    ],
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: 6,
    select: false, // This will prevent the password from being sent back in queries
  },
}, {
  // Adds createdAt and updatedAt timestamps automatically
  timestamps: true, 
});


UserSchema.pre('save', async function (next) {
  // 'this' refers to the user document being saved
  
  // If the password hasn't been modified, skip hashing
  if (!this.isModified('password')) {
    return next();
  }

  // Generate a 'salt' to add randomness to the hash
  const salt = await bcrypt.genSalt(10);
  
  // Hash the password with the salt
  this.password = await bcrypt.hash(this.password, salt);
  next();
});


UserSchema.methods.matchPassword = async function (enteredPassword) {
  // 'this.password' is the hashed password from the database
  return await bcrypt.compare(enteredPassword, this.password);
};


const jwt = require('jsonwebtoken');

UserSchema.methods.getSignedJwtToken = function () {
  return jwt.sign(
    { id: this._id }, // This is the 'payload' of the token
    process.env.JWT_SECRET, // The secret key from our .env file
    { expiresIn: '1d' } // Token expires in 1 day
  );
};

const User = mongoose.model('User', UserSchema);

module.exports = User;