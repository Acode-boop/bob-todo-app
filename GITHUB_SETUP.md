# GitHub Setup Guide for Bob Todo App

This guide will help you create a GitHub repository and push your code.

## Prerequisites

- A GitHub account (create one at https://github.com if you don't have one)
- Git installed on your system (already done ✅)

## Option 1: Using GitHub Web Interface (Easiest)

### Step 1: Create Repository on GitHub

1. Go to https://github.com/new
2. Fill in the repository details:
   - **Repository name**: `bob-todo-app`
   - **Description**: "A modern, full-stack todo application with Flask backend and vanilla JavaScript frontend"
   - **Visibility**: Choose Public or Private
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
3. Click "Create repository"

### Step 2: Push Your Local Code

After creating the repository, GitHub will show you commands. Use these:

```bash
# Add the remote repository
git remote add origin https://github.com/YOUR_USERNAME/bob-todo-app.git

# Push your code to GitHub
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

### Step 3: Verify

Visit `https://github.com/YOUR_USERNAME/bob-todo-app` to see your code on GitHub!

---

## Option 2: Using GitHub CLI (If Installed)

If you have GitHub CLI installed, you can create and push in one command:

```bash
# Login to GitHub (first time only)
gh auth login

# Create repository and push
gh repo create bob-todo-app --public --source=. --remote=origin --push
```

---

## Option 3: Using SSH (If You Have SSH Keys Set Up)

```bash
# Add the remote repository (SSH)
git remote add origin git@github.com:YOUR_USERNAME/bob-todo-app.git

# Push your code
git branch -M main
git push -u origin main
```

---

## Troubleshooting

### "remote origin already exists"

If you see this error, remove the existing remote first:

```bash
git remote remove origin
# Then try adding the remote again
```

### Authentication Issues

If you're asked for credentials:

1. **HTTPS**: Use a Personal Access Token (not your password)
   - Create one at: https://github.com/settings/tokens
   - Select scopes: `repo` (full control of private repositories)
   - Use the token as your password

2. **SSH**: Set up SSH keys
   - Follow: https://docs.github.com/en/authentication/connecting-to-github-with-ssh

### Push Rejected

If the push is rejected, you might need to pull first:

```bash
git pull origin main --rebase
git push -u origin main
```

---

## What's Included in This Repository

### Backend (Flask API)
- `backend/app.py` - RESTful API with CRUD operations
- `backend/models.py` - SQLAlchemy Todo model
- `backend/database.py` - Database configuration
- `backend/SETUP.md` - Backend setup instructions

### Frontend (Vanilla JavaScript)
- `frontend/index.html` - Modern, responsive HTML
- `frontend/styles.css` - Beautiful CSS with animations
- `frontend/app.js` - Comprehensive JavaScript with literate coding
- `frontend/SETUP.md` - Frontend setup guide

### Documentation
- `README.md` - Project overview and quick start
- `todo-app-plan.md` - Project planning document
- `.gitignore` - Comprehensive ignore rules for Python and Node.js

---

## After Pushing to GitHub

### Add Topics/Tags

On your GitHub repository page, click "Add topics" and add:
- `todo-app`
- `flask`
- `javascript`
- `python`
- `rest-api`
- `sqlite`
- `full-stack`

### Enable GitHub Pages (Optional)

To host the frontend on GitHub Pages:

1. Go to repository Settings → Pages
2. Source: Deploy from a branch
3. Branch: `main`, folder: `/frontend`
4. Save

Your frontend will be available at: `https://YOUR_USERNAME.github.io/bob-todo-app/`

Note: You'll need to update the API URL in `frontend/app.js` to point to your deployed backend.

---

## Next Steps

1. ✅ Push code to GitHub
2. 📝 Add a detailed description on GitHub
3. 🏷️ Add topics/tags
4. 📖 Review and update README.md if needed
5. 🚀 Consider deploying the backend (Heroku, Railway, Render, etc.)
6. 🌐 Consider deploying the frontend (GitHub Pages, Netlify, Vercel, etc.)

---

Made with ❤️ by Bob