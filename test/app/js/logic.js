(function() {
    try {
        const message = getGreeting();
        document.getElementById('app').textContent = message;
    } catch (error) {
        document.getElementById('app').textContent = `Error: ${error.message}`;
    }
})();