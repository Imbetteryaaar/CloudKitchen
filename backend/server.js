const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config();
const { Server } = require('socket.io');
const textToSpeech = require('@google-cloud/text-to-speech');
const fs = require('fs');




const app = express();
const PORT = 8080;
const client = new textToSpeech.TextToSpeechClient();


// Middleware to parse JSON and URL-encoded data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("node_modules/bootstrap/dist/css"));

// MongoDB Connection
const MONGO_URL = "mongodb://127.0.0.1:27017/cloudkitchen";

async function connectDB() {
  try {
    await mongoose.connect(MONGO_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 10000 
    });
    console.log(" MongoDB connection established");
  } catch (err) {
    console.error(" MongoDB connection failed:", err.message);
    setTimeout(connectDB, 5000);
  }
}

// Event listeners
mongoose.connection.on('error', err => {
  console.error("Mongoose connection error:", err.message);
});

mongoose.connection.on('disconnected', () => {
  console.warn(" MongoDB disconnected. reconnecting");
  connectDB();
});

mongoose.connection.on('connected', () => {
  console.log(" MongoDB connected successfully.");
});



connectDB();


// Routes (must be before Angular static files)
const userRoutes = require("./routes/userRoutes");
const indexRoutes = require("./routes/indexRoutes");
const recipeRoutes = require("./routes/recipeRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");
const aiRoutes = require('./routes/aiRoutes');
const translateRoutes = require('./routes/translateRoutes');






app.use("/api", userRoutes);
app.use("/api", indexRoutes);
app.use("/api", recipeRoutes);
app.use("/api", inventoryRoutes);
app.use('/api', aiRoutes);
app.use('/api', translateRoutes);

app.use('/34380884/audio', express.static(path.join(__dirname, 'public')));




// Serve Angular app
const angularDistPath = path.join(__dirname, '../dist/CloudKitchenProApp/browser');
app.use(express.static(angularDistPath));

app.get(/^(?!\/api\/).*/, (req, res) => {
  res.sendFile(path.join(angularDistPath, 'index.html'));
});

const http = require('http');
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Socket.io
io.on('connection', (socket) => {
  console.log('connected:', socket.id);

  socket.on('tts', async (text) => {
    console.log('text to speak:', text);

    try {
      const request = {
        input: { text },
        voice: { languageCode: 'en-US', name: 'en-US-Studio-M' },
        audioConfig: { audioEncoding: 'MP3' },
      };

      const [response] = await client.synthesizeSpeech(request);

      const publicDir = path.join(__dirname, 'public');
      if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir);

      const fileName = `speech-${Date.now()}.mp3`;
      const filePath = path.join(publicDir, fileName);

      fs.writeFileSync(filePath, response.audioContent, 'binary');
      console.log('Audio saved:', filePath);

      socket.emit('tts-result', { success: true, url: `/${fileName}` });
    } catch (err) {
      console.error('TTS Error:', err);
      socket.emit('tts-result', { success: false, error: err.message });
    }
  });

  socket.on('disconnect', () => {
    console.log('disconnected:', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Cloud Kitchen running at http://localhost:${PORT}`);
});
