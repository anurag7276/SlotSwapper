const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');


const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes'); 
const swapRoutes = require('./routes/swapRoutes');


dotenv.config();


connectDB();

const app = express();



const allowedOrigins = [
  process.env.LIVE_FRONTEND_URL,  
  process.env.DEV_FRONTEND_URL    
];

const corsOptions = {
  origin: (origin, callback) => {
    if (allowedOrigins.includes(origin) || !origin) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
};



app.use(cors(corsOptions));

app.use(express.json());

// --- Mount Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes); 
app.use('/api/swap', swapRoutes);

// --- Basic Test Route ---
app.get('/api/test', (req, res) => {
  res.status(200).json({
    message: 'Welcome to the SlotSwapper API! Server is running.',
  });
});

// --- Start the Server ---
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${5000}`);
});