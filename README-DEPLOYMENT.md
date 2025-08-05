# 🚀 Quick Deployment Guide

Deploy your podcast application to the web in minutes!

## 📋 Prerequisites

- GitHub account
- Vercel account (free)
- Render account (free)

## 🎯 Quick Deploy Options

### Option 1: Deploy to Vercel (Recommended for beginners)

1. **Push your code to GitHub**
2. **Go to [Vercel](https://vercel.com)**
3. **Click "New Project"**
4. **Import your GitHub repository**
5. **Click "Deploy"**
6. **Your app will be live at: `https://your-project.vercel.app`**

### Option 2: Deploy to Render (Better for audio streaming)

1. **Push your code to GitHub**
2. **Go to [Render](https://render.com)**
3. **Click "New +" → "Web Service"**
4. **Connect your GitHub repository**
5. **Configure:**
   - Name: `podcast-recorder`
   - Environment: `Node`
   - Build Command: `npm install`
   - Start Command: `npm start`
6. **Click "Create Web Service"**
7. **Your app will be live at: `https://your-service.onrender.com`**

## 🧪 Test Your Deployment

1. **Host Panel**: Visit `https://your-domain/host.html`
2. **Guest Panel**: Visit `https://your-domain/guest.html`
3. **Test Features**:
   - Create a room
   - Join as a guest
   - Test audio streaming
   - Test recording
   - Test settings

## 🔧 Manual Setup

If you prefer manual setup, run:

```bash
# Make the deployment script executable
chmod +x deploy.sh

# Run the deployment script
./deploy.sh
```

## 📖 Detailed Instructions

See `DEPLOYMENT.md` for comprehensive deployment instructions.

## 🆘 Need Help?

- Check the deployment platform's logs
- Review browser console for errors
- Ensure all files are committed to GitHub
- Verify HTTPS is working (required for audio)

## 🎉 Success!

Your podcast application is now live on the web! Share the URL with your guests and start recording! 