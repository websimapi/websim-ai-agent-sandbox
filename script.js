import 'html2canvas';

const aiButton = document.getElementById('ai-button');
const resultContainer = document.getElementById('ai-result-container');
const screenshotSnippet = document.getElementById('screenshot-snippet');
const imageDescription = document.getElementById('image-description');
const sandbox = document.getElementById('sandbox');

aiButton.addEventListener('click', async () => {
    if (aiButton.classList.contains('loading')) return;

    aiButton.classList.add('loading');
    
    // Clear previous results and show loading state
    imageDescription.innerHTML = '<span></span><span></span><span></span>';
    imageDescription.classList.add('loading');
    resultContainer.classList.add('hidden'); // Hide for a moment to re-evaluate position

    try {
        const canvas = await window.html2canvas(sandbox);
        const screenshotUrl = canvas.toDataURL('image/png');
        
        screenshotSnippet.src = screenshotUrl;

        // Show screenshot and loading indicator for text
        resultContainer.classList.remove('hidden');

        // Simulate AI analyzing the image and generating a description
        setTimeout(() => {
            const description = "The user interface consists of a central content area titled 'AI's Creative Space'. It contains three colored content boxes arranged horizontally. The first is light red, the second is light green, and the third is light blue, each containing a title and a paragraph of text.";
            
            imageDescription.classList.remove('loading');
            imageDescription.textContent = description;
            
            aiButton.classList.remove('loading');

        }, 2000); // Simulate a 2-second AI processing time

    } catch (error) {
        console.error('Error taking screenshot:', error);
        imageDescription.classList.remove('loading');
        imageDescription.textContent = 'Sorry, something went wrong.';
        aiButton.classList.remove('loading');
        resultContainer.classList.remove('hidden');
    }
});