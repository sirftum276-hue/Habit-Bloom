
// =====================================
// HABIT BLOOM - DAILY HABIT TRACKER
// =====================================

// HTML Elements
const habitNameInput = document.getElementById("habit-name");
const habitTimeInput = document.getElementById("habit-time");
const addHabitBtn = document.getElementById("add-habit-btn");
const customHabitsContainer = document.getElementById("custom-habits");

const progressText = document.getElementById("progress-text");
const progressFill = document.getElementById("progress-fill");
const weeklyCalendar = document.getElementById("weekly-calendar");
const streakCount = document.getElementById("streak-count");
const currentDate = document.getElementById("current-date");

const plant = document.querySelector(".plant");
const plantMessage = document.querySelector(".plant-message");

// Today's date
const today = new Date().toISOString().split("T")[0];

// Storage keys
const dailyStorageKey = "habit-data-" + today;
const customStorageKey = "habit-custom-data";
const historyStorageKey = "habit-history-";

// Fixed habits
const fixedHabits = document.querySelectorAll(".habit[data-id]");

// Load custom habits
let customData = JSON.parse(
    localStorage.getItem(customStorageKey) || "[]"
);

// Load today's completed habits
let savedDailyData = JSON.parse(
    localStorage.getItem(dailyStorageKey) || '{"completed":[]}'
);

let completedHabits = savedDailyData.completed || [];


// =====================================
// SAVE DATA
// =====================================

function saveData() {
    localStorage.setItem(
        dailyStorageKey,
        JSON.stringify({
            completed: completedHabits
        })
    );

    localStorage.setItem(
        customStorageKey,
        JSON.stringify(customData)
    );
}


// =====================================
// UPDATE BUTTON COLOR
// =====================================

function updateButton(button, habitId) {
    const isCompleted = completedHabits.includes(habitId);

    button.textContent = isCompleted ? "Completed ✓" : "Complete";

    button.style.backgroundColor = isCompleted ? "#28a745" : "#e53935";
    button.style.color = "white";
}


// =====================================
// LOAD SAVED BUTTONS
// =====================================

function loadSavedButtons() {
    document.querySelectorAll(".habit[data-id]").forEach(habit => {
        const habitId = habit.dataset.id;
        const button = habit.querySelector(".complete-btn");

        if (button) {
            updateButton(button, habitId);
        }
    });
}


// =====================================
// DISPLAY CUSTOM HABITS
// =====================================

function displayCustomHabits() {
    const container = document.getElementById("custom-habits");

    if (!container) {
        console.error("custom-habits container HTML mein nahi mila!");
        return;
    }

    container.innerHTML = "";

    customData.forEach(item => {
        const div = document.createElement("div");

        div.className = "habit";
        div.dataset.id = item.id;

        const span = document.createElement("span");

        span.textContent = item.name +
            (item.time ? " - " + item.time : "");

        const button = document.createElement("button");

        button.className = "complete-btn";

        updateButton(button, item.id);

        // Delete button
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function () {

            customData = customData.filter(
                habit => habit.id !== item.id
            );

            completedHabits = completedHabits.filter(
                id => id !== item.id
            );

            saveData();
            displayCustomHabits();
            updateProgress();
        });

        div.appendChild(span);
        div.appendChild(button);
        div.appendChild(deleteButton);

        container.appendChild(div);
    });
}


// =====================================
// ADD NEW HABIT
// =====================================

if (addHabitBtn) {

    addHabitBtn.addEventListener("click", function () {

        const name = habitNameInput.value.trim();
        const time = habitTimeInput.value;

        if (name === "") {
            alert("Please enter a habit name!");
            return;
        }

        const newHabit = {
            id: "custom-" + Date.now(),
            name: name,
            time: time
        };

        customData.push(newHabit);

        saveData();

        displayCustomHabits();

        habitNameInput.value = "";
        habitTimeInput.value = "";

        updateProgress();
    });
}


// =====================================
// COMPLETE / UNCOMPLETE HABITS
// =====================================

document.addEventListener("click", function (event) {

    if (!event.target.classList.contains("complete-btn")) {
        return;
    }

    const habit = event.target.closest(".habit");

    if (!habit) return;

    const habitId = habit.dataset.id;

    if (completedHabits.includes(habitId)) {

        completedHabits = completedHabits.filter(
            id => id !== habitId
        );

    } else {

        completedHabits.push(habitId);
    }

    updateButton(event.target, habitId);

    saveData();

    updateProgress();
});


// =====================================
// UPDATE PROGRESS
// =====================================

function updateProgress() {

    const fixedTotal = document.querySelectorAll(
        ".habit[data-id]"
    ).length;

    const totalHabits = fixedTotal + customData.length;

    const completedTotal = completedHabits.filter(id => {
        const fixedExists = document.querySelector(
            '.habit[data-id="' + id + '"]'
        );

        const customExists = customData.some(
            habit => habit.id === id
        );

        return fixedExists || customExists;
    }).length;

    let percentage = 0;

    if (totalHabits > 0) {
        percentage = Math.round(
            (completedTotal / totalHabits) * 100
        );
    }

    if (progressText) {
        progressText.textContent =
            percentage + "% Completed";
    }

    if (progressFill) {
        progressFill.style.width = percentage + "%";
    }

    // Plant growth
    if (plant) {

        if (percentage === 100) {
            plant.textContent = "🌳";
        } else if (percentage >= 70) {
            plant.textContent = "🌻";
        } else if (percentage >= 40) {
            plant.textContent = "🌿";
        } else if (percentage > 0) {
            plant.textContent = "🌱";
        } else {
            plant.textContent = "🌰";
        }
    }

    if (plantMessage) {

        if (percentage === 100) {
            plantMessage.textContent =
                "Amazing! You completed all your habits!";
        } else if (percentage >= 50) {
            plantMessage.textContent =
                "Great work! Your plant is growing!";
        } else {
            plantMessage.textContent =
                "Keep going! Every small step matters.";
        }
    }

    saveHistory(completedTotal, totalHabits);

    displayCalendar();

    updateStreak();
}


// =====================================
// SAVE DAILY HISTORY
// =====================================

function saveHistory(completed, total) {

    localStorage.setItem(
        historyStorageKey + today,
        JSON.stringify({
            completed: completed,
            total: total
        })
    );
}


// =====================================
// WEEKLY CALENDAR
// =====================================

function displayCalendar() {

    if (!weeklyCalendar) return;

    weeklyCalendar.innerHTML = "";

    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const todayDate = new Date();

    const dayNumber = todayDate.getDay();

    const startDate = new Date(todayDate);

    startDate.setDate(todayDate.getDate() - dayNumber);

    for (let i = 0; i < 7; i++) {

        const date = new Date(startDate);

        date.setDate(startDate.getDate() + i);

        const dateKey = date.getFullYear() + "-" +
            String(date.getMonth() + 1).padStart(2, "0") + "-" +
            String(date.getDate()).padStart(2, "0");

        const history = JSON.parse(
            localStorage.getItem(historyStorageKey + dateKey) ||
            '{"completed":0,"total":0}'
        );

        const dayBox = document.createElement("div");

        dayBox.className = "calendar-day";

        if (history.total > 0 &&
            history.completed === history.total) {
            dayBox.classList.add("completed-day");
        }

        if (dateKey === today) {
            dayBox.classList.add("today");
        }

        const dayName = document.createElement("span");
        dayName.textContent = days[i];

        const dayDate = document.createElement("strong");
        dayDate.textContent = date.getDate();

        const dayProgress = document.createElement("small");
        dayProgress.textContent =
            history.completed + "/" + history.total;

        dayBox.appendChild(dayName);
        dayBox.appendChild(dayDate);
        dayBox.appendChild(dayProgress);

        weeklyCalendar.appendChild(dayBox);
    }
}


// =====================================
// DAILY STREAK
// =====================================

function updateStreak() {

    if (!streakCount) return;

    let streak = 0;

    const checkDate = new Date();

    while (true) {

        const dateKey = checkDate.getFullYear() + "-" +
            String(checkDate.getMonth() + 1).padStart(2, "0") + "-" +
            String(checkDate.getDate()).padStart(2, "0");

        const history = JSON.parse(
            localStorage.getItem(historyStorageKey + dateKey) ||
            '{"completed":0}'
        );

        if (history.completed > 0) {

            streak++;

            checkDate.setDate(checkDate.getDate() - 1);

        } else {
            break;
        }
    }

    streakCount.textContent = streak;
}


// =====================================
// SHOW CURRENT DATE
// =====================================

if (currentDate) {

    currentDate.textContent = new Date().toLocaleDateString(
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
// INITIALIZE WEBSITE
// =====================================

displayCustomHabits();

loadSavedButtons();

updateProgress();
