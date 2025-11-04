// Life Tracker Application - Main Logic
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    setupDateDisplay();
    setupTabs();
    setupWorkSection();
    setupTrainingSection();
    setupDashboard();
    updateAllDisplays();

    // Update time every second
    setInterval(updateCurrentTime, 1000);
    setInterval(updateWorkStatus, 60000); // Update work status every minute
}

// Date and Time Functions
function setupDateDisplay() {
    const dateDisplay = document.getElementById('currentDate');
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateDisplay.textContent = now.toLocaleDateString('en-US', options);
}

function updateCurrentTime() {
    const timeDisplay = document.getElementById('currentTime');
    if (timeDisplay) {
        const now = new Date();
        timeDisplay.textContent = now.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    }
    updateWorkStatus();
}

function updateWorkStatus() {
    const statusDisplay = document.getElementById('workStatus');
    if (!statusDisplay) return;

    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const currentMinutes = hours * 60 + minutes;

    const workStart = 9 * 60; // 9:00 AM
    const workEnd = 17 * 60; // 5:00 PM

    let status = '';
    let emoji = '';

    if (currentMinutes < workStart) {
        const minutesUntil = workStart - currentMinutes;
        const hoursUntil = Math.floor(minutesUntil / 60);
        const minsUntil = minutesUntil % 60;
        status = `Work starts in ${hoursUntil}h ${minsUntil}m`;
        emoji = '☕';
    } else if (currentMinutes >= workStart && currentMinutes < workEnd) {
        const minutesLeft = workEnd - currentMinutes;
        const hoursLeft = Math.floor(minutesLeft / 60);
        const minsLeft = minutesLeft % 60;
        status = `Work in progress - ${hoursLeft}h ${minsLeft}m remaining`;
        emoji = '💼';
    } else {
        status = 'Work day complete - Time to train!';
        emoji = '🎉';
    }

    statusDisplay.innerHTML = `${emoji} ${status}`;
}

// Tab Navigation
function setupTabs() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');

            // Remove active class from all buttons and contents
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            // Add active class to clicked button and corresponding content
            button.classList.add('active');
            document.getElementById(targetTab).classList.add('active');

            // Update displays when switching tabs
            if (targetTab === 'dashboard') {
                updateDashboard();
            } else if (targetTab === 'work') {
                displayWorkHistory();
            } else if (targetTab === 'training') {
                displayTrainingHistory();
            }
        });
    });
}

// Work Section
function setupWorkSection() {
    const workForm = document.getElementById('workForm');
    const workDateInput = document.getElementById('workDate');

    // Set today's date as default
    workDateInput.valueAsDate = new Date();

    workForm.addEventListener('submit', handleWorkSubmit);
    displayWorkHistory();
}

function handleWorkSubmit(e) {
    e.preventDefault();

    const workLog = {
        date: document.getElementById('workDate').value,
        startTime: document.getElementById('workStartTime').value,
        endTime: document.getElementById('workEndTime').value,
        tasks: document.getElementById('workTask').value,
        productivity: parseInt(document.getElementById('workProductivity').value)
    };

    // Calculate work hours
    const start = new Date(`2000-01-01 ${workLog.startTime}`);
    const end = new Date(`2000-01-01 ${workLog.endTime}`);
    workLog.hoursWorked = ((end - start) / (1000 * 60 * 60)).toFixed(1);

    StorageManager.saveWorkLog(workLog);

    // Show success message
    alert('Work day logged successfully!');

    // Reset form
    e.target.reset();
    document.getElementById('workDate').valueAsDate = new Date();
    document.getElementById('workStartTime').value = '09:00';
    document.getElementById('workEndTime').value = '17:00';

    displayWorkHistory();
    updateAllDisplays();
}

function displayWorkHistory() {
    const historyContainer = document.getElementById('workHistory');
    const logs = StorageManager.getWorkLogs();

    if (logs.length === 0) {
        historyContainer.innerHTML = '<div class="empty-state"><p>No work logs yet. Start tracking your work days!</p></div>';
        return;
    }

    historyContainer.innerHTML = logs.slice(0, 10).map(log => {
        const productivityLabels = ['Poor', 'Below Average', 'Average', 'Good', 'Excellent'];
        return `
            <div class="history-item work">
                <div class="history-content">
                    <div class="history-date">${formatDate(log.date)}</div>
                    <div class="history-details">
                        <strong>Hours:</strong> ${log.hoursWorked}h (${log.startTime} - ${log.endTime})<br>
                        <strong>Productivity:</strong> ${productivityLabels[log.productivity - 1]}<br>
                        ${log.tasks ? `<strong>Tasks:</strong> ${log.tasks}` : ''}
                    </div>
                </div>
                <div class="history-actions">
                    <button class="btn btn-danger" onclick="deleteWorkLog(${log.id})">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

function deleteWorkLog(id) {
    if (confirm('Are you sure you want to delete this work log?')) {
        StorageManager.deleteWorkLog(id);
        displayWorkHistory();
        updateAllDisplays();
    }
}

// Training Section
function setupTrainingSection() {
    const activityButtons = document.querySelectorAll('.activity-btn');
    const activityForms = document.querySelectorAll('.activity-form');

    // Set today's date for all training forms
    document.querySelectorAll('.activity-date').forEach(input => {
        input.valueAsDate = new Date();
    });

    // Activity button clicks
    activityButtons.forEach(button => {
        button.addEventListener('click', () => {
            const activity = button.getAttribute('data-activity');
            showActivityForm(activity);
        });
    });

    // Cancel buttons
    document.querySelectorAll('.cancel-btn').forEach(button => {
        button.addEventListener('click', hideAllActivityForms);
    });

    // Form submissions
    document.querySelectorAll('.training-form').forEach(form => {
        form.addEventListener('submit', handleTrainingSubmit);
    });

    displayTrainingHistory();
}

function showActivityForm(activity) {
    hideAllActivityForms();
    const formId = activity + 'Form';
    const form = document.getElementById(formId);
    if (form) {
        form.style.display = 'block';
        form.scrollIntoView({ behavior: 'smooth' });
    }
}

function hideAllActivityForms() {
    document.querySelectorAll('.activity-form').forEach(form => {
        form.style.display = 'none';
    });
}

function handleTrainingSubmit(e) {
    e.preventDefault();
    const formType = e.target.getAttribute('data-type');
    let trainingLog = { type: formType };

    switch(formType) {
        case 'running':
            trainingLog = {
                type: 'running',
                date: document.getElementById('runDate').value,
                distance: parseFloat(document.getElementById('runDistance').value),
                duration: parseInt(document.getElementById('runDuration').value),
                location: document.getElementById('runLocation').value,
                notes: document.getElementById('runNotes').value,
                pace: calculatePace(
                    parseFloat(document.getElementById('runDistance').value),
                    parseInt(document.getElementById('runDuration').value)
                )
            };
            break;

        case 'court':
            trainingLog = {
                type: 'court',
                date: document.getElementById('courtDate').value,
                sport: document.getElementById('courtSport').value,
                duration: parseInt(document.getElementById('courtDuration').value),
                intensity: document.getElementById('courtIntensity').value,
                notes: document.getElementById('courtNotes').value
            };
            break;

        case 'dumbbell':
            trainingLog = {
                type: 'dumbbell',
                date: document.getElementById('dumbbellDate').value,
                exercise: document.getElementById('dumbbellExercise').value,
                sets: parseInt(document.getElementById('dumbbellSets').value),
                reps: parseInt(document.getElementById('dumbbellReps').value),
                notes: document.getElementById('dumbbellNotes').value,
                totalReps: parseInt(document.getElementById('dumbbellSets').value) *
                           parseInt(document.getElementById('dumbbellReps').value)
            };
            break;

        case 'other':
            trainingLog = {
                type: 'other',
                date: document.getElementById('otherDate').value,
                activity: document.getElementById('otherActivity').value,
                duration: parseInt(document.getElementById('otherDuration').value),
                notes: document.getElementById('otherNotes').value
            };
            break;
    }

    StorageManager.saveTrainingLog(trainingLog);

    alert('Training activity logged successfully!');

    e.target.reset();
    hideAllActivityForms();

    // Reset dates
    document.querySelectorAll('.activity-date').forEach(input => {
        input.valueAsDate = new Date();
    });

    displayTrainingHistory();
    updateAllDisplays();
}

function calculatePace(distance, duration) {
    if (distance === 0) return 'N/A';
    const paceMinutes = duration / distance;
    const minutes = Math.floor(paceMinutes);
    const seconds = Math.round((paceMinutes - minutes) * 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}/km`;
}

function displayTrainingHistory() {
    const historyContainer = document.getElementById('trainingHistory');
    const logs = StorageManager.getTrainingLogs();

    if (logs.length === 0) {
        historyContainer.innerHTML = '<div class="empty-state"><p>No training logs yet. Start your first workout!</p></div>';
        return;
    }

    historyContainer.innerHTML = logs.slice(0, 15).map(log => {
        return `
            <div class="history-item training">
                <div class="history-content">
                    <span class="history-type">${getActivityLabel(log)}</span>
                    <div class="history-date">${formatDate(log.date)}</div>
                    <div class="history-details">
                        ${getActivityDetails(log)}
                    </div>
                </div>
                <div class="history-actions">
                    <button class="btn btn-danger" onclick="deleteTrainingLog(${log.id})">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

function getActivityLabel(log) {
    const labels = {
        'running': 'Running',
        'court': 'Court Sports',
        'dumbbell': 'Dumbbell',
        'other': 'Other'
    };
    return labels[log.type] || log.type;
}

function getActivityDetails(log) {
    switch(log.type) {
        case 'running':
            return `
                <strong>Distance:</strong> ${log.distance} km<br>
                <strong>Duration:</strong> ${log.duration} minutes<br>
                <strong>Pace:</strong> ${log.pace}<br>
                <strong>Location:</strong> ${log.location}
                ${log.notes ? `<br><strong>Notes:</strong> ${log.notes}` : ''}
            `;
        case 'court':
            return `
                <strong>Sport:</strong> ${log.sport}<br>
                <strong>Duration:</strong> ${log.duration} minutes<br>
                <strong>Intensity:</strong> ${log.intensity}
                ${log.notes ? `<br><strong>Notes:</strong> ${log.notes}` : ''}
            `;
        case 'dumbbell':
            return `
                <strong>Exercise:</strong> ${formatExerciseName(log.exercise)}<br>
                <strong>Sets x Reps:</strong> ${log.sets} x ${log.reps} (${log.totalReps} total)<br>
                <strong>Weight:</strong> 2x 10kg dumbbells
                ${log.notes ? `<br><strong>Notes:</strong> ${log.notes}` : ''}
            `;
        case 'other':
            return `
                <strong>Activity:</strong> ${log.activity}<br>
                <strong>Duration:</strong> ${log.duration} minutes
                ${log.notes ? `<br><strong>Notes:</strong> ${log.notes}` : ''}
            `;
        default:
            return 'No details available';
    }
}

function formatExerciseName(exercise) {
    return exercise.split('_').map(word =>
        word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
}

function deleteTrainingLog(id) {
    if (confirm('Are you sure you want to delete this training log?')) {
        StorageManager.deleteTrainingLog(id);
        displayTrainingHistory();
        updateAllDisplays();
    }
}

// Dashboard Section
function setupDashboard() {
    updateDashboard();
}

function updateDashboard() {
    updateStatistics();
    displayRecentActivity();
    displayTrainingBreakdown();
}

function updateStatistics() {
    const workLogs = StorageManager.getWorkLogs();
    const trainingLogs = StorageManager.getTrainingLogs();

    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1);

    // This week
    const weekWork = workLogs.filter(log => new Date(log.date) >= weekAgo).length;
    const weekTraining = trainingLogs.filter(log => new Date(log.date) >= weekAgo).length;
    const weekRunDistance = trainingLogs
        .filter(log => log.type === 'running' && new Date(log.date) >= weekAgo)
        .reduce((sum, log) => sum + log.distance, 0);

    // This month
    const monthWork = workLogs.filter(log => new Date(log.date) >= monthAgo).length;
    const monthTraining = trainingLogs.filter(log => new Date(log.date) >= monthAgo).length;
    const monthRunDistance = trainingLogs
        .filter(log => log.type === 'running' && new Date(log.date) >= monthAgo)
        .reduce((sum, log) => sum + log.distance, 0);

    // All time
    const totalRunDistance = trainingLogs
        .filter(log => log.type === 'running')
        .reduce((sum, log) => sum + log.distance, 0);

    // Update display
    document.getElementById('weekWorkDays').textContent = weekWork;
    document.getElementById('weekTrainingSessions').textContent = weekTraining;
    document.getElementById('weekRunDistance').textContent = weekRunDistance.toFixed(1) + ' km';

    document.getElementById('monthWorkDays').textContent = monthWork;
    document.getElementById('monthTrainingSessions').textContent = monthTraining;
    document.getElementById('monthRunDistance').textContent = monthRunDistance.toFixed(1) + ' km';

    document.getElementById('totalWorkDays').textContent = workLogs.length;
    document.getElementById('totalTrainingSessions').textContent = trainingLogs.length;
    document.getElementById('totalRunDistance').textContent = totalRunDistance.toFixed(1) + ' km';
}

function displayRecentActivity() {
    const container = document.getElementById('recentActivity');
    const allLogs = StorageManager.getAllLogs();

    if (allLogs.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No activity yet. Start logging your work and training!</p></div>';
        return;
    }

    container.innerHTML = allLogs.slice(0, 10).map(log => {
        const isWork = log.category === 'work';
        return `
            <div class="history-item ${log.category}">
                <div class="history-content">
                    <span class="history-type">${isWork ? 'Work' : getActivityLabel(log)}</span>
                    <div class="history-date">${formatDate(log.date)}</div>
                    <div class="history-details">
                        ${isWork ? `${log.hoursWorked}h worked` : getActivitySummary(log)}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function getActivitySummary(log) {
    switch(log.type) {
        case 'running':
            return `${log.distance} km in ${log.duration} min`;
        case 'court':
            return `${log.sport} - ${log.duration} min`;
        case 'dumbbell':
            return `${formatExerciseName(log.exercise)} - ${log.sets}x${log.reps}`;
        case 'other':
            return `${log.activity} - ${log.duration} min`;
        default:
            return 'Activity logged';
    }
}

function displayTrainingBreakdown() {
    const container = document.getElementById('trainingBreakdown');
    const trainingLogs = StorageManager.getTrainingLogs();

    if (trainingLogs.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No training data yet.</p></div>';
        return;
    }

    const breakdown = {};
    trainingLogs.forEach(log => {
        breakdown[log.type] = (breakdown[log.type] || 0) + 1;
    });

    container.innerHTML = Object.entries(breakdown).map(([type, count]) => `
        <div class="breakdown-item">
            <div class="breakdown-type">${getActivityLabel({ type })}</div>
            <div class="breakdown-count">${count}</div>
        </div>
    `).join('');
}

// Utility Functions
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'short', day: 'numeric', weekday: 'short' };
    return date.toLocaleDateString('en-US', options);
}

function updateAllDisplays() {
    displayWorkHistory();
    displayTrainingHistory();
    updateDashboard();
}

// Make delete functions globally accessible
window.deleteWorkLog = deleteWorkLog;
window.deleteTrainingLog = deleteTrainingLog;
