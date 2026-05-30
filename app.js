// AeroPDF App State
let selectedFiles = [];

// DOM Elements
const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const fileListSection = document.getElementById('file-list-section');
const fileList = document.getElementById('file-list');
const fileCountSpan = document.getElementById('file-count');
const clearAllBtn = document.getElementById('clear-all-btn');
const outputNameInput = document.getElementById('output-name');
const mergeBtn = document.getElementById('merge-btn');
const statusOverlay = document.getElementById('status-overlay');
const statusLoading = document.getElementById('status-loading');
const statusSuccess = document.getElementById('status-success');
const resetBtn = document.getElementById('reset-btn');

// Initialize Icons
lucide.createIcons();

// Register Dropzone Event Listeners
dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
});

dropzone.addEventListener('dragleave', () => {
    dropzone.classList.remove('dragover');
});

dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    const files = Array.from(e.dataTransfer.files).filter(file => file.type === 'application/pdf');
    handleFiles(files);
});

fileInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    handleFiles(files);
    fileInput.value = ''; // Reset input so same file can be loaded again if deleted
});

// Click Dropzone to trigger file input
dropzone.addEventListener('click', (e) => {
    if (e.target !== fileInput) {
        fileInput.click();
    }
});

// Core File Handlers
async function handleFiles(files) {
    if (files.length === 0) return;

    for (const file of files) {
        // Show local loading/parsing indicator by reading page counts
        const fileObj = {
            id: crypto.randomUUID(),
            file: file,
            name: file.name,
            size: formatBytes(file.size),
            pages: '...'
        };
        
        selectedFiles.push(fileObj);
        updateUI();

        // Dynamically fetch actual page count in background
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdfDoc = await PDFLib.PDFDocument.load(arrayBuffer, { updateMetadata: false });
            fileObj.pages = `${pdfDoc.getPageCount()} pages`;
        } catch (err) {
            console.error("Failed to parse PDF pages: ", err);
            fileObj.pages = 'Error reading';
        }
        updateUI();
    }
}

// UI State Updates
function updateUI() {
    if (selectedFiles.length > 0) {
        fileListSection.classList.remove('hidden');
        fileCountSpan.innerText = selectedFiles.length;
        renderFileList();
    } else {
        fileListSection.classList.add('hidden');
    }
}

function renderFileList() {
    fileList.innerHTML = '';
    
    selectedFiles.forEach((fileObj, index) => {
        const item = document.createElement('div');
        item.className = 'file-item';
        item.innerHTML = `
            <i data-lucide="file-text" class="file-info-icon"></i>
            <div class="file-meta">
                <span class="file-name" title="${escapeHtml(fileObj.name)}">${escapeHtml(fileObj.name)}</span>
                <div class="file-stats">
                    <span>${fileObj.size}</span>
                    <span>•</span>
                    <span>${fileObj.pages}</span>
                </div>
            </div>
            <div class="order-actions">
                <button class="icon-btn up-btn" title="Move Up" ${index === 0 ? 'disabled style="opacity:0.3; cursor:default;"' : ''}>
                    <i data-lucide="arrow-up"></i>
                </button>
                <button class="icon-btn down-btn" title="Move Down" ${index === selectedFiles.length - 1 ? 'disabled style="opacity:0.3; cursor:default;"' : ''}>
                    <i data-lucide="arrow-down"></i>
                </button>
                <button class="icon-btn remove-btn" title="Remove File">
                    <i data-lucide="x"></i>
                </button>
            </div>
        `;

        // Register item buttons
        item.querySelector('.up-btn').addEventListener('click', () => moveItem(index, -1));
        item.querySelector('.down-btn').addEventListener('click', () => moveItem(index, 1));
        item.querySelector('.remove-btn').addEventListener('click', () => removeItem(fileObj.id));

        fileList.appendChild(item);
    });

    lucide.createIcons();
}

// List Actions
function moveItem(index, direction) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= selectedFiles.length) return;
    
    // Swap elements
    const temp = selectedFiles[index];
    selectedFiles[index] = selectedFiles[targetIndex];
    selectedFiles[targetIndex] = temp;
    
    updateUI();
}

function removeItem(id) {
    selectedFiles = selectedFiles.filter(item => item.id !== id);
    updateUI();
}

// Clear all
clearAllBtn.addEventListener('click', () => {
    selectedFiles = [];
    updateUI();
});

// Reset
resetBtn.addEventListener('click', () => {
    selectedFiles = [];
    updateUI();
    statusOverlay.classList.add('hidden');
});

// PDF Merging Functionality
mergeBtn.addEventListener('click', async () => {
    if (selectedFiles.length === 0) return;

    // Show Progress Screen
    statusOverlay.classList.remove('hidden');
    statusLoading.classList.remove('hidden');
    statusSuccess.classList.add('hidden');

    try {
        const mergedPdf = await PDFLib.PDFDocument.create();

        for (const fileObj of selectedFiles) {
            const arrayBuffer = await fileObj.file.arrayBuffer();
            const srcPdf = await PDFLib.PDFDocument.load(arrayBuffer);
            const copiedPages = await mergedPdf.copyPages(srcPdf, srcPdf.getPageIndices());
            copiedPages.forEach((page) => mergedPdf.addPage(page));
        }

        // Serialize PDF to bytes
        const mergedPdfBytes = await mergedPdf.save();

        // Trigger safe file download
        const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        
        let outputName = outputNameInput.value.trim();
        if (!outputName) outputName = 'merged_document';
        a.download = `${outputName}.pdf`;
        
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        // Update to Success View
        statusLoading.classList.add('hidden');
        statusSuccess.classList.remove('hidden');

    } catch (error) {
        console.error('Error merging PDF files:', error);
        alert('An error occurred while merging your PDF files. Please ensure none of the selected files are encrypted or corrupted.');
        statusOverlay.classList.add('hidden');
    }
});

// Helper Functions
function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

function escapeHtml(string) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return String(string).replace(/[&<>"']/g, function(m) { return map[m]; });
}
