import html2canvas from 'html2canvas';

const aiButton = document.getElementById('ai-button');
const resultContainer = document.getElementById('ai-result-container');
const screenshotSnippet = document.getElementById('screenshot-snippet');
const imageDescription = document.getElementById('image-description');

let conversationHistory = [];

aiButton.addEventListener('click', async () => {
    // Start spinning animation
    aiButton.classList.add('spinning');
    
    try {
        // Capture screenshot of the sandbox
        const sandbox = document.getElementById('sandbox');
        const canvas = await html2canvas(sandbox, {
            useCORS: true,
            allowTaint: true,
            backgroundColor: '#f0f2f5'
        });
        
        // Convert canvas to data URL
        const imageDataUrl = canvas.toDataURL('image/png');
        
        // Show the snippet
        screenshotSnippet.src = imageDataUrl;
        resultContainer.classList.remove('hidden');
        
        // Analyze the image with AI
        const newMessage = {
            role: "user",
            content: [
                {
                    type: "text",
                    text: "Please analyze this screenshot of a web page and provide a detailed description of what you see. Focus on the layout, content, colors, and overall design."
                },
                {
                    type: "image_url",
                    image_url: { url: imageDataUrl }
                }
            ]
        };
        
        conversationHistory.push(newMessage);
        conversationHistory = conversationHistory.slice(-10);
        
        const completion = await websim.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "You are an AI assistant that analyzes web page screenshots. Provide clear, detailed descriptions of what you observe in the images."
                },
                ...conversationHistory
            ]
        });
        
        // Display the AI's description
        imageDescription.textContent = completion.content;
        conversationHistory.push(completion);
        
    } catch (error) {
        console.error('Error capturing or analyzing screenshot:', error);
        imageDescription.textContent = 'Error analyzing the page. Please try again.';
        resultContainer.classList.remove('hidden');
    } finally {
        // Stop spinning animation
        aiButton.classList.remove('spinning');
    }
});