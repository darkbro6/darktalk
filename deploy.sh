#!/bin/bash

echo "🎙️ Podcast Application Deployment Script"
echo "========================================"

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed. Please install Git first."
    exit 1
fi

# Check if we're in a git repository
if ! git rev-parse --git-dir > /dev/null 2>&1; then
    echo "❌ Not in a git repository. Please initialize git first:"
    echo "   git init"
    echo "   git add ."
    echo "   git commit -m 'Initial commit'"
    exit 1
fi

# Check if we have a remote repository
if ! git remote get-url origin &> /dev/null; then
    echo "❌ No remote repository found. Please add your GitHub repository:"
    echo "   git remote add origin https://github.com/darkbro6/podtalk.git"
    exit 1
fi

# Check if all files are committed
if ! git diff-index --quiet HEAD --; then
    echo "⚠️  You have uncommitted changes. Please commit them first:"
    echo "   git add ."
    echo "   git commit -m 'Prepare for deployment'"
    exit 1
fi

echo "✅ Git repository is ready"

# Check if required files exist
required_files=("server.js" "package.json" "vercel.json" "render.yaml" "public/host.html" "public/guest.html")

for file in "${required_files[@]}"; do
    if [ ! -f "$file" ]; then
        echo "❌ Missing required file: $file"
        exit 1
    fi
done

echo "✅ All required files are present"

# Push to GitHub
echo "📤 Pushing to GitHub..."
git push origin main

if [ $? -eq 0 ]; then
    echo "✅ Code pushed to GitHub successfully"
else
    echo "❌ Failed to push to GitHub"
    exit 1
fi

echo ""
echo "🚀 Deployment Instructions:"
echo "=========================="
echo ""
echo "1. Deploy to Vercel:"
echo "   - Go to https://vercel.com"
echo "   - Click 'New Project'"
echo "   - Import your GitHub repository"
echo "   - Click 'Deploy'"
echo ""
echo "2. Deploy to Render:"
echo "   - Go to https://render.com"
echo "   - Click 'New +' → 'Web Service'"
echo "   - Connect your GitHub repository"
echo "   - Configure with:"
echo "     - Name: podcast-recorder"
echo "     - Environment: Node"
echo "     - Build Command: npm install"
echo "     - Start Command: npm start"
echo "   - Click 'Create Web Service'"
echo ""
echo "3. Test your deployment:"
echo "   - Host panel: https://your-domain/host.html"
echo "   - Guest panel: https://your-domain/guest.html"
echo ""
echo "📖 For detailed instructions, see DEPLOYMENT.md"
echo ""
echo "�� Happy podcasting!" 