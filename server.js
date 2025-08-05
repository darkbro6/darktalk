const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const server = http.createServer(app);

// Enhanced Socket.IO configuration for Render compatibility
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"]
  },
  transports: ['polling', 'websocket'], // Enable both for Render
  pingTimeout: parseInt(process.env.SOCKET_IO_PING_TIMEOUT) || 30000,
  pingInterval: parseInt(process.env.SOCKET_IO_PING_INTERVAL) || 15000,
  maxHttpBufferSize: 1e6, // 1MB buffer for Render
  allowEIO3: true,
  allowEIO4: true,
  // Render-compatible settings
  upgradeTimeout: 10000, // Normal timeout for Render
  allowUpgrades: true, // Enable upgrades for Render
  perMessageDeflate: true, // Enable for better performance
  // Add comprehensive error handling
  handlePreflightRequest: (req, res) => {
    res.writeHead(200, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type,Authorization,X-Requested-With",
      "Access-Control-Max-Age": "86400"
    });
    res.end();
  }
});

// Enhanced middleware for Vercel
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  credentials: false,
  maxAge: 86400
}));
app.use(bodyParser.json({ limit: '512kb' }));
app.use(express.static('public'));

// Enhanced health check endpoint for Vercel
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: Date.now(),
    environment: process.env.NODE_ENV || 'development',
    socketConnections: io.engine.clientsCount
  });
});

// Enhanced Socket.IO client library serving
app.get('/socket.io/socket.io.js', (req, res) => {
  res.setHeader('Content-Type', 'application/javascript');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.sendFile(path.join(__dirname, 'node_modules/socket.io/client-dist/socket.io.js'));
});

// Enhanced HTML file serving with proper headers
app.get('/', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(__dirname, 'public/host.html'));
});

app.get('/host.html', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(__dirname, 'public/host.html'));
});

app.get('/guest.html', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(__dirname, 'public/guest.html'));
});

// Enhanced favicon handling
app.get('/favicon.ico', (req, res) => {
  res.status(204).end();
});

// Enhanced error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// Add Socket.IO error handling
io.engine.on('connection_error', (err) => {
  console.error('Socket.IO connection error:', err);
});

io.on('error', (err) => {
  console.error('Socket.IO error:', err);
});

// Store active rooms and participants with enhanced connection tracking
const rooms = new Map();
const recordings = new Map();
const connectionQuality = new Map(); // Track connection quality per socket
const fallbackSettings = new Map(); // Track fallback settings per room

// WebRTC Connection Quality Monitoring
function monitorConnectionQuality(socket) {
  const qualityData = {
    latency: [],
    packetLoss: 0,
    jitter: 0,
    lastUpdate: Date.now(),
    qualityLevel: 'high' // high, medium, low
  };
  
  connectionQuality.set(socket.id, qualityData);
  
  // Monitor connection quality every 5 seconds
  const qualityInterval = setInterval(() => {
    const data = connectionQuality.get(socket.id);
    if (!data) {
      clearInterval(qualityInterval);
      return;
    }
    
    // Calculate average latency
    if (data.latency.length > 0) {
      const avgLatency = data.latency.reduce((a, b) => a + b, 0) / data.latency.length;
      
      // Determine quality level based on metrics
      if (avgLatency < 100 && data.packetLoss < 0.01) {
        data.qualityLevel = 'high';
      } else if (avgLatency < 300 && data.packetLoss < 0.05) {
        data.qualityLevel = 'medium';
      } else {
        data.qualityLevel = 'low';
      }
      
      // Emit quality update to client
      socket.emit('connection-quality', {
        level: data.qualityLevel,
        latency: avgLatency,
        packetLoss: data.packetLoss,
        jitter: data.jitter
      });
      
      // Apply fallback settings if quality is low
      if (data.qualityLevel === 'low') {
        applyFallbackSettings(socket);
      }
    }
  }, 5000);
  
  return qualityInterval;
}

// Fallback Audio Quality Adjustment
function applyFallbackSettings(socket) {
  const room = Array.from(rooms.values()).find(r => 
    (r.host && r.host.id === socket.id) || 
    r.guests.some(g => g.id === socket.id)
  );
  
  if (!room) return;
  
  const fallbackConfig = {
    sampleRate: 22050, // Reduced from 48000
    bitrate: 64000,    // Reduced from 128000
    bufferSize: 4096,  // Reduced from 8192
    compression: true,
    noiseGate: true
  };
  
  fallbackSettings.set(room.id, fallbackConfig);
  
  // Notify all users in room about fallback mode
  io.to(room.id).emit('fallback-mode', {
    enabled: true,
    config: fallbackConfig,
    reason: 'Poor connection quality detected'
  });
}

// Enhanced Audio Processing with Quality Optimization
function processAudioData(audioData, qualityLevel = 'high') {
  let processedData = [...audioData];
  
  // Apply different processing based on quality level
  switch (qualityLevel) {
    case 'low':
      // Aggressive noise reduction and compression for poor connections
      processedData = processedData.map(sample => {
        // Noise gate
        const threshold = 0.05;
        if (Math.abs(sample) < threshold) return 0;
        
        // Compression
        const compressionRatio = 0.6;
        if (Math.abs(sample) > 0.5) {
          sample = Math.sign(sample) * (0.5 + (Math.abs(sample) - 0.5) * compressionRatio);
        }
        
        return sample;
      });
      break;
      
    case 'medium':
      // Moderate processing
      processedData = processedData.map(sample => {
        const threshold = 0.02;
        return Math.abs(sample) < threshold ? 0 : sample;
      });
      break;
      
    default: // high
      // Minimal processing for good connections
      processedData = processedData.map(sample => {
        const threshold = 0.01;
        return Math.abs(sample) < threshold ? 0 : sample;
      });
  }
  
  return processedData;
}

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'host.html'));
});

app.get('/guest/:roomId', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'guest.html'));
});

app.post('/api/create-room', (req, res) => {
  const roomId = uuidv4();
  const room = {
    id: roomId,
    host: null,
    guests: [],
    isRecording: false,
    createdAt: new Date(),
    settings: {
      audioQuality: 'high',
      fallbackEnabled: true,
      adaptiveBitrate: true
    }
  };
  
  rooms.set(roomId, room);
  res.json({ roomId, room });
});

app.get('/api/room/:roomId', (req, res) => {
  const room = rooms.get(req.params.roomId);
  if (room) {
    res.json(room);
  } else {
    res.status(404).json({ error: 'Room not found' });
  }
});

// Health check endpoint for Render
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Enhanced Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  // Start connection quality monitoring
  const qualityInterval = monitorConnectionQuality(socket);
  
  // Handle connection quality updates from client
  socket.on('connection-metrics', (data) => {
    const qualityData = connectionQuality.get(socket.id);
    if (qualityData) {
      qualityData.latency.push(data.latency || 0);
      qualityData.packetLoss = data.packetLoss || 0;
      qualityData.jitter = data.jitter || 0;
      qualityData.lastUpdate = Date.now();
    }
  });

  // Join room
  socket.on('join-room', (data) => {
    const { roomId, isHost, name } = data;
    const room = rooms.get(roomId);
    
    if (!room) {
      socket.emit('error', { message: 'Room not found' });
      return;
    }

    socket.join(roomId);
    
    if (isHost) {
      room.host = { id: socket.id, name: name || 'Host' };
    } else {
      room.guests.push({ id: socket.id, name: name || 'Guest' });
    }
    
    // Send current room settings to the user
    socket.emit('room-settings', room.settings);
    
    // Notify all users in the room
    io.to(roomId).emit('user-joined', {
      user: { id: socket.id, name: name || (isHost ? 'Host' : 'Guest') },
      isHost,
      room
    });
    
    console.log(`${name || (isHost ? 'Host' : 'Guest')} joined room ${roomId}`);
  });

  // Enhanced audio stream handling with quality optimization
  socket.on('audio-data', (data) => {
    const { roomId, audioData, userId, isHost, qualityLevel = 'high' } = data;
    const room = rooms.get(roomId);
    
    if (!room) return;
    
    // Get fallback settings if available
    const fallbackConfig = fallbackSettings.get(roomId);
    const effectiveQualityLevel = fallbackConfig ? 'low' : qualityLevel;
    
    // Process audio data based on connection quality
    const processedAudioData = processAudioData(audioData, effectiveQualityLevel);
    
    // Route audio based on sender and receiver
    if (isHost) {
      // Host audio goes to all guests
      socket.to(roomId).emit('audio-data', { 
        audioData: processedAudioData, 
        userId, 
        isHost: true,
        timestamp: Date.now(),
        qualityLevel: effectiveQualityLevel
      });
    } else {
      // Guest audio goes to host only
      if (room.host) {
        io.to(room.host.id).emit('audio-data', { 
          audioData: processedAudioData, 
          userId, 
          isHost: false,
          timestamp: Date.now(),
          qualityLevel: effectiveQualityLevel
        });
      }
    }
  });

  // Advanced settings update
  socket.on('update-settings', (data) => {
    const { roomId, settings } = data;
    const room = rooms.get(roomId);
    
    if (room && room.host && room.host.id === socket.id) {
      room.settings = { ...room.settings, ...settings };
      
      // Apply settings to all users in room
      io.to(roomId).emit('settings-updated', room.settings);
      
      // Update fallback settings if needed
      if (settings.audioQuality === 'low' || settings.fallbackEnabled) {
        applyFallbackSettings(socket);
      }
    }
  });

  // Recording control
  socket.on('start-recording', (data) => {
    const { roomId } = data;
    const room = rooms.get(roomId);
    
    if (room && room.host && room.host.id === socket.id) {
      room.isRecording = true;
      recordings.set(roomId, []);
      io.to(roomId).emit('recording-started');
      console.log(`Recording started in room ${roomId}`);
    }
  });

  socket.on('stop-recording', (data) => {
    const { roomId } = data;
    const room = rooms.get(roomId);
    
    if (room && room.host && room.host.id === socket.id) {
      room.isRecording = false;
      io.to(roomId).emit('recording-stopped');
      console.log(`Recording stopped in room ${roomId}`);
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    
    // Clean up quality monitoring
    connectionQuality.delete(socket.id);
    
    // Remove user from all rooms
    rooms.forEach((room, roomId) => {
      if (room.host && room.host.id === socket.id) {
        room.host = null;
        io.to(roomId).emit('host-left');
      }
      
      room.guests = room.guests.filter(guest => guest.id !== socket.id);
      io.to(roomId).emit('user-left', { userId: socket.id, room });
      
      // Clean up fallback settings if room is empty
      if (!room.host && room.guests.length === 0) {
        fallbackSettings.delete(roomId);
      }
    });
  });
});

// Health check endpoint for Vercel
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    rooms: rooms.size,
    environment: process.env.NODE_ENV || 'development'
  });
});

const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '0.0.0.0';

server.listen(PORT, HOST, () => {
  console.log(`Server running on ${HOST}:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  if (process.env.NODE_ENV !== 'production') {
    console.log(`Host panel: http://localhost:${PORT}`);
  }
}); 