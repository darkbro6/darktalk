# 🎙️ Podcast Recording App

A real-time podcast recording application with host panel and guest management. Hosts can create recording sessions, invite guests via links, and record audio from all participants.

## ✨ Features

- **Host Panel**: Create and manage recording sessions
- **Guest Interface**: Simple join interface for guests
- **Real-time Audio**: Live audio streaming between participants
- **Recording Controls**: Host-only recording start/stop functionality
- **Guest Management**: See connected guests in real-time
- **Modern UI**: Beautiful, responsive design
- **Microphone Controls**: Mute/unmute and volume control for guests

## 🚀 Quick Start

### Prerequisites

- Node.js (version 14 or higher)
- npm or yarn

### Installation

1. **Clone or download the project**
   ```bash
   # If you have the files, navigate to the project directory
   cd podcast-recorder
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Access the application**
   - Host Panel: http://localhost:3000
   - The server will be running on port 3000

## 📖 How to Use

### For Hosts

1. **Open the Host Panel**
   - Go to http://localhost:3000
   - You'll see the main host interface

2. **Create a Recording Session**
   - Click "Create New Room"
   - A unique room ID will be generated
   - A shareable link will appear

3. **Share with Guests**
   - Copy the generated link
   - Send it to your podcast guests
   - The link format: `http://localhost:3000/guest/[ROOM_ID]`

4. **Manage the Session**
   - See connected guests in real-time
   - Start/stop recording (only host can control)
   - Monitor recording duration

### For Guests

1. **Join the Session**
   - Click the link sent by the host
   - Enter your name
   - Allow microphone access when prompted

2. **Participate**
   - Your microphone will be active by default
   - Use the mute button to control your audio
   - Adjust volume as needed
   - You'll see when recording starts/stops

## 🛠️ Technical Details

### Architecture

- **Backend**: Node.js with Express
- **Real-time Communication**: Socket.IO
- **Frontend**: Vanilla JavaScript with modern CSS
- **Audio Processing**: Web Audio API

### File Structure

```
podcast-recorder/
├── server.js          # Main server file
├── package.json       # Dependencies and scripts
├── README.md         # This file
└── public/
    ├── host.html     # Host panel interface
    └── guest.html    # Guest interface
```

### API Endpoints

- `GET /` - Host panel
- `GET /guest/:roomId` - Guest interface
- `POST /api/create-room` - Create new recording room
- `GET /api/room/:roomId` - Get room information

### Socket.IO Events

- `join-room` - Join a recording session
- `audio-data` - Stream audio data
- `start-recording` - Start recording (host only)
- `stop-recording` - Stop recording (host only)
- `user-joined` - Notify when user joins
- `user-left` - Notify when user leaves

## 🔧 Configuration

### Environment Variables

You can customize the server by setting environment variables:

```bash
PORT=3000  # Server port (default: 3000)
```

### Development Mode

For development with auto-restart:

```bash
npm run dev
```

## 🌐 Deployment

### Local Network Access

To allow other devices on your network to access the app:

1. Find your local IP address
2. Start the server with:
   ```bash
   HOST=0.0.0.0 npm start
   ```
3. Share the IP-based URL with guests

### Production Deployment

For production deployment, consider:

1. **HTTPS**: Use a reverse proxy (nginx) with SSL certificates
2. **Environment**: Set `NODE_ENV=production`
3. **Process Manager**: Use PM2 or similar
4. **Domain**: Set up a proper domain name

## 🔒 Security Considerations

- The app currently runs on HTTP (not HTTPS)
- For production use, implement HTTPS
- Consider adding authentication for hosts
- Implement rate limiting for API endpoints

## 🐛 Troubleshooting

### Common Issues

1. **Microphone Access Denied**
   - Ensure browser has permission to access microphone
   - Check browser settings for microphone permissions

2. **Connection Issues**
   - Verify the server is running
   - Check firewall settings
   - Ensure correct port is accessible

3. **Audio Quality Issues**
   - Check microphone settings
   - Ensure good internet connection
   - Try different browsers

### Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Feel free to contribute to this project by:

1. Reporting bugs
2. Suggesting new features
3. Submitting pull requests

## 📞 Support

If you encounter any issues or have questions:

1. Check the troubleshooting section
2. Review the browser console for errors
3. Ensure all dependencies are installed correctly

---

**Happy Podcasting! 🎙️** 