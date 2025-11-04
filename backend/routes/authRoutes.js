const express = require('express');
const router = express.Router();

// We import the controller functions
const { registerUser, loginUser } = require('../controllers/authController');


router.post('/register', registerUser);


router.post('/login', loginUser);

module.exports = router;