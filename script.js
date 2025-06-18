import 'html2canvas';

const aiButton = document.getElementById('ai-button');
const resultContainer = document.getElementById('ai-result-container');
const screenshotSnippet = document.getElementById('screenshot-snippet');
const imageDescription = document.getElementById('image-description');
const sandbox = document.getElementById('sandbox');

// History Modal Elements
const historyModal = document.getElementById('history-modal');
const historyOverlay = document.getElementById('history-overlay');
const historyCloseButton = document.getElementById('history-close-button');
const historySearch = document.getElementById('history-search');
const historyList = document.getElementById('history-list');
const noHistoryMessage = document.getElementById('no-history-message');

let currentScreenshotUrl = null;
let currentDescription = null;
let currentSandboxHTML = null; // To store the sandbox state
let currentId = null; // To track if the current response is from history
let isResultOpen = false;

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
    currentScreenshotUrl = null;
    currentDescription = null;
    currentSandboxHTML = null;
    currentId = null; // Reset for new generation

    try {
        currentSandboxHTML = sandbox.innerHTML; // Capture the sandbox HTML
        const canvas = await window.html2canvas(sandbox);
        currentScreenshotUrl = canvas.toDataURL('image/png');
        
        screenshotSnippet.src = currentScreenshotUrl;
        resultContainer.classList.remove('hidden');
        isResultOpen = true;

        // Simulate AI analyzing the image and generating a description
        setTimeout(() => {
            currentDescription = "The user interface consists of a central content area titled 'AI's Creative Space'. It contains three colored content boxes arranged horizontally. The first is light red, the second is light green, and the third is light blue, each containing a title and a paragraph of text.";
            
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

// --- Result Container Management ---

function hideResultContainer() {
    if (!isResultOpen) return;

    // Only save if it's a new response (currentId is null)
    if (currentScreenshotUrl && currentDescription && currentSandboxHTML && !currentId) {
        saveResponseToHistory({
            id: Date.now(),
            screenshot: currentScreenshotUrl,
            description: currentDescription,
            html: currentSandboxHTML
        });
    }

    resultContainer.classList.add('hidden');
    isResultOpen = false;
    currentScreenshotUrl = null;
    currentDescription = null;
    // Do not clear currentSandboxHTML here, as it may be needed if a history item was viewed.
    // currentSandboxHTML = null; 
    currentId = null; // Always reset when closing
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

            li.appendChild(img);
            li.appendChild(p);

            li.addEventListener('click', () => {
                // Remove selected class from others
                document.querySelectorAll('.history-item.selected').forEach(el => el.classList.remove('selected'));
                li.classList.add('selected');

                // Restore the sandbox to its previous state
                sandbox.innerHTML = item.html;

                // Display the selected response in the main result container
                screenshotSnippet.src = item.screenshot;
                imageDescription.classList.remove('loading');
                imageDescription.textContent = item.description;

                resultContainer.classList.remove('hidden');

                // Set current state from the selected history item
                isResultOpen = true;
                currentId = item.id;
                currentScreenshotUrl = item.screenshot;
                currentDescription = item.description;
                currentSandboxHTML = item.html;

                closeHistoryModal();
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