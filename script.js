import 'html2canvas';

const aiButton = document.getElementById('ai-button');
const resultContainer = document.getElementById('ai-result-container');
const screenshotSnippet = document.getElementById('screenshot-snippet');
const imageDescription = document.getElementById('image-description');
const sandbox = document.getElementById('sandbox');
const fileSystemView = document.getElementById('file-system-view');

// History Modal Elements
const historyModal = document.getElementById('history-modal');
const historyOverlay = document.getElementById('history-overlay');
const historyCloseButton = document.getElementById('history-close-button');
const historySearch = document.getElementById('history-search');
const historyList = document.getElementById('history-list');
const noHistoryMessage = document.getElementById('no-history-message');
const analyzeFilesButton = document.getElementById('analyze-files-button');

let currentScreenshotUrl = null;
let currentDescription = null;
let isResultOpen = false;
let isHistoricalResponse = false; // Track if current response is from history

const STORAGE_KEY = 'ai-agent-history';

// --- Core AI Interaction Logic ---

aiButton.addEventListener('click', async () => {
    // If result is open and not loading, close it
    if (isResultOpen && !aiButton.classList.contains('loading')) {
        hideResultContainer();
        return;
    }

    if (aiButton.classList.contains('loading')) return;

    aiButton.classList.add('loading');
    
    // Clear previous results and show loading state
    imageDescription.innerHTML = '<span></span><span></span><span></span>';
    imageDescription.classList.add('loading');
    resultContainer.classList.add('hidden'); // Hide for a moment to re-evaluate position
    isResultOpen = false;
    isHistoricalResponse = false; // This will be a new response
    currentScreenshotUrl = null;
    currentDescription = null;

    try {
        // Randomly choose between sandbox and file system analysis
        const analyzeFileSystem = Math.random() < 0.3; // 30% chance to analyze file system
        let canvas;
        
        if (analyzeFileSystem) {
            // Temporarily position file system view for screenshot
            fileSystemView.style.position = 'fixed';
            fileSystemView.style.top = '50px';
            fileSystemView.style.left = '50px';
            fileSystemView.style.zIndex = '9999';
            
            canvas = await window.html2canvas(fileSystemView);
            
            // Hide it again
            fileSystemView.style.position = 'absolute';
            fileSystemView.style.top = '-9999px';
            fileSystemView.style.left = '-9999px';
            fileSystemView.style.zIndex = 'auto';
        } else {
            canvas = await window.html2canvas(sandbox);
        }
        
        currentScreenshotUrl = canvas.toDataURL('image/png');
        
        screenshotSnippet.src = currentScreenshotUrl;
        resultContainer.classList.remove('hidden');
        isResultOpen = true;

        // Simulate AI analyzing the image and generating a description
        setTimeout(() => {
            if (analyzeFileSystem) {
                currentDescription = "This is the internal project file structure for the AI Agent Sandbox. The project is organized with core files including index.html (main structure), style.css (styling), script.js (AI logic), and ai-icon.png (button asset). There are placeholder directories for assets (screenshots and responses) and ai-generated content where the AI will create future components. The structure is designed for autonomous AI interaction and file management.";
            } else {
                currentDescription = "The user interface consists of a central content area titled 'AI's Creative Space'. It contains three colored content boxes arranged horizontally. The first is light red, the second is light green, and the third is light blue, each containing a title and a paragraph of text.";
            }
            
            imageDescription.classList.remove('loading');
            imageDescription.textContent = currentDescription;
            
            aiButton.classList.remove('loading');

        }, 2000); // Simulate a 2-second AI processing time

    } catch (error) {
        console.error('Error taking screenshot:', error);
        imageDescription.classList.remove('loading');
        imageDescription.textContent = 'Sorry, something went wrong.';
        aiButton.classList.remove('loading');
        resultContainer.classList.remove('hidden');
        isResultOpen = true; // Still show the error
    }
});

// --- New File System Analysis Function ---

async function analyzeFileSystem() {
    if (aiButton.classList.contains('loading')) return;

    // Close the history modal first
    closeHistoryModal();
    
    // Add small delay to ensure modal closes properly
    setTimeout(async () => {
        aiButton.classList.add('loading');
        
        // Clear previous results and show loading state
        imageDescription.innerHTML = '<span></span><span></span><span></span>';
        imageDescription.classList.add('loading');
        resultContainer.classList.add('hidden');
        isResultOpen = false;
        isHistoricalResponse = false;
        currentScreenshotUrl = null;
        currentDescription = null;

        try {
            // Temporarily position file system view for screenshot
            fileSystemView.style.position = 'fixed';
            fileSystemView.style.top = '50px';
            fileSystemView.style.left = '50px';
            fileSystemView.style.zIndex = '9999';
            
            const canvas = await window.html2canvas(fileSystemView);
            
            // Hide it again
            fileSystemView.style.position = 'absolute';
            fileSystemView.style.top = '-9999px';
            fileSystemView.style.left = '-9999px';
            fileSystemView.style.zIndex = 'auto';
            
            currentScreenshotUrl = canvas.toDataURL('image/png');
            
            screenshotSnippet.src = currentScreenshotUrl;
            resultContainer.classList.remove('hidden');
            isResultOpen = true;

            // Simulate AI analyzing the project structure
            setTimeout(() => {
                currentDescription = "This is the internal project file structure for the AI Agent Sandbox. The project is organized with core files including index.html (main structure), style.css (styling), script.js (AI logic), and ai-icon.png (button asset). There are placeholder directories for assets (screenshots and responses) and ai-generated content where the AI will create future components. The structure is designed for autonomous AI interaction and file management.";
                
                imageDescription.classList.remove('loading');
                imageDescription.textContent = currentDescription;
                
                aiButton.classList.remove('loading');

            }, 2000); // Simulate a 2-second AI processing time

        } catch (error) {
            console.error('Error taking screenshot of file system:', error);
            imageDescription.classList.remove('loading');
            imageDescription.textContent = 'Sorry, something went wrong analyzing the file system.';
            aiButton.classList.remove('loading');
            resultContainer.classList.remove('hidden');
            isResultOpen = true;
        }
    }, 100);
}

// --- Result Container Management ---

function hideResultContainer() {
    if (!isResultOpen) return;

    // Only save to history if this is a new response (not from history)
    if (currentScreenshotUrl && currentDescription && !isHistoricalResponse) {
        saveResponseToHistory({
            id: Date.now(),
            screenshot: currentScreenshotUrl,
            description: currentDescription
        });
    }

    resultContainer.classList.add('hidden');
    isResultOpen = false;
    isHistoricalResponse = false;
    currentScreenshotUrl = null;
    currentDescription = null;
}

// Close result container when clicking outside of it
document.addEventListener('click', (event) => {
    if (!isResultOpen || aiButton.classList.contains('loading')) return;

    const isClickInsideButton = aiButton.contains(event.target);
    const isClickInsideResult = resultContainer.contains(event.target);

    if (!isClickInsideButton && !isClickInsideResult) {
        hideResultContainer();
    }
});

// --- Local Storage & History Management ---

function getHistory() {
    try {
        const history = localStorage.getItem(STORAGE_KEY);
        return history ? JSON.parse(history) : [];
    } catch (e) {
        console.error("Could not parse history from localStorage", e);
        return [];
    }
}

function saveResponseToHistory(response) {
    const history = getHistory();
    history.unshift(response); // Add to the beginning
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

function deleteResponseFromHistory(responseId) {
    const history = getHistory();
    const filteredHistory = history.filter(item => item.id !== responseId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredHistory));
    renderHistoryList(); // Re-render the list
}

// --- History Modal ---

function openHistoryModal(event) {
    event.preventDefault(); // Prevent default right-click menu
    if (aiButton.classList.contains('loading')) return;
    
    renderHistoryList();
    historyModal.classList.remove('hidden');
    document.body.classList.add('modal-open');
}

function closeHistoryModal() {
    historyModal.classList.add('hidden');
    document.body.classList.remove('modal-open');
    historySearch.value = ''; // Clear search on close
}

function renderHistoryList() {
    const history = getHistory();
    historyList.innerHTML = ''; // Clear previous list

    if (history.length === 0) {
        noHistoryMessage.style.display = 'block';
        historyList.style.display = 'none';
    } else {
        noHistoryMessage.style.display = 'none';
        historyList.style.display = 'block';

        history.forEach(item => {
            const li = document.createElement('li');
            li.className = 'history-item';
            li.dataset.id = item.id;

            const img = document.createElement('img');
            img.src = item.screenshot;
            
            const p = document.createElement('p');
            p.textContent = item.description;

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.innerHTML = '×';
            deleteBtn.title = 'Delete this response';
            
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent triggering the li click event
                if (confirm('Are you sure you want to delete this response?')) {
                    deleteResponseFromHistory(item.id);
                }
            });

            li.appendChild(img);
            li.appendChild(p);
            li.appendChild(deleteBtn);

            li.addEventListener('click', () => {
                // Remove selected class from others
                document.querySelectorAll('.history-item.selected').forEach(el => el.classList.remove('selected'));
                li.classList.add('selected');

                // Display the selected response in the main result container
                closeHistoryModal(); // Close modal first to avoid click event conflicts
                
                // Add small delay to ensure modal closes properly before showing result
                setTimeout(() => {
                    screenshotSnippet.src = item.screenshot;
                    imageDescription.innerHTML = ''; // Clear any previous content (like loading dots)
                    imageDescription.classList.remove('loading');
                    imageDescription.textContent = item.description;

                    resultContainer.classList.remove('hidden');
                    
                    isResultOpen = true;
                    isHistoricalResponse = true; // Mark as historical response
                    currentScreenshotUrl = item.screenshot;
                    currentDescription = item.description;
                }, 100); // Small delay to ensure proper rendering
            });

            historyList.appendChild(li);
        });
    }
}

function filterHistory() {
    const searchTerm = historySearch.value.toLowerCase();
    const items = historyList.getElementsByTagName('li');
    let hasVisibleItems = false;
    
    for (const item of items) {
        const description = item.querySelector('p').textContent.toLowerCase();
        if (description.includes(searchTerm)) {
            item.style.display = 'flex';
            hasVisibleItems = true;
        } else {
            item.style.display = 'none';
        }
    }
    noHistoryMessage.style.display = hasVisibleItems || getHistory().length === 0 ? 'none' : 'block';
    if (!hasVisibleItems && getHistory().length > 0) {
        noHistoryMessage.textContent = "No results found.";
    } else {
         noHistoryMessage.textContent = "No history yet. Generate a response to start!";
    }
}

// History Modal Event Listeners
aiButton.addEventListener('contextmenu', openHistoryModal);
historyCloseButton.addEventListener('click', closeHistoryModal);
historyOverlay.addEventListener('click', closeHistoryModal);
historySearch.addEventListener('input', filterHistory);
analyzeFilesButton.addEventListener('click', analyzeFileSystem);