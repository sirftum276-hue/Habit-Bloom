
// =====================================
// HABIT BLOOM - ACHIEVEMENTS JAVASCRIPT
// =====================================

// Get local date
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

// Read saved data safely
function getSavedData(key, defaultValue) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
    } catch (error) {
        return defaultValue;
    }
}

// Fixed habits
const fixedHabits = [
    "1", "2", "3", "4", "5", "6",
    "7", "8", "9", "10", "17", "11",
    "18", "12", "13", "14", "15", "16"
];

// Custom habits
const customHabits = getSavedData(customStorageKey, []);

// Today's saved data
const dailyData = getSavedData(dailyStorageKey, {
    completed: []
});

// Combine all habit IDs
const allHabitIds = [
    ...fixedHabits,
    ...customHabits.map(habit => String(habit.id))
];

// Get completed habits
const completedIds = Array.isArray(dailyData.completed)
    ? [...new Set(dailyData.completed.map(String))]
    : [];

// Count only existing habits
const validCompleted = completedIds.filter(id =>
    allHabitIds.includes(id)
);

const totalHabits = allHabitIds.length;
const completedCount = validCompleted.length;


// =====================================
// CALCULATE STREAK
// =====================================

function calculateStreak() {
    let streak = 0;
    const date = new Date();

    while (true) {
        const dateKey = getLocalDate(date);

        let history;

        if (dateKey === today) {
            history = {
                completed: completedCount
            };
        } else {
            history = getSavedData(
                historyStorageKey + dateKey,
                null
            );
        }

        if (history && history.completed > 0) {
            streak++;
            date.setDate(date.getDate() - 1);
        } else {
            break;
        }
    }

    return streak;
}

const streak = calculateStreak();


// =====================================
// CHECK ACHIEVEMENTS
// =====================================

const achievements = [
    {
        title: "First Step",
        condition: completedCount >= 1
    },

    {
        title: "Habit Star",
        condition: completedCount >= 5
    },

    {
        title: "Perfect Day",
        condition:
            totalHabits > 0 &&
            completedCount === totalHabits
    },

    {
        title: "3 Day Streak",
        condition: streak >= 3
    },

    {
        title: "7 Day Champion",
        condition: streak >= 7
    },

    {
        title: "30 Day Legend",
        condition: streak >= 30
    }
];


// =====================================
// DISPLAY ACHIEVEMENTS
// =====================================

function displayAchievements() {
    const cards = document.querySelectorAll(
        ".achievement-card"
    );

    let unlockedCount = 0;

    cards.forEach((card, index) => {
        const achievement = achievements[index];

        if (!achievement) return;

        const status = card.querySelector("span");

        if (achievement.condition) {
            card.classList.add("unlocked");

            status.textContent = "✓ Unlocked";

            unlockedCount++;
        } else {
            card.classList.remove("unlocked");

            status.textContent = "🔒 Locked";
        }
    });

    document.getElementById("unlocked-count").textContent =
        unlockedCount + " / " + achievements.length +
        " Achievements Unlocked";
}


// =====================================
// RUN
// =====================================

displayAchievements();

console.log("Habit Bloom Achievements Loaded!");
