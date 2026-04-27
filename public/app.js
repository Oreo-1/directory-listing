// File type configurations
const FILE_TYPES = {
    folder: { icon: 'folder', color: '#f59e0b' },
    image: { icon: 'image', color: '#22c55e' },
    video: { icon: 'video', color: '#ec4899' },
    audio: { icon: 'audio', color: '#8b5cf6' },
    document: { icon: 'document', color: '#3b82f6' },
    archive: { icon: 'archive', color: '#f97316' },
    code: { icon: 'code', color: '#06b6d4' },
    text: { icon: 'text', color: '#64748b' },
    other: { icon: 'file', color: '#64748b' }
};

// Extension to type mapping
const EXTENSION_MAP = {
    // Images
    jpg: 'image', jpeg: 'image', png: 'image', gif: 'image', webp: 'image', svg: 'image', ico: 'image', bmp: 'image',
    // Videos
    mp4: 'video', mkv: 'video', avi: 'video', mov: 'video', wmv: 'video', webm: 'video', m4v: 'video',
    // Audio
    mp3: 'audio', wav: 'audio', flac: 'audio', aac: 'audio', ogg: 'audio', m4a: 'audio', wma: 'audio',
    // Documents
    pdf: 'document', doc: 'document', docx: 'document', xls: 'document', xlsx: 'document', ppt: 'document', pptx: 'document',
    // Archives
    zip: 'archive', rar: 'archive', '7z': 'archive', tar: 'archive', gz: 'archive', bz2: 'archive',
    // Code
    js: 'code', ts: 'code', jsx: 'code', tsx: 'code', html: 'code', css: 'code', scss: 'code', json: 'code',
    py: 'code', rb: 'code', php: 'code', java: 'code', c: 'code', cpp: 'code', go: 'code', rs: 'code',
    sh: 'code', bash: 'code', ps1: 'code', sql: 'code', xml: 'code', yaml: 'code', yml: 'code',
    // Text
    txt: 'text', md: 'text', rtf: 'text', log: 'text', csv: 'text'
};

// State
let currentPath = '/';
let viewMode = 'list';
let sortBy = 'name';
let searchQuery = '';
let selectedFile = null;
let allFiles = []; // Will store data from server

// DOM Elements
const fileListEl = document.getElementById('fileList');
const statsBarEl = document.getElementById('statsBar');
const breadcrumbsEl = document.getElementById('breadcrumbs');
const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const listViewBtn = document.getElementById('listViewBtn');
const gridViewBtn = document.getElementById('gridViewBtn');
const contextMenu = document.getElementById('contextMenu');
const emptyState = document.getElementById('emptyState');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');

// Utility functions
function formatBytes(bytes) {
    if (bytes === null || bytes === undefined) return '—';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let i = 0;
    while (bytes >= 1024 && i < units.length - 1) {
        bytes /= 1024;
        i++;
    }
    return `${bytes.toFixed(i > 0 ? 1 : 0)} ${units[i]}`;
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined });
}

function getFileType(filename) {
    if (filename.endsWith('/')) return 'folder';
    const ext = filename.split('.').pop()?.toLowerCase() || '';
    return EXTENSION_MAP[ext] || 'other';
}

function getFileIcon(type) {
    const icons = {
        folder: `<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/></svg>`,
        image: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>`,
        video: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>`,
        audio: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/></svg>`,
        document: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>`,
        archive: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"/></svg>`,
        code: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/></svg>`,
        text: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>`,
        other: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>`
    };
    return icons[type] || icons.other;
}

function showToast(message) {
    toastMessage.textContent = message;
    toast.classList.remove('opacity-0', 'translate-y-4', 'pointer-events-none');
    toast.classList.add('opacity-100', 'translate-y-0');

    setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-4', 'pointer-events-none');
        toast.classList.remove('opacity-100', 'translate-y-0');
    }, 2500);
}

// =================
// DATA FETCHING
// =================

async function fetchFiles(dir = '/') {
    // Strip leading slash for the API if needed, or keep consistent with server logic
    // The server logic provided expects paths relative to shared_dir (e.g. "" or "subfolder")
    // But the frontend uses paths starting with "/".
    // Let's strip the leading "/" for the API request to match simple path.resolve logic
    const apiPath = dir.startsWith('/') ? dir.substring(1) : dir;

    try {
        const res = await fetch(`/api/files?path=${encodeURIComponent(apiPath)}`);
        if (!res.ok) throw new Error('Failed to load files');

        const data = await res.json();

        // Process data: The server sends 'path' as the download URL (e.g. /files/folder/file.txt)
        // We need a 'navPath' for navigation (e.g. /folder)
        allFiles = data.map(f => {
            // If it's a folder, the navigation path is the file path minus the "/files" prefix
            // and we ensure it starts with /
            let navPath = f.path;
            if (f.type === 'folder') {
                navPath = f.path.replace(/^\/files/, '') || '/';
            }
            return { ...f, navPath };
        });

        renderBreadcrumbs();
        renderStats(allFiles);
        renderList(getFilteredFiles());

    } catch (err) {
        console.error(err);
        showToast('Error loading files');
        fileListEl.innerHTML = '';
        emptyState.classList.remove('hidden');
    }
}

// Render functions
function renderBreadcrumbs() {
    const parts = currentPath.split('/').filter(Boolean);
    let html = `
        <button class="px-2 py-1 rounded hover:bg-[var(--bg-card)] transition-colors text-[var(--fg)]" onclick="navigateTo('/')">
          ~
        </button>
      `;

    parts.forEach((part, i) => {
        const path = '/' + parts.slice(0, i + 1).join('/');
        html += `
          <svg class="w-4 h-4 text-[var(--fg-muted)] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>
          <button class="px-2 py-1 rounded hover:bg-[var(--bg-card)] transition-colors font-mono text-sm truncate max-w-[150px]" onclick="navigateTo('${path}')">
            ${part}
          </button>
        `;
    });

    breadcrumbsEl.innerHTML = html;
}

function renderStats(files) {
    const folders = files.filter(f => f.type === 'folder').length;
    const items = files.filter(f => f.type === 'file').length;
    const totalSize = files.reduce((acc, f) => acc + (f.size || 0), 0);

    statsBarEl.innerHTML = `
        <span class="flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-[var(--accent)]"></span>
          ${folders} folders
        </span>
        <span class="text-[var(--border)]">|</span>
        <span>${items} files</span>
        <span class="text-[var(--border)]">|</span>
        <span>${formatBytes(totalSize)}</span>
      `;
}

function highlightMatch(text, query) {
    if (!query) return text;
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return text.replace(regex, '<span class="highlight">$1</span>');
}

function renderList(files) {
    if (files.length === 0) {
        fileListEl.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');

    if (viewMode === 'list') {
        renderListView(files);
    } else {
        renderGridView(files);
    }
}

function renderListView(files) {
    fileListEl.className = 'space-y-1';

    fileListEl.innerHTML = files.map((file, i) => {
        const fileType = file.type === 'folder' ? 'folder' : getFileType(file.name);
        const typeConfig = FILE_TYPES[fileType];

        return `
          <a 
            href="${file.path}"
            class="file-item flex items-center gap-4 px-4 py-3 rounded-lg cursor-pointer animate-fade-up group"
            style="animation-delay: ${i * 30}ms"
            data-name="${file.name}"
            data-type="${file.type}"
            oncontextmenu="showContextMenu(event, '${file.name}')"
            ${file.type === 'folder' ? `onclick="navigateTo('${file.navPath}'); return false;"` : ''}
          >
            <div class="flex-shrink-0" style="color: ${typeConfig.color}">
              ${getFileIcon(fileType)}
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-mono text-sm truncate group-hover:text-[var(--accent)] transition-colors">
                ${highlightMatch(file.name, searchQuery)}
              </p>
            </div>
            <div class="text-sm text-[var(--fg-muted)] w-20 text-right hidden sm:block">
              ${file.size ? formatBytes(file.size) : '—'}
            </div>
            <div class="text-sm text-[var(--fg-muted)] w-28 text-right hidden md:block">
              ${formatDate(file.date)}
            </div>
            <div class="opacity-0 group-hover:opacity-100 transition-opacity">
              <svg class="w-4 h-4 text-[var(--fg-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"/>
              </svg>
            </div>
          </a>
        `;
    }).join('');
}

function renderGridView(files) {
    fileListEl.className = 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3';

    fileListEl.innerHTML = files.map((file, i) => {
        const fileType = file.type === 'folder' ? 'folder' : getFileType(file.name);
        const typeConfig = FILE_TYPES[fileType];

        return `
          <a 
            href="${file.path}"
            class="file-item-grid p-4 rounded-xl border border-[var(--border)] cursor-pointer animate-fade-up group"
            style="animation-delay: ${i * 30}ms"
            data-name="${file.name}"
            data-type="${file.type}"
            oncontextmenu="showContextMenu(event, '${file.name}')"
            ${file.type === 'folder' ? `onclick="navigateTo('${file.navPath}'); return false;"` : ''}
          >
            <div class="mb-3" style="color: ${typeConfig.color}">
              ${fileType === 'folder' ? `<svg class="w-10 h-10" fill="currentColor" viewBox="0 0 24 24"><path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/></svg>` : `<div class="w-10 h-10 rounded-lg bg-[var(--bg-elevated)] flex items-center justify-center">${getFileIcon(fileType)}</div>`}
            </div>
            <p class="font-mono text-sm truncate group-hover:text-[var(--accent)] transition-colors mb-1">
              ${highlightMatch(file.name, searchQuery)}
            </p>
            <p class="text-xs text-[var(--fg-muted)]">
              ${file.size ? formatBytes(file.size) : formatDate(file.date)}
            </p>
          </a>
        `;
    }).join('');
}

// Filter and sort
function getFilteredFiles() {
    let files = [...allFiles];

    // Search filter
    if (searchQuery) {
        files = files.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    // Sort
    files.sort((a, b) => {
        // Folders always first
        if (a.type === 'folder' && b.type !== 'folder') return -1;
        if (a.type !== 'folder' && b.type === 'folder') return 1;

        let comparison = 0;
        switch (sortBy) {
            case 'name':
                comparison = a.name.localeCompare(b.name);
                break;
            case 'size':
                comparison = (a.size || 0) - (b.size || 0);
                break;
            case 'date':
                comparison = new Date(a.date) - new Date(b.date);
                break;
            case 'type':
                comparison = getFileType(a.name).localeCompare(getFileType(b.name));
                break;
        }
        return comparison;
    });

    return files;
}

// Event handlers
function navigateTo(path) {
    currentPath = path;
    fetchFiles(path);
}

function showContextMenu(event, fileName) {
    event.preventDefault();
    selectedFile = fileName;

    contextMenu.style.left = `${event.clientX}px`;
    contextMenu.style.top = `${event.clientY}px`;
    contextMenu.classList.remove('hidden');

    // Adjust if menu goes off-screen
    requestAnimationFrame(() => {
        const rect = contextMenu.getBoundingClientRect();
        if (rect.right > window.innerWidth) {
            contextMenu.style.left = `${window.innerWidth - rect.width - 10}px`;
        }
        if (rect.bottom > window.innerHeight) {
            contextMenu.style.top = `${window.innerHeight - rect.height - 10}px`;
        }
    });
}

function hideContextMenu() {
    contextMenu.classList.add('hidden');
    selectedFile = null;
}

function setViewMode(mode) {
    viewMode = mode;

    if (mode === 'list') {
        listViewBtn.classList.add('bg-[var(--accent)]', 'text-black');
        listViewBtn.classList.remove('text-[var(--fg-muted)]');
        listViewBtn.setAttribute('aria-pressed', 'true');
        gridViewBtn.classList.remove('bg-[var(--accent)]', 'text-black');
        gridViewBtn.classList.add('text-[var(--fg-muted)]');
        gridViewBtn.setAttribute('aria-pressed', 'false');
    } else {
        gridViewBtn.classList.add('bg-[var(--accent)]', 'text-black');
        gridViewBtn.classList.remove('text-[var(--fg-muted)]');
        gridViewBtn.setAttribute('aria-pressed', 'true');
        listViewBtn.classList.remove('bg-[var(--accent)]', 'text-black');
        listViewBtn.classList.add('text-[var(--fg-muted)]');
        listViewBtn.setAttribute('aria-pressed', 'false');
    }

    renderList(getFilteredFiles());
}

// Initialize
function init() {
    // Set initial view mode
    setViewMode('list');

    // Initial fetch from server
    fetchFiles('/');

    // Search input
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderList(getFilteredFiles());
    });

    // Sort select
    sortSelect.addEventListener('change', (e) => {
        sortBy = e.target.value;
        renderList(getFilteredFiles());
    });

    // View toggle buttons
    listViewBtn.addEventListener('click', () => setViewMode('list'));
    gridViewBtn.addEventListener('click', () => setViewMode('grid'));

    // Context menu actions
    contextMenu.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.dataset.action;
            if (selectedFile) {
                // Find the file object to get the correct download path
                const fileObj = allFiles.find(f => f.name === selectedFile);
                const fileUrl = fileObj ? fileObj.path : selectedFile;

                switch (action) {
                    case 'download':
                        if (fileObj && fileObj.type === 'folder') {
                            showToast('Cannot download folders');
                        } else {
                            window.open(fileUrl, '_blank');
                            showToast(`Downloading ${selectedFile}...`);
                        }
                        break;
                    case 'copy-link':
                        navigator.clipboard.writeText(`${window.location.origin}${fileUrl}`);
                        showToast('Link copied to clipboard');
                        break;
                    case 'delete':
                        // Note: Delete API not implemented in the simple server
                        showToast(`${selectedFile} deleted (simulated)`);
                        break;
                }
            }
            hideContextMenu();
        });
    });

    // Close context menu on click outside
    document.addEventListener('click', (e) => {
        if (!contextMenu.contains(e.target)) {
            hideContextMenu();
        }
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            hideContextMenu();
        }
    });
}

// Start
init();