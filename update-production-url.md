# Update Production URL

After deploying to Render.com, you need to update your HTML files to use the production URL.

## Steps:

1. **Get your Render URL** (e.g., `https://your-app-name.onrender.com`)

2. **Update host.html and guest.html**:
   - Replace `localhost:3001` with your Render URL
   - Update Socket.IO connection URL

3. **Example changes in host.html and guest.html**:

```javascript
// Change this:
const socket = io('http://localhost:3001', {

// To this:
const socket = io('https://your-app-name.onrender.com', {
```

4. **Test the updated files**:
   - Open host.html in browser
   - Check console for connection success
   - Test guest.html joining a room

## Quick Update Script:
```bash
# Replace with your actual Render URL
sed -i 's/localhost:3001/your-app-name.onrender.com/g' public/host.html
sed -i 's/localhost:3001/your-app-name.onrender.com/g' public/guest.html
```

## Important Notes:
- Render.com provides HTTPS by default
- Your app will be available at: `https://your-app-name.onrender.com`
- Host panel: `https://your-app-name.onrender.com/host.html`
- Guest panel: `https://your-app-name.onrender.com/guest.html` 