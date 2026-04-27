const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = 3000;

// ================= CONFIGURATION =================
// The folder you want to share files from.
// Create a folder named 'shared' in this directory, or change this path.
const SHARED_DIR = path.join(__dirname, 'shared');

// ================= MIDDLEWARE =================
// Serve static files (the frontend UI) from the 'public' folder
app.use(express.static('public'));

// ================= API ROUTES =================

// API endpoint to get file list
app.get('/api/files', (req, res) => {
  // Get requested subdirectory, default to root of SHARED_DIR
  const reqPath = req.query.path || '';
  
  // Security: Resolve the absolute path and ensure it's inside SHARED_DIR
  const absolutePath = path.resolve(SHARED_DIR, reqPath);

  if (!absolutePath.startsWith(SHARED_DIR)) {
    return res.status(403).json({ error: 'Access Denied' });
  }

  // Read directory
  fs.readdir(absolutePath, { withFileTypes: true }, (err, files) => {
    if (err) {
      return res.status(500).json({ error: 'Unable to scan directory' });
    }

    const fileData = files.map(file => {
      const filePath = path.join(absolutePath, file.name);
      let stats = {};
      
      try {
        stats = fs.statSync(filePath);
      } catch (e) {
        // Handle permission errors or missing files gracefully
      }

      return {
        name: file.name,
        type: file.isDirectory() ? 'folder' : 'file',
        size: file.isFile() ? stats.size : null,
        date: stats.mtime || new Date(),
        // Relative path for the frontend to use in URLs
        path: path.posix.join('/files', reqPath, file.name) 
      };
    });

    res.json(fileData);
  });
});

// ================= FILE SERVING =================
// Serve the actual shared files for download
// This allows users to click and download
app.use('/files', express.static(SHARED_DIR));

// ================= START SERVER =================
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Sharing files from: ${SHARED_DIR}`);
  
  // Create the shared directory if it doesn't exist
  if (!fs.existsSync(SHARED_DIR)) {
    fs.mkdirSync(SHARED_DIR);
    console.log('Created "shared" directory.');
  }
});