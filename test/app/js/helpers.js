function getGreeting() {
    if (!appConfig) {
        throw new Error('Configuration is not loaded.');
    }
    return `${appConfig.greeting}, ${appConfig.target}`;
}