
// =====================================
// HABIT BLOOM - DASHBOARD JAVASCRIPT
// =====================================

// Local date (Pakistan time / computer local time)
function getLocalDate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Storage keys
const today = getLocalDate();

const dailyStorageKey = "habit-data-" + today;
const customStorageKey = "habit-custom-data";
const historyStorageKey = "habit-history-";

// Fixed habits (IDs must match index.html)
const fixedHabits = [
    { id: "1", name: "Wake Up", time: "Morning" },
    { id: "2", name: "Fajr Prayer", time: "Morning" },
    { id: "3", name: "Quran Tilawat", time: "Morning" },
    { id: "4", name: "Drink Water", time: "Morning" },
    { id: "5", name: "Morning Exercise", time: "Morning" },
    { id: "6", name: "Healthy Breakfast", time: "Morning" },
    { id: "7", name: "Zuhr Prayer", time: "Afternoon" },
    { id: "8", name: "Study Time", time: "Afternoon" },
    { id: "9", name: "Reading Books", time: "Afternoon" },
    { id: "10", name: "Mobile Break", time: "Afternoon" },
    { id: "17", name: "Tuition Time", time: "Afternoon" },
    { id: "11", name: "Asr Prayer", time: "Evening" },
    { id: "18", name: "Cooking / Kitchen Work", time: "Evening" },
    { id: "12", name: "Maghrib Prayer", time: "Evening" },
    { id: "13", name: "Evening Quran Tilawat", time: "Evening" },
    { id: "14", name: "Isha Prayer", time: "Evening" },
    { id: "15", name: "Prepare for Tomorrow", time: "Evening" },
    { id: "16", name: "Sleep Early", time: "Night" }
];

// Read saved data
function getSavedData(key, defaultValue) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
    } catch (error) {
        return defaultValue;
    }
}

const customHabits = getSavedData(customStorageKey, []);

const dailyData = getSavedData(dailyStorageKey, {
    completed: []
});

const completedHabits = Array.isArray(dailyData.completed)
    ? dailyData.completed.map(String)
    : [];

// Combine fixed and custom habits
const allHabits = [
    ...fixedHabits,
    ...customHabits
];

// Only count habits that still exist
const validCompleted = completedHabits.filter(id =>
    allHabits.some(habit => String(habit.id) === id)
);

// Remove duplicate completed IDs
const uniqueCompleted = [...new Set(validCompleted)];

// Calculate statistics
const totalHabits = allHabits.length;
const completedCount = uniqueCompleted.length;
const pendingCount = totalHabits - completedCount;

const progress = totalHabits > 0
    ? Math.round((completedCount / totalHabits) * 100)
    : 0;


// =====================================
// DISPLAY TODAY'S DATE
// =====================================

const dateElement = document.getElementById("dashboard-date");

if (dateElement) {
    dateElement.textContent = new Date().toLocaleDateString(
        "en-US",
        {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        }
    );
}


// =====================================
// DISPLAY DASHBOARD STATISTICS
// =====================================

document.getElementById("total-habits").textContent =
    totalHabits;

document.getElementById("completed-habits").textContent =
    completedCount;

document.getElementById("pending-habits").textContent =
    pendingCount;

document.getElementById("progress-percentage").textContent =
    progress + "%";

document.getElementById("progress-fill").style.width =
    progress + "%";


// Progress message
const progressMessage = document.getElementById("progress-message");

if (progress === 100) {
    progressMessage.textContent =
        "Amazing! You completed all your habits today! 🎉";
} else if (progress >= 70) {
    progressMessage.textContent =
        "Great work! You are doing amazing! 🌸";
} else if (progress >= 40) {
    progressMessage.textContent =
        "Good progress! Keep growing! 🌱";
} else if (progress > 0) {
    progressMessage.textContent =
        "Every small step matters. Keep going! 💗";
} else {
    progressMessage.textContent =
        "Start completing your habits today! 🌷";
}


// =====================================
// CALCULATE DAILY STREAK
// =====================================

function calculateStreak() {
    let streak = 0;
    const currentDate = new Date();

    while (true) {
        const dateKey = getLocalDate(currentDate);

        const history = getSavedData(
            historyStorageKey + dateKey,
            null
        );

        // Today's progress comes directly from current data
        let hasProgress;

        if (dateKey === today) {
            hasProgress = completedCount > 0;
        } else {
            hasProgress = history && history.completed > 0;
        }

        if (hasProgress) {
            streak++;
            currentDate.setDate(currentDate.getDate() - 1);
        } else {
            break;
        }
    }

    return streak;
}

const streak = calculateStreak();

document.getElementById("streak-count").textContent =
    streak + (streak === 1 ? " Day" : " Days");


// =====================================
// DISPLAY HABIT SUMMARY
// =====================================

function displayHabitSummary() {
    const container = document.getElementById("habit-summary");

    container.innerHTML = "";

    if (allHabits.length === 0) {
        container.innerHTML = "<p>No habits available.</p>";
        return;
    }

    allHabits.forEach(habit => {
        const isCompleted = uniqueCompleted.includes(
            String(habit.id)
        );

        const item = document.createElement("div");

        item.className = "habit-summary-item";

        const name = document.createElement("span");
        name.textContent = habit.name;

        const status = document.createElement("span");

        if (isCompleted) {
            status.textContent = "✓ Completed";
            status.className = "status-done";
        } else {
            status.textContent = "✗ Pending";
            status.className = "status-pending";
        }

        item.appendChild(name);
        item.appendChild(status);

        container.appendChild(item);
    });
}


// =====================================
// DISPLAY WEEKLY ACTIVITY
// =====================================

function displayWeeklyActivity() {
    const container = document.getElementById("weekly-summary");

    container.innerHTML = "";

    const currentDate = new Date();

    // Show the current week from Sunday to Saturday
    const dayNumber = currentDate.getDay();

    currentDate.setDate(
        currentDate.getDate() - dayNumber
    );

    for (let i = 0; i < 7; i++) {

        const dateKey = getLocalDate(currentDate);

        let history;

        if (dateKey === today) {
            history = {
                completed: completedCount,
                total: totalHabits
            };
        } else {
            history = getSavedData(
                historyStorageKey + dateKey,
                { completed: 0, total: 0 }
            );
        }

        const dayBox = document.createElement("div");

        dayBox.className = "week-day";

        if (
            history.total > 0 &&
            history.completed >= history.total
        ) {
            dayBox.classList.add("completed");
        }

        const dayName = document.createElement("strong");

        dayName.textContent = currentDate.toLocaleDateString(
            "en-US",
            { weekday: "short" }
        );

        const dateNumber = document.createElement("p");

        dateNumber.textContent = currentDate.getDate();

        const activity = document.createElement("small");

        activity.textContent =
            history.completed + "/" + history.total;

        dayBox.appendChild(dayName);
        dayBox.appendChild(dateNumber);
        dayBox.appendChild(activity);

        container.appendChild(dayBox);

        currentDate.setDate(currentDate.getDate() + 1);
    }
}


// =====================================
// RUN DASHBOARD FUNCTIONS
// =====================================

displayHabitSummary();

displayWeeklyActivity();

console.log("Habit Bloom Dashboard Loaded Successfully!");
