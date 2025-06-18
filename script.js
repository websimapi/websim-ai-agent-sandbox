import html2canvas from 'html2canvas';

const aiButton = document.getElementById('ai-button');
const resultContainer = document.getElementById('ai-result-container');
const screenshotSnippet = document.getElementById('screenshot-snippet');
const imageDescription = document.getElementById('image-description');

let isProcessing = false;

aiButton.addEventListener('click', async () => {
    if (isProcessing) return;

    isProcessing = true;
    aiButton.classList.add('spinning');
    resultContainer.classList.remove('hidden');
    imageDescription.textContent = 'Capturing screen and analyzing...';
    screenshotSnippet.src = '';

    try {
        // Temporarily hide AI controls to not include them in the screenshot
        document.getElementById('ai-controls').style.visibility = 'hidden';

        const canvas = await html2canvas(document.body, {
            logging: false,
            useCORS: true,
            windowWidth: document.documentElement.scrollWidth,
            windowHeight: document.documentElement.scrollHeight,
        });
        
        // Show AI controls again
        document.getElementById('ai-controls').style.visibility = 'visible';

        const imageDataUrl = canvas.toDataURL('image/jpeg', 0.9);
        screenshotSnippet.src = imageDataUrl;

        const completion = await websim.chat.completions.create({
            messages: [
                {
                    role: 'system',
                    content: 'You are an AI agent analyzing a web page screenshot. Describe the content and layout of the page in detail. Focus on the visible elements, their text, colors, and arrangement.'
                },
                {
                    role: 'user',
                    content: [
                        {
                            type: 'text',
                            text: 'Describe this webpage screenshot for me.',
                        },
                        {
                            type: 'image_url',
                            image_url: { url: imageDataUrl },
                        },
                    ],
                },
            ],
        });

        imageDescription.textContent = completion.content;

    } catch (error) {
        console.error('Error during AI processing:', error);
        imageDescription.textContent = 'Sorry, an error occurred while analyzing the image.';
    } finally {
        aiButton.classList.remove('spinning');
        isProcessing = false;
    }
});

