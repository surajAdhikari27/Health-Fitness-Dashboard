function today() {
    var date = new Date();

    return date.getFullYear() + '-' +
        String(date.getMonth() + 1).padStart(2, '0') + '-' +
        String(date.getDate()).padStart(2, '0');
}

function loadData(key, fallback) {
    try {
        var data = readAllData();

        if (!Object.prototype.hasOwnProperty.call(data, key)) {
            return fallback;
        }

        var parsed = data[key];

        if (key === 'settings') {
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
                return fallback;
            }

            if (parsed.name !== undefined && typeof parsed.name !== 'string') {
                return fallback;
            }
        }

        if (
            key === 'bmi' &&
            (
                !parsed ||
                typeof parsed !== 'object' ||
                typeof parsed.value !== 'number' ||
                !isFinite(parsed.value) ||
                !isFinite(parsed.height) ||
                !isFinite(parsed.weight)
            )
        ) {
            return fallback;
        }

        return parsed;

    } catch (error) {
        return fallback;
    }
}

function storeData(key, value, callback) {
    lockedWrite(function () {
        var data = readAllData();

        data[key] = value;

        return writeAllData(data);

    }, callback || function () {});
}

var recordSnapshots = {};
var recordOriginals = {};
var recordConflict = false;
var pendingWrites = 0;
var disabledButtons = [];


function lockedWrite(action, callback) {
    if (!navigator.locks) {
        showToast('Use a current browser on localhost or HTTPS to save safely.');
        callback(false);
        return;
    }

    pendingWrites++;

    if (pendingWrites === 1) {
        disabledButtons = [];

        var buttons = document.querySelectorAll('button');

        for (var b = 0; b < buttons.length; b++) {
            disabledButtons.push({
                element: buttons[b],
                disabled: buttons[b].disabled
            });

            buttons[b].disabled = true;
        }
    }

    navigator.locks.request('healthsync-data', action).then(
        function (result) {
            finishWrite();
            callback(result);
        },
        function () {
            finishWrite();

            showToast('Save failed. Your previous records are unchanged. Try again.');

            callback(false);
        }
    );
}

function finishWrite() {
    pendingWrites--;

    if (pendingWrites === 0) {
        for (var i = 0; i < disabledButtons.length; i++) {
            disabledButtons[i].element.disabled = disabledButtons[i].disabled;
        }
    }
}

function rememberRecords(key, records, baseline) {
    recordSnapshots[key] = baseline;
    recordOriginals[key] = JSON.stringify(records);
}

function saveRecords(key, records, callback) {
    var next = JSON.stringify(records);

    lockedWrite(function () {
        if (
            recordConflict ||
            JSON.stringify(loadData(key, null)) !== recordSnapshots[key]
        ) {
            recordConflict = true;

            showToast(
                'Records changed in another tab. Reload this page before saving. Your form values are still here.'
            );

            return false;
        }

        var data = readAllData();

        data[key] = JSON.parse(next);

        if (!writeAllData(data)) {
            return false;
        }

        recordSnapshots[key] = next;
        recordOriginals[key] = next;

        return true;

    }, function (success) {
        callback(success, JSON.parse(recordOriginals[key]));
    });
}

function readAllData() {
    try {
        var data = JSON.parse(
            localStorage.getItem('healthsync-data') || '{}'
        );

        return data && typeof data === 'object' && !Array.isArray(data)
            ? data
            : {};

    } catch (error) {
        return {};
    }
}

function writeAllData(data) {
    try {
        localStorage.setItem('healthsync-data', JSON.stringify(data));

        return true;

    } catch (error) {
        var notice = document.getElementById('storage-notice');

        if (!notice) {
            notice = document.createElement('p');

            notice.id = 'storage-notice';
            notice.className = 'bg-warning-container text-on-warning-container p-3';

            notice.setAttribute('role', 'alert');

            notice.textContent =
                'Browser storage is unavailable or full. Changes on this page cannot be saved. Enable browser storage or free space.';

            document.body.insertBefore(notice, document.body.firstChild);
        }

        return false;
    }
}

function loadRecords(key, defaults, stored) {
    var value = arguments.length > 2
        ? stored
        : loadData(key, defaults);

    if (value === null) {
        value = defaults;
    }

    if (!Array.isArray(value)) {
        return defaults;
    }

    var examples = {
        activities: {
            name: '',
            type: '',
            duration: 0,
            calories: 0,
            date: ''
        },

        goals: {
            title: '',
            current: 0,
            target: 1,
            unit: '',
            deadline: ''
        },

        foods: {
            meal: '',
            name: '',
            qty: '',
            cal: 0,
            pro: 0,
            carb: 0,
            fat: 0
        },

        workouts: {
            name: '',
            cat: '',
            dur: 0,
            cal: 0,
            diff: '',
            date: '',
            done: false
        }
    };

    var example = examples[key];
    var fields = Object.keys(example);

    for (var i = 0; i < value.length; i++) {
        if (!value[i] || typeof value[i] !== 'object') {
            return defaults;
        }

        for (var j = 0; j < fields.length; j++) {
            var field = fields[j];

            if (typeof value[i][field] !== typeof example[field]) {
                return defaults;
            }

            if (
                typeof value[i][field] === 'number' &&
                (!isFinite(value[i][field]) || value[i][field] < 0)
            ) {
                return defaults;
            }
        }

        if (key === 'goals' && value[i].target <= 0) {
            return defaults;
        }
    }

    return value;
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function showToast(message) {
    var toast = document.getElementById('toast');

    if (!toast) {
        return;
    }

    toast.textContent = message;
    toast.classList.remove('hidden');

    setTimeout(function () {
        toast.classList.add('hidden');
    }, 2800);
}

function signOut() {
    var dialog = document.getElementById('session-dialog');

    if (!dialog) {
        dialog = document.createElement('dialog');

        dialog.id = 'session-dialog';
        dialog.className = 'p-6 rounded-lg max-w-lg';

        dialog.setAttribute('aria-labelledby', 'session-title');

        dialog.innerHTML =
            '<h2 id="session-title" class="text-headline-md">Session ended</h2>' +
            '<p class="mt-3 text-body-md">Your health data stays saved on this device. Continue when you are ready.</p>' +
            '<button class="mt-3 px-4 py-2 rounded-DEFAULT bg-primary text-on-primary" onclick="document.getElementById(\'session-dialog\').close()">Continue to HealthSync</button>';

        document.body.appendChild(dialog);
    }

    dialog.showModal();
}

function logWorkout(workout, plans, callback) {
    var resultPlans = plans;

    lockedWrite(function () {
        var data = readAllData();

        var currentPlans = JSON.parse(
            JSON.stringify(loadRecords('workouts', plans))
        );

        var index = -1;

        for (var i = 0; i < currentPlans.length; i++) {
            if (currentPlans[i].id === workout.id) {
                index = i;
            }
        }

        if (index < 0) {
            showToast(
                'This workout changed in another tab. Reload before continuing.'
            );

            return false;
        }

        if (!currentPlans[index].done) {
            var records = loadRecords('activities', []);

            records.unshift({
                name: currentPlans[index].name,
                type: currentPlans[index].cat,
                duration: currentPlans[index].dur,
                calories: currentPlans[index].cal,
                date: today(),
                workoutId: workout.id
            });

            currentPlans[index].done = true;

            data.activities = records;
            data.workouts = currentPlans;

            if (!writeAllData(data)) {
                return false;
            }
        }

        resultPlans = currentPlans;

        return true;

    }, function (success) {
        callback(success, resultPlans);
    });
}

function downloadReport() {
    var lines = [
        'HealthSync Progress Report',
        'Generated: ' + today(),
        ''
    ];

    var ids = [
        'kpi-steps',
        'kpi-burn',
        'kpi-consistency',
        'kpi-weight'
    ];

    var names = [
        'Average steps',
        'Average calories burned',
        'Goal consistency',
        'Weight change'
    ];

    for (var i = 0; i < ids.length; i++) {
        var item = document.getElementById(ids[i]);

        if (item) {
            lines.push(names[i] + ': ' + item.textContent);
        }
    }

    lines.push('', 'Logged activities');

    var records = loadData('activities', []);

    for (var j = 0; j < records.length; j++) {
        lines.push(
            records[j].date + ' | ' +
            records[j].name + ' | ' +
            records[j].duration + ' min | ' +
            records[j].calories + ' kcal'
        );
    }

    var file = new Blob(
        [lines.join('\n')],
        { type: 'text/plain' }
    );

    var url = URL.createObjectURL(file);

    var link = document.createElement('a');

    link.href = url;
    link.download = 'healthsync-report-' + today() + '.txt';

    link.click();

    setTimeout(function () {
        URL.revokeObjectURL(url);
    }, 1000);

    showToast('Report downloaded');
}


document.addEventListener('submit', function (event) {
    var inputs = event.target.querySelectorAll('input[type="text"]');

    for (var i = 0; i < inputs.length; i++) {
        inputs[i].value = inputs[i].value.trim();
    }

    if (!event.target.checkValidity()) {
        event.preventDefault();
        event.stopImmediatePropagation();

        event.target.reportValidity();
    }

}, true);


var HS_SETTINGS_KEY = "healthsyncSettings";
var HS_FALLBACK_AVATAR = "assets/alex-morgan-avatar.jpg";


function getFallbackAvatar(gender) {
    var hair = gender === "female"
        ? '<path d="M20 38c0-14 9-24 20-24s20 10 20 24v20H20z" fill="#3b2f2a"/>'
        : '<path d="M24 34c0-10 7-18 16-18s16 8 16 18c-4-5-9-7-16-7s-12 2-16 7z" fill="#3b2f2a"/>';

    var svg =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">' +
        '<rect width="80" height="80" fill="#d7e7df"/>' +
        '<path d="M10 80c0-16 13-26 30-26s30 10 30 26z" fill="#176b52"/>' +
        (gender === "female" ? hair : '') +
        '<circle cx="40" cy="36" r="13" fill="#e8b98f"/>' +
        (gender === "female" ? '' : hair) +
        '</svg>';

    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function getAvatarForGender(gender) {
    if (gender === "male") {
        return "https://randomuser.me/api/portraits/men/1.jpg";
    }

    if (gender === "female") {
        return "https://randomuser.me/api/portraits/women/1.jpg";
    }

    return HS_FALLBACK_AVATAR;
}


function tagProfileAvatars() {
    document.querySelectorAll('img[src*="alex-morgan-avatar"]').forEach(function (img) {
        if (img.id === "settings-avatar-preview") {
            return;
        }

        img.classList.add("profile-avatar");
    });
}

function updateGlobalProfile() {
    tagProfileAvatars();


    var settings = {
        gender: "male"
    };

    try {
        var saved = localStorage.getItem(HS_SETTINGS_KEY);

        if (saved) {
            var parsed = JSON.parse(saved);

            if (parsed && typeof parsed === "object") {
                settings = Object.assign(settings, parsed);
            }
        }

    } catch (error) {
        console.error("Error loading profile settings:", error);
    }

    var avatar = getAvatarForGender(settings.gender);

    document.querySelectorAll(".profile-avatar").forEach(function (img) {
        img.onerror = function () {
            this.onerror = null;


            this.src = (
                settings.gender === "male" ||
                settings.gender === "female"
            )
                ? getFallbackAvatar(settings.gender)
                : HS_FALLBACK_AVATAR;
        };

        img.src = avatar;
    });

    if (settings.name) {
        document.querySelectorAll(".profile-name").forEach(function (element) {
            element.textContent = settings.name;
        });
    }
}


document.addEventListener("DOMContentLoaded", updateGlobalProfile);


window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
        updateGlobalProfile();
    }
});


window.addEventListener("storage", function (event) {
    if (event.key === HS_SETTINGS_KEY) {
        updateGlobalProfile();
    }
});


function updateHeaderDate() {
    var text = new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });

    document.querySelectorAll("header span").forEach(function (element) {
        if (
            element.children.length === 0 &&
            /^[A-Z][a-z]{2} \d{1,2}, \d{4}$/.test(element.textContent.trim())
        ) {
            element.textContent = text;
        }
    });
}

document.addEventListener("DOMContentLoaded", updateHeaderDate);


window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
        updateHeaderDate();
    }
});
