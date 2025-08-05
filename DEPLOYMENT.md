# Podcast Application Deployment Guide

This guide will help you deploy your podcast application to Vercel and Render.com.

## Prerequisites

1. **GitHub Account**: Make sure your code is in a GitHub repository
2. **Vercel Account**: Sign up at https://vercel.com
3. **Render Account**: Sign up at https://render.com

## Option 1: Deploy to Vercel

### Step 1: Prepare Your Repository
1. Make sure all your files are committed to GitHub
2. Ensure your repository is public or you have a Vercel Pro account

### Step 2: Deploy to Vercel
1. Go to https://vercel.com and sign in
2. Click "New Project"
3. Import your GitHub repository
4. Vercel will automatically detect it's a Node.js project
5. The `vercel.json` configuration will handle the deployment
6. Click "Deploy"

### Step 3: Configure Environment Variables (Optional)
In your Vercel project dashboard:
1. Go to Settings → Environment Variables
2. Add any custom environment variables if needed

### Step 4: Access Your App
Your app will be available at: `https://your-project-name.vercel.app`

## Option 2: Deploy to Render.com

### Step 1: Prepare Your Repository
1. Make sure all your files are committed to GitHub
2. Ensure your repository is public or you have a Render Pro account

### Step 2: Deploy to Render
1. Go to https://render.com and sign in
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure the service:
   - **Name**: podcast-recorder
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free (or choose paid plan)
5. Click "Create Web Service"

### Step 3: Configure Environment Variables (Optional)
In your Render service dashboard:
1. Go to Environment → Environment Variables
2. Add any custom environment variables if needed

### Step 4: Access Your App
Your app will be available at: `https://your-service-name.onrender.com`

## Important Notes

### Socket.IO Configuration
The application uses Socket.IO for real-time audio streaming. Both Vercel and Render support WebSocket connections, but there are some considerations:

1. **Vercel**: 
   - Supports WebSocket connections
   - May have cold start delays
   - Good for development and small-scale usage

2. **Render**:
   - Excellent WebSocket support
   - More suitable for production audio streaming
   - Better for real-time applications

### Environment Variables
The application uses these environment variables:
- `PORT`: Server port (default: 3001)
- `HOST`: Server host (default: 0.0.0.0)
- `NODE_ENV`: Environment (development/production)

### File Structure
Ensure your repository has this structure:
```
/
├── server.js
├── package.json
├── vercel.json (for Vercel)
├── render.yaml (for Render)
├── public/
│   ├── host.html
│   └── guest.html
└── DEPLOYMENT.md
```

## Testing Your Deployment

1. **Host Panel**: Visit `https://your-domain/host.html`
2. **Guest Panel**: Visit `https://your-domain/guest.html`
3. **Test Features**:
   - Create a room
   - Join as a guest
   - Test audio streaming
   - Test recording functionality
   - Test settings and audio quality features

## Troubleshooting

### Common Issues

1. **Socket.IO Connection Errors**:
   - Check if WebSocket connections are allowed
   - Verify CORS settings in server.js
   - Check browser console for errors

2. **Audio Not Working**:
   - Ensure HTTPS is used (required for getUserMedia)
   - Check browser permissions for microphone
   - Verify WebRTC is supported

3. **Deployment Fails**:
   - Check build logs for errors
   - Verify all dependencies are in package.json
   - Ensure Node.js version compatibility

### Getting Help

1. Check the deployment platform's logs
2. Review browser console for client-side errors
3. Check server logs for backend errors
4. Test locally first before deploying

## Recommended Deployment Strategy

For a production podcast application, we recommend:

1. **Use Render.com** for the main deployment (better WebSocket support)
2. **Use Vercel** for development/testing
3. **Set up monitoring** for connection quality
4. **Configure proper SSL certificates** (handled automatically by both platforms)

## Next Steps

After deployment:
1. Test all audio features thoroughly
2. Monitor performance and connection quality
3. Consider upgrading to paid plans for better performance
4. Set up custom domains if needed
5. Configure monitoring and logging 