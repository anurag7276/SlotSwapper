const User = require('../models/User');


const sendTokenResponse = (user, statusCode, res) => {
 
  const token = user.getSignedJwtToken();

  const options = {
    expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day
    httpOnly: true, 
  };

  if (process.env.NODE_ENV === 'production') {
    options.secure = true; // Only send over HTTPS in production
  }

  res
    .status(statusCode)
    .cookie('token', token, options) // Send cookie
    .json({
      success: true,
      token,
      user: { // Send back non-sensitive user data
        id: user._id,
        name: user.name,
        email: user.email,
      }
    });
};


exports.registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1. Check if all fields are provided
    if (!name || !email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide name, email, and password' 
      });
    }

    // 2. Check if user already exists
    let user = await User.findOne({ email });

    if (user) {
      return res.status(400).json({ 
        success: false, 
        message: 'User already exists' 
      });
    }

    // 3. Create the new user
    
    user = await User.create({
      name,
      email,
      password,
    });

    // 4. Send token and user data back
    sendTokenResponse(user, 201, res); // 201 = Created

  } catch (error) {
    console.error(error);
    // Handle validation errors (e.g., invalid email)
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ success: false, message: messages });
    }
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};



exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Check if email and password are provided
    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide an email and password' 
      });
    }

    // 2. Find user by email
 
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' // 401 = Unauthorized
      });
    }

    // 3. Check if password matches

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    // 4. Send token and user data back
    sendTokenResponse(user, 200, res); // 200 = OK

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};