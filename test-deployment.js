const io = require('socket.io-client');

// Test Socket.IO connection
async function testConnection() {
    console.log('Testing Socket.IO connection...');
    
    const socket = io('https://your-app-name.onrender.com', {
        transports: ['polling', 'websocket'],
        timeout: 20000,
        forceNew: true
    });

    socket.on('connect', () => {
        console.log('✅ Connected successfully!');
        console.log('Socket ID:', socket.id);
        socket.disconnect();
    });

    socket.on('connect_error', (error) => {
        console.log('❌ Connection failed:', error.message);
    });

    socket.on('disconnect', () => {
        console.log('Disconnected');
        process.exit(0);
    });

    // Timeout after 10 seconds
    setTimeout(() => {
        console.log('❌ Connection timeout');
        process.exit(1);
    }, 10000);
}

testConnection(); 