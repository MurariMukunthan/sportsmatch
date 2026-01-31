# How to upload to GitHub

1. **Open Terminal** in this folder.
2. **Init Git**:
   ```bash
   git init
   git add .
   git commit -m "Initial upload"
   ```
3. **Create Repo** on [GitHub.com](https://github.com/new).
4. **Connect Remote**:
   ```bash
   git remote add origin YOUR_GITHUB_REPO_URL
   git branch -M main
   git push -u origin main
   ```

### After uploading:
- Go to [Vercel.com](https://vercel.com).
- Click "Add New" -> "Project".
- Connect your GitHub account and select this repository.
- Your app is now LIVE!
