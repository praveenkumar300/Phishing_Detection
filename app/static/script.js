document.addEventListener('DOMContentLoaded', function() {
    const urlInput = document.getElementById('urlInput');
    const checkButton = document.getElementById('checkButton');
    const resultArea = document.getElementById('resultArea');
    const resultMessage = document.getElementById('resultMessage');
    const resultProbabilities = document.getElementById('resultProbabilities');
    const spinner = document.getElementById('spinner');
    const historySection = document.getElementById('historySection');
    const historyList = document.getElementById('historyList');
    let storedDataArray = JSON.parse(localStorage.getItem('websiteSafetyDataArray')) || [];

    
    // Function to update the history display
    function updateHistoryDisplay() {
        historyList.innerHTML = ''; // Clear existing history

        if (storedDataArray.length === 0) {
            historySection.style.display = 'none'; // Hide history section if empty
        } else {
            historySection.style.display = 'block'; 

            for (let i = storedDataArray.length - 1; i >= 0; i--) {
                const item = storedDataArray[i];
                const historyItem = document.createElement('div');
                historyItem.className = 'mb-4 p-4 border rounded-lg bg-white shadow-sm';

                historyItem.innerHTML = `
                    <p><strong>URL:</strong> ${item.url}</p>
                    <p><strong>Status:</strong> <span class='text-lg font-semibold ${item.is_safe ? 'text-green-600' : 'text-red-600'}'>${item.is_safe ? 'Safe' : 'Suspicious'}</span></p>
                    <p><strong>Safe Probability:</strong> ${(item.safe_probability * 100).toFixed(2)}%</p>
                    <p><strong>Phishing Probability:</strong> ${(item.phishing_probability * 100).toFixed(2)}%</p>
                `;

                historyList.appendChild(historyItem);
            }
        }
    }

    // Display history on page load
    updateHistoryDisplay();

    // URL check functionality
    checkButton.addEventListener('click', function() {
        const url = urlInput.value.trim();
        if (!url) {
            alert('Please enter a URL to check.');
            return;
        }

        // Show spinner and hide previous results
        spinner.style.display = 'block';
        resultArea.classList.add('hidden');
        checkButton.disabled = true;

        fetch('/check_url', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ url: url }),
        })
        .then(response => response.json())
        .then(data => {
            // Hide spinner
            spinner.style.display = 'none';
            checkButton.disabled = false;

            resultArea.classList.remove('hidden');
            if (data.error) {
                resultMessage.textContent = `Error: ${data.error}`;
                resultMessage.className = 'text-lg font-semibold text-red-600';
                resultProbabilities.textContent = '';
            } else {
                resultMessage.textContent = data.is_safe ? 'This website appears to be safe.' : 'Caution! This website may be suspicious.';
                resultMessage.className = `text-lg font-semibold ${data.is_safe ? 'text-green-600' : 'text-red-600'}`;
                resultProbabilities.textContent = `Safe probability: ${(data.safe_probability * 100).toFixed(2)}%\nPhishing probability: ${(data.phishing_probability * 100).toFixed(2)}%`;

                // Store data in localStorage
                storedDataArray.push({
                    url: url,
                    is_safe: data.is_safe,
                    safe_probability: data.safe_probability,
                    phishing_probability: data.phishing_probability
                });

                // Limit to last 5 entries
                if (storedDataArray.length > 5) {
                    storedDataArray.shift();
                }

                localStorage.setItem('websiteSafetyDataArray', JSON.stringify(storedDataArray));

                // Update the history display
                updateHistoryDisplay();
            }
        })
        .catch(error => {
            // Hide spinner
            spinner.style.display = 'none';
            checkButton.disabled = false;

            console.error('Error:', error);
            resultArea.classList.remove('hidden');
            resultMessage.textContent = 'An error occurred while checking the URL. Please try again.';
            resultMessage.className = 'text-lg font-semibold text-red-600';
            resultProbabilities.textContent = '';
        });
    });
});
