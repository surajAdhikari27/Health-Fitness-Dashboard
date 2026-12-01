
const SETTINGS_KEY = "healthsyncSettings";


const defaultSettings = {
    name: "Alex",
    email: "",
    age: 25,
    height: 175,
    weight: 70,
    gender: "male",

    steps: 8000,
    calories: 2000,
    water: 2.5,
    sleep: 8,

    workoutReminders: true,
    waterReminders: true,
    progressNotifications: true
};


function getAvatar(gender) {
    if (gender === "male") {
        return "https://randomuser.me/api/portraits/men/1.jpg";
    }

    if (gender === "female") {
        return "https://randomuser.me/api/portraits/women/1.jpg";
    }

    return "assets/alex-morgan-avatar.jpg";
}



function fallbackAvatar(gender) {
    if (typeof getFallbackAvatar === "function" && (gender === "male" || gender === "female")) {
        return getFallbackAvatar(gender);
    }
    return "assets/alex-morgan-avatar.jpg";
}


function getSettings() {
    const savedSettings = localStorage.getItem(SETTINGS_KEY);

    if (savedSettings) {
        try {
            return {
                ...defaultSettings,
                ...JSON.parse(savedSettings)
            };
        } catch (error) {
            console.error("Error reading settings:", error);
        }
    }

    return { ...defaultSettings };
}


function applyProfileSettings(settings) {

    document.querySelectorAll(".profile-name").forEach(element => {
        element.textContent = settings.name || "User";
    });

    const avatar = getAvatar(settings.gender);

    document.querySelectorAll(".profile-avatar").forEach(image => {
        image.src = avatar;
        image.onerror = function () {
            this.onerror = null;
            this.src = fallbackAvatar(settings.gender);
        };
    });

    const preview = document.getElementById("settings-avatar-preview");

    if (preview) {
        preview.src = avatar;

        preview.onerror = function () {
            this.onerror = null;
            this.src = fallbackAvatar(settings.gender);
        };
    }
}

function updateSettingsAvatarPreview() {

    const gender = document.getElementById("s-gender").value;

    const preview = document.getElementById("settings-avatar-preview");

    if (preview) {
        preview.src = getAvatar(gender);

        preview.onerror = function () {
            this.onerror = null;
            this.src = fallbackAvatar(gender);
        };
    }
}


function loadSettings() {

    const settings = getSettings();

    document.getElementById("s-name").value = settings.name;
    document.getElementById("s-email").value = settings.email;
    document.getElementById("s-age").value = settings.age;
    document.getElementById("s-height").value = settings.height;
    document.getElementById("s-weight").value = settings.weight;

    document.getElementById("s-gender").value = settings.gender;

    document.getElementById("s-steps").value = settings.steps;
    document.getElementById("s-cal").value = settings.calories;
    document.getElementById("s-water").value = settings.water;
    document.getElementById("s-sleep").value = settings.sleep;

    document.getElementById("s-workout-reminders").checked =
        settings.workoutReminders;

    document.getElementById("s-water-reminders").checked =
        settings.waterReminders;

    document.getElementById("s-progress-notifications").checked =
        settings.progressNotifications;

    applyProfileSettings(settings);
}



function saveSettings(event) {

    event.preventDefault();

    const settings = {

        name: document.getElementById("s-name").value.trim(),

        email: document.getElementById("s-email").value.trim(),

        age: Number(document.getElementById("s-age").value),

        height: Number(document.getElementById("s-height").value),

        weight: Number(document.getElementById("s-weight").value),

        gender: document.getElementById("s-gender").value,

        steps: Number(document.getElementById("s-steps").value),

        calories: Number(document.getElementById("s-cal").value),

        water: Number(document.getElementById("s-water").value),

        sleep: Number(document.getElementById("s-sleep").value),

        workoutReminders:
            document.getElementById("s-workout-reminders").checked,

        waterReminders:
            document.getElementById("s-water-reminders").checked,

        progressNotifications:
            document.getElementById("s-progress-notifications").checked
    };

    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));

    applyProfileSettings(settings);

    showSettingsToast("Settings saved successfully!");
}


function resetSettings() {

    const confirmReset = confirm(
        "Are you sure you want to reset your settings?"
    );

    if (!confirmReset) {
        return;
    }

    localStorage.removeItem(SETTINGS_KEY);

    loadSettings();

    showSettingsToast("Settings have been reset!");
}


function showSettingsToast(message) {

    const toast = document.getElementById("toast");

    if (!toast) {
        alert(message);
        return;
    }

    toast.textContent = message;

    toast.classList.remove("hidden");

    setTimeout(() => {
        toast.classList.add("hidden");
    }, 3000);
}


document.addEventListener("DOMContentLoaded", function () {

    loadSettings();

    const genderSelect = document.getElementById("s-gender");

    if (genderSelect) {
        genderSelect.addEventListener(
            "change",
            updateSettingsAvatarPreview
        );
    }

});