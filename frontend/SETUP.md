# Todo App Frontend - Setup Guide

A modern, responsive frontend for the Todo application built with vanilla HTML, CSS, and JavaScript.

## Features

- ✨ Clean and modern UI design
- 📱 Fully responsive (mobile, tablet, and desktop)
- 🎨 Beautiful gradient theme with smooth animations
- ✅ Add, complete, and delete todos
- 📝 Optional descriptions for todos
- 🔍 Filter todos by status (All, Active, Completed)
- 📊 Real-time task counter
- 🔔 Toast notifications for user feedback
- ⚡ Auto-refresh every 30 seconds
- 🎯 Keyboard shortcuts (Enter to add todo)
- ♿ Accessible design with focus states

## File Structure

```
frontend/
├── index.html      # Main HTML structure
├── styles.css      # Responsive CSS styling
├── app.js          # JavaScript for API interactions
└── SETUP.md        # This file
```

## Quick Start

### Prerequisites

1. The backend API must be running on `http://localhost:5000`
2. A modern web browser (Chrome, Firefox, Safari, Edge)

### Running the Frontend

**Option 1: Using Python's built-in server (Recommended)**
```bash
cd frontend
python3 -m http.server 8000
```
Then open http://localhost:8000 in your browser

**Option 2: Using Node.js http-server**
```bash
npm install -g http-server
cd frontend
http-server -p 8000
```
Then open http://localhost:8000 in your browser

**Option 3: Using VS Code Live Server**
- Install the "Live Server" extension in VS Code
- Right-click on `index.html`
- Select "Open with Live Server"

**Option 4: Direct file access (Quick & Easy)**

From the `lab1` directory, navigate to frontend and open in your default browser:

```bash
# Navigate to frontend directory
cd frontend

# Open in default browser
# Windows:
start index.html

# macOS:
open index.html

# Linux:
xdg-open index.html
```

**Note**: Some features may not work due to CORS restrictions. Use a web server (Options 1-3) for full functionality.

## Usage Guide

### Adding a Todo
1. Type your task in the input field
2. (Optional) Add a description
3. Click "Add" or press Enter

### Completing a Todo
- Click the checkbox to mark as complete/incomplete

### Deleting a Todo
- Click the "🗑️ Delete" button
- Confirm the deletion

### Filtering Todos
- **All**: Shows all todos
- **Active**: Shows only incomplete todos
- **Completed**: Shows only completed todos

## API Configuration

The frontend connects to: `http://localhost:5000/api`

To change the API URL, edit `app.js`:
```javascript
const API_BASE_URL = 'http://your-api-url:port/api';
```

## Customization

### Colors
Edit CSS variables in `styles.css`:
```css
:root {
    --primary-color: #6366f1;
    --primary-hover: #4f46e5;
}
```

### Auto-Refresh Interval
Edit the interval in `app.js` (default: 30 seconds):
```javascript
setInterval(() => {
    fetchTodos();
}, 30000); // milliseconds
```

## Troubleshooting

### "Unable to connect to the server"
**Solution**: Start the backend API:
```bash
cd backend
python app.py
```

### CORS Errors
**Solution**: 
- Use a web server (not file://)
- Verify backend is running
- Check API_BASE_URL in app.js

### Todos Not Appearing
**Solution**:
1. Open browser DevTools (F12)
2. Check Console for errors
3. Check Network tab for API requests
4. Verify backend database has data

## Browser Support

- ✅ Chrome/Edge
- ✅ Firefox
- ✅ Safari
- ✅ Opera
- ❌ IE11 (not supported)

## Responsive Design

- **Desktop**: > 768px
- **Tablet**: 481px - 768px
- **Mobile**: ≤ 480px

Made with ❤️ by Bob