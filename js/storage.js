// Storage Manager - Handles all data persistence with localStorage
const StorageManager = {
    // Keys for localStorage
    WORK_LOGS_KEY: 'lifeTracker_workLogs',
    TRAINING_LOGS_KEY: 'lifeTracker_trainingLogs',

    // Get all work logs
    getWorkLogs() {
        const logs = localStorage.getItem(this.WORK_LOGS_KEY);
        return logs ? JSON.parse(logs) : [];
    },

    // Save work log
    saveWorkLog(log) {
        const logs = this.getWorkLogs();
        log.id = Date.now();
        log.timestamp = new Date().toISOString();
        logs.unshift(log); // Add to beginning
        localStorage.setItem(this.WORK_LOGS_KEY, JSON.stringify(logs));
        return log;
    },

    // Delete work log
    deleteWorkLog(id) {
        const logs = this.getWorkLogs();
        const filtered = logs.filter(log => log.id !== id);
        localStorage.setItem(this.WORK_LOGS_KEY, JSON.stringify(filtered));
    },

    // Get all training logs
    getTrainingLogs() {
        const logs = localStorage.getItem(this.TRAINING_LOGS_KEY);
        return logs ? JSON.parse(logs) : [];
    },

    // Save training log
    saveTrainingLog(log) {
        const logs = this.getTrainingLogs();
        log.id = Date.now();
        log.timestamp = new Date().toISOString();
        logs.unshift(log); // Add to beginning
        localStorage.setItem(this.TRAINING_LOGS_KEY, JSON.stringify(logs));
        return log;
    },

    // Delete training log
    deleteTrainingLog(id) {
        const logs = this.getTrainingLogs();
        const filtered = logs.filter(log => log.id !== id);
        localStorage.setItem(this.TRAINING_LOGS_KEY, JSON.stringify(filtered));
    },

    // Get all logs combined and sorted
    getAllLogs() {
        const workLogs = this.getWorkLogs().map(log => ({ ...log, category: 'work' }));
        const trainingLogs = this.getTrainingLogs().map(log => ({ ...log, category: 'training' }));
        const combined = [...workLogs, ...trainingLogs];
        return combined.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    },

    // Clear all data (use with caution)
    clearAllData() {
        if (confirm('Are you sure you want to delete all data? This cannot be undone.')) {
            localStorage.removeItem(this.WORK_LOGS_KEY);
            localStorage.removeItem(this.TRAINING_LOGS_KEY);
            return true;
        }
        return false;
    },

    // Export data as JSON
    exportData() {
        const data = {
            workLogs: this.getWorkLogs(),
            trainingLogs: this.getTrainingLogs(),
            exportDate: new Date().toISOString()
        };
        return JSON.stringify(data, null, 2);
    },

    // Import data from JSON
    importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            if (data.workLogs) {
                localStorage.setItem(this.WORK_LOGS_KEY, JSON.stringify(data.workLogs));
            }
            if (data.trainingLogs) {
                localStorage.setItem(this.TRAINING_LOGS_KEY, JSON.stringify(data.trainingLogs));
            }
            return true;
        } catch (error) {
            console.error('Import error:', error);
            return false;
        }
    }
};
