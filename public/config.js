// =============================================================================
// config.js — Static lookup tables for file type icons and extension mapping
// =============================================================================

export const FILE_TYPES = {
    folder:   { icon: 'folder',   color: '#f59e0b' },
    image:    { icon: 'image',    color: '#22c55e' },
    video:    { icon: 'video',    color: '#ec4899' },
    audio:    { icon: 'audio',    color: '#8b5cf6' },
    document: { icon: 'document', color: '#3b82f6' },
    archive:  { icon: 'archive',  color: '#f97316' },
    code:     { icon: 'code',     color: '#06b6d4' },
    text:     { icon: 'text',     color: '#64748b' },
    other:    { icon: 'file',     color: '#64748b' },
};

export const EXTENSION_MAP = {
    // Images
    jpg: 'image', jpeg: 'image', png: 'image', gif: 'image',
    webp: 'image', svg: 'image', ico: 'image', bmp: 'image',
    // Videos
    mp4: 'video', mkv: 'video', avi: 'video', mov: 'video',
    wmv: 'video', webm: 'video', m4v: 'video',
    // Audio
    mp3: 'audio', wav: 'audio', flac: 'audio', aac: 'audio',
    ogg: 'audio', m4a: 'audio', wma: 'audio',
    // Documents
    pdf: 'document', doc: 'document', docx: 'document',
    xls: 'document', xlsx: 'document', ppt: 'document', pptx: 'document',
    // Archives
    zip: 'archive', rar: 'archive', '7z': 'archive',
    tar: 'archive', gz: 'archive', bz2: 'archive',
    // Code
    js: 'code', ts: 'code', jsx: 'code', tsx: 'code', html: 'code',
    css: 'code', scss: 'code', json: 'code', py: 'code', rb: 'code',
    php: 'code', java: 'code', c: 'code', cpp: 'code', go: 'code',
    rs: 'code', sh: 'code', bash: 'code', ps1: 'code', sql: 'code',
    xml: 'code', yaml: 'code', yml: 'code',
    // Text
    txt: 'text', md: 'text', rtf: 'text', log: 'text', csv: 'text',
};
