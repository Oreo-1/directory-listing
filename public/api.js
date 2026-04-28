// =============================================================================
// api.js — Server communication. Fetches directory listings and normalises
//           the response into the shape the rest of the app expects.
// =============================================================================

import state from './state.js';
import { showToast, renderBreadcrumbs, renderStats, renderList } from './ui.js';
import { getFilteredFiles } from './events.js';

/**
 * Fetch a directory listing from the server and refresh the UI.
 * @param {string} dir — Virtual path, e.g. '/' or '/images'
 * @param {Function} navigateTo — Passed through to renderBreadcrumbs to avoid
 *                                a circular dependency.
 */
export async function fetchFiles(dir = '/', navigateTo) {
    // The API expects a relative path without a leading slash
    const apiPath = dir.startsWith('/') ? dir.substring(1) : dir;

    try {
        const res = await fetch(`/api/files?path=${encodeURIComponent(apiPath)}`);
        if (!res.ok) throw new Error('Failed to load files');

        const data = await res.json();

        state.allFiles = data.map(f => {
            // Folders need a navPath (virtual path) rather than the /files/ URL
            const navPath = f.type === 'folder'
                ? (f.path.replace(/^\/files/, '') || '/')
                : f.path;
            return { ...f, navPath };
        });

        renderBreadcrumbs(navigateTo);
        renderStats(state.allFiles);
        renderList(getFilteredFiles());

    } catch (err) {
        console.error(err);
        showToast('Error loading files');
        document.getElementById('fileList').innerHTML = '';
        document.getElementById('emptyState').classList.remove('hidden');
    }
}
