
var settings = loadData('settings', {});

if (!settings || typeof settings !== 'object' || Array.isArray(settings)) {
    settings = {};
}
 

function setText(id, value) {
    var element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}

function savedActivities() {
    return loadRecords('activities', []);
}

function dailyTotals(date) {
    var records = savedActivities();

    var totals = {
        calories: 0,
        minutes: 0,
        steps: 0
    };

    for (var i = 0; i < records.length; i++) {
        if (records[i].date === date) {
            totals.calories += Number(records[i].calories) || 0;
            totals.minutes += Number(records[i].duration) || 0;
            totals.steps += Number(records[i].steps) || 0;
        }
    }

    return totals;
}


function renderSavedActivityChart(period, button) {
    if (button) {
        var tabs = document.querySelectorAll('.period-tab');

        for (var t = 0; t < tabs.length; t++) {
            tabs[t].className =
                'period-tab px-3 py-1 rounded-sm text-on-surface-muted font-label text-label-md';
        }

        button.className =
            'period-tab px-3 py-1 rounded-sm bg-surface text-primary shadow-sm font-label text-label-md';
    }

    var bars = document.getElementById('activity-chart-bars');
    var labels = document.getElementById('activity-chart-labels');

    bars.innerHTML = '';
    labels.innerHTML = '';

    var values = [];
    var names = [];
    var max = 1;

    for (var i = 6; i >= 0; i--) {
        var value = 0;

        if (period === 'monthly') {
            for (var j = 0; j < 4; j++) {
                value += dailyTotals(dayBefore(i * 4 + j)).calories;
            }

            names.push(dayBefore(i * 4).slice(5));

        } else {
            value = dailyTotals(dayBefore(i)).calories;

            var date = new Date();

            date.setDate(date.getDate() - i);

            names.push(
                date.toLocaleDateString('en-US', {
                    weekday: 'short'
                })
            );
        }

        values.push(value);
        max = Math.max(max, value);
    }

    for (var k = 0; k < values.length; k++) {
        bars.innerHTML +=
            '<div class="flex flex-col items-center justify-end h-full gap-1">' +
                '<span class="text-label-sm text-on-surface-muted">' +
                    values[k] +
                '</span>' +
                '<div class="w-full max-w-10 rounded-t-md bg-accent" style="height:' +
                    Math.round(values[k] / max * 85) +
                '%"></div>' +
            '</div>';

        labels.innerHTML += '<span>' + names[k] + '</span>';
    }
}

function dayBefore(days) {
    var date = new Date();

    date.setDate(date.getDate() - days);

    return date.getFullYear() + '-' +
        String(date.getMonth() + 1).padStart(2, '0') + '-' +
        String(date.getDate()).padStart(2, '0');
}


function updateDashboard() {
    var select = document.getElementById('overview-date-select');

    if (!select) {
        return;
    }

    var date = select.value === 'yesterday'
        ? dayBefore(1)
        : today();

    var totals = dailyTotals(date);
    var records = savedActivities();

    var steps = totals.steps;

    var hasRecords =
        records.length > 0 ||
        loadData('activities', null) !== null;

    if (!hasRecords) {
        steps = 7250;
        totals.calories = 420;
        totals.minutes = 45;
    }

    var stepTarget = Number(settings.steps) || 10000;
    var waterTarget = Number(settings.water) || 2.5;

    var water = Number(loadData('water-' + date, 1.8));

    if (!isFinite(water) || water < 0) {
        water = 1.8;
    }

    setText('stat-steps', Number(steps).toLocaleString());

    setText(
        'pct-steps',
        Math.round(steps / stepTarget * 100) + '% completed'
    );

    document.getElementById('ring-steps').setAttribute(
        'stroke-dashoffset',
        138.2 * (1 - Math.min(1, steps / stepTarget))
    );

    document.getElementById('stat-cals').innerHTML =
        totals.calories +
        ' <span class="font-body text-body-md text-on-surface-muted">kcal</span>';

    document.getElementById('stat-mins').innerHTML =
        totals.minutes +
        ' <span class="font-body text-body-md text-on-surface-muted">min</span>';

    document.getElementById('stat-water').innerHTML =
        water.toFixed(1) +
        ' <span class="font-body text-body-md text-on-surface-muted">L</span>';

    setText(
        'pct-water',
        Math.round(water / waterTarget * 100) + '% completed'
    );

    var waterSegments = document
        .getElementById('stat-water')
        .closest('article')
        .querySelector('.grid-cols-5')
        .children;

    for (var w = 0; w < waterSegments.length; w++) {
        waterSegments[w].className =
            'h-2.5 rounded-full ' +
            (
                water / waterTarget >= (w + 1) / 5
                    ? 'bg-primary'
                    : water / waterTarget > w / 5
                        ? 'bg-accent'
                        : 'bg-surface-subtle'
            );
    }

    setText(
        'pct-cals',
        Math.round(totals.calories / 600 * 100) + '% completed'
    );

    setText(
        'pct-mins',
        Math.round(totals.minutes / 60 * 100) + '% completed'
    );

    document.getElementById('bar-cals').style.width =
        Math.min(100, totals.calories / 600 * 100) + '%';

    document.getElementById('bar-mins').style.width =
        Math.min(100, totals.minutes / 60 * 100) + '%';

    updateOverviewDetails(
        date,
        totals,
        water,
        stepTarget,
        waterTarget
    );
}

function updateOverviewDetails(date, totals, water, stepTarget, waterTarget) {
    var records = savedActivities();

    if (loadData('activities', null) !== null) {
        var steps = [];
        var calories = [];
        var minutes = [];

        for (var i = 6; i >= 0; i--) {
            var day = dailyTotals(dayBefore(i));

            steps.push(day.steps);
            calories.push(day.calories);
            minutes.push(day.minutes);
        }

        chartData.steps.values = steps;
        chartData.calories.values = calories;
        chartData.minutes.values = minutes;

        chartData.steps.max = Math.max(
            stepTarget,
            Math.max.apply(null, steps)
        );

        chartData.calories.max = Math.max(
            750,
            Math.max.apply(null, calories)
        );

        chartData.minutes.max = Math.max(
            80,
            Math.max.apply(null, minutes)
        );

        renderChart(currentMetric);

        var list = document.querySelector('main ol');

        list.innerHTML = '';

        for (var r = 0; r < records.length; r++) {
            if (records[r].date !== date) {
                continue;
            }

            var row = document.createElement('li');

            row.className =
                'py-3 flex items-center justify-between gap-4';

            row.innerHTML =
                '<div>' +
                    '<p class="text-title-md">' +
                        escapeHtml(records[r].name) +
                    '</p>' +
                    '<p class="text-body-sm text-on-surface-muted">' +
                        Number(records[r].duration) +
                        ' minutes · ' +
                        escapeHtml(records[r].type) +
                    '</p>' +
                '</div>' +
                '<span class="text-label-md">' +
                    Number(records[r].calories) +
                    ' kcal' +
                '</span>';

            list.appendChild(row);
        }

        if (!list.children.length) {
            list.innerHTML =
                '<li class="empty-message">No activities logged for this day.</li>';
        }
    }

    var captions = document.querySelectorAll('main p, main span');
    var bmi = loadData('bmi', {});

    for (var c = 0; c < captions.length; c++) {
        var text = captions[c].textContent.trim();

        if (text === 'Current BMI' && bmi.value) {
            captions[c].nextElementSibling.textContent =
                bmi.value.toFixed(1);
        }

        if (text === 'Weight' && (bmi.weight || settings.weight)) {
            captions[c].nextElementSibling.textContent =
                (bmi.weight || settings.weight) + ' kg';
        }

        if (text === 'Goal: 10,000 steps') {
            captions[c].textContent =
                'Goal: ' + stepTarget.toLocaleString() + ' steps';
        }

        if (text === 'Goal: 2.5 liters') {
            captions[c].textContent =
                'Goal: ' + waterTarget + ' liters';
        }
    }

    var headings = document.querySelectorAll('main h2');

    for (var h = 0; h < headings.length; h++) {
        if (headings[h].textContent !== 'Fitness Goal Summary') {
            continue;
        }

        var section = headings[h].closest('section');
        var goals = loadData('goals', null);

        if (goals === null) {
            continue;
        }

        goals = loadRecords('goals', []);

        var container = section.querySelector('.flex.flex-col.gap-5');

        if (container === section) {
            container = section.querySelector('div.flex.flex-col.gap-5');
        }

        container.innerHTML = '';

        var totalPct = 0;

        for (var g = 0; g < goals.length; g++) {
            totalPct += Math.min(
                100,
                Math.round(goals[g].current / goals[g].target * 100)
            );
        }

        for (var k = 0; k < goals.length; k++) {
            var goal = goals[k];

            var pct = Math.min(
                100,
                Math.round(goal.current / goal.target * 100)
            );

            var card = document.createElement('div');

            card.className =
                'p-4 rounded-md bg-surface-subtle border border-border-subtle flex flex-col gap-2.5';

            card.innerHTML =
                '<div class="flex items-center justify-between gap-2">' +
                    '<span class="font-title text-title-md">' +
                        escapeHtml(goal.title) +
                    '</span>' +
                    '<span class="text-label-md text-primary tabular-nums">' +
                        Number(goal.current) +
                        ' / ' +
                        Number(goal.target) +
                        ' ' +
                        escapeHtml(goal.unit) +
                        ' (' + pct + '%)' +
                    '</span>' +
                '</div>' +
                '<div class="w-full h-2.5 rounded-full bg-surface overflow-hidden">' +
                    '<div class="h-full rounded-full bg-primary" style="width:' +
                        pct +
                    '%"></div>' +
                '</div>';

            container.appendChild(card);
        }

        if (!goals.length) {
            container.innerHTML =
                '<p class="empty-message">No saved goals. Add a goal to get started.</p>';
        }

        section.querySelector('.pt-3 .rounded-full').textContent =
            (goals.length ? Math.round(totalPct / goals.length) : 0) +
            '% completed';
    }
}   

function saveSettings(event) {
    event.preventDefault();

    var fields = [
        'name',
        'email',
        'age',
        'height',
        'weight',
        'steps',
        'cal',
        'water',
        'sleep'
    ];

    var result = {};

    for (var i = 0; i < fields.length; i++) {
        result[fields[i]] = document
            .getElementById('s-' + fields[i])
            .value
            .trim();
    }

    var boxes = document.querySelectorAll(
        '#settings-form input[type="checkbox"]'
    );

    result.notifications = [];

    for (var j = 0; j < boxes.length; j++) {
        result.notifications.push(boxes[j].checked);
    }

    storeData('settings', result, function (success) {
        if (!success) {
            return;
        }

        settings = result;

        updateProfile();

        showToast('Settings saved successfully');
    });
}

function resetSettings() {
    document.getElementById('settings-form').reset();

    showToast('Default values restored. Save Changes to keep them.');
}

function updateProfile() {
    if (!settings.name) {
        return;
    }

    var names = document.querySelectorAll('[data-profile-name]');

    for (var i = 0; i < names.length; i++) {
        names[i].textContent = settings.name;
    }

    var firstNames = document.querySelectorAll(
        '[data-profile-first-name]'
    );

    for (var j = 0; j < firstNames.length; j++) {
        firstNames[j].textContent = settings.name.split(' ')[0];
    }

    var heading = document.querySelector('[data-profile-greeting]');

    if (heading) {
        heading.textContent =
            'Good morning, ' + settings.name.split(' ')[0] + '!';
    }
}

var calorieIntake = document.getElementById('cal-intake');

if (calorieIntake) {
    calorieIntake.nextElementSibling.textContent =
        '/ ' +
        (Number(settings.cal) || 2200).toLocaleString() +
        ' kcal target';
}

function tagProfileElements() {
    var textNodes = document.querySelectorAll('span, p');

    for (var i = 0; i < textNodes.length; i++) {
        if (textNodes[i].textContent.trim() === 'Alex Morgan') {
            textNodes[i].setAttribute('data-profile-name', '');
        }

        if (textNodes[i].textContent.trim() === 'Alex') {
            textNodes[i].setAttribute('data-profile-first-name', '');
        }
    }

    var heading = document.querySelector('main h1');

    if (heading && heading.textContent.indexOf('Alex') !== -1) {
        heading.setAttribute('data-profile-greeting', '');
    }
}


function setupSearch() {
    var input = document.querySelector(
        'input[aria-label="Search HealthSync"]'
    );

    if (!input) {
        return;
    }

    var names = [
        'Overview',
        'Activity Tracker',
        'Fitness Goals',
        'BMI Calculator',
        'Nutrition Tracker',
        'Workout Planner',
        'Progress Reports',
        'Settings'
    ];

    var pages = [
        'index',
        'activity-tracker',
        'fitness-goals',
        'bmi-calculator',
        'nutrition-tracker',
        'workout-planner',
        'progress-reports',
        'settings'
    ];

    var results = document.createElement('div');

    results.className = 'search-results hidden';
    results.setAttribute('aria-label', 'Search results');

    input.parentNode.appendChild(results);

    input.addEventListener('input', function () {
        results.innerHTML = '';

        var query = input.value.trim().toLowerCase();

        results.classList.toggle('hidden', !query);

        if (!query) {
            return;
        }

        for (var i = 0; i < names.length; i++) {
            if (names[i].toLowerCase().indexOf(query) !== -1) {
                var link = document.createElement('a');

                link.href = pages[i] + '.html';
                link.textContent = names[i];

                results.appendChild(link);
            }
        }

        if (!results.children.length) {
            results.textContent = 'No matching pages.';
        }
    });

    input.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' && results.querySelector('a')) {
            location.href = results.querySelector('a').href;
        }

        if (event.key === 'Escape') {
            results.classList.add('hidden');
        }
    });
}


function refreshReports(range) {
    var goals = loadRecords('goals', []);
    var achieved = 0;

    for (var g = 0; g < goals.length; g++) {
        if (goals[g].current >= goals[g].target) {
            achieved++;
        }
    }

    if (loadData('goals', null) !== null) {
        var percentage = goals.length
            ? Math.round(achieved / goals.length * 100)
            : 0;

        setText('report-goal-percent', percentage + '%');
        setText('report-goal-done', achieved + ' Goals');
        setText('report-goal-active', (goals.length - achieved) + ' Goals');

        document.getElementById('report-goal-ring').setAttribute(
            'stroke-dasharray',
            (percentage / 100 * 302) + ' 302'
        );
    }

    var records = savedActivities();

    if (loadData('activities', null) === null) {
        return;
    }

    var days = range === '3m'
        ? 90
        : range === '30d'
            ? 30
            : 7;

    var total = 0;
    var steps = 0;
    var activeDays = {};

    for (var i = 0; i < records.length; i++) {
        if (
            records[i].date >= dayBefore(days - 1) &&
            records[i].date <= today()
        ) {
            total += Number(records[i].calories) || 0;
            steps += Number(records[i].steps) || 0;

            activeDays[records[i].date] = true;
        }
    }

    setText(
        'kpi-steps',
        Math.round(steps / days).toLocaleString()
    );

    setText(
        'kpi-burn',
        Math.round(total / days) + ' kcal'
    );

    setText(
        'kpi-consistency',
        Math.round(Object.keys(activeDays).length / days * 100) + '%'
    );

    var bmi = loadData('bmi', null);

    setText(
        'kpi-weight',
        bmi && settings.weight
            ? (bmi.weight - Number(settings.weight)).toFixed(1) + ' kg'
            : '—'
    );

    var bars = document.getElementById('report-bars');

    if (!bars) {
        return;
    }

    bars.innerHTML = '';

    for (var j = 6; j >= 0; j--) {
        var value = dailyTotals(dayBefore(j)).calories;

        var column = document.createElement('div');

        column.className =
            'flex flex-col items-center justify-end h-full gap-1';

        column.innerHTML =
            '<span class="text-label-sm">' +
                value +
            '</span>' +
            '<div class="bg-accent w-full max-w-10 rounded-t-md" style="height:' +
                Math.min(100, value / 700 * 100) +
            '%"></div>';

        bars.appendChild(column);
    }
}


var dateFields = document.querySelectorAll('input[type="date"]');

for (var d = 0; d < dateFields.length; d++) {
    if (dateFields[d].id !== 'g-deadline') {
        dateFields[d].value = today();
    }
}


var form = document.getElementById('settings-form');

if (form) {
    for (var field in settings) {
        var control = document.getElementById('s-' + field);

        if (control) {
            control.value = settings[field];
        }
    }

    var notificationBoxes = form.querySelectorAll(
        'input[type="checkbox"]'
    );

    if (Array.isArray(settings.notifications)) {
        for (var n = 0; n < notificationBoxes.length; n++) {
            notificationBoxes[n].checked =
                !!settings.notifications[n];
        }
    }
}


if (document.getElementById('bmi-height')) {
    var lastBmi = loadData('bmi', {});

    document.getElementById('bmi-height').value =
        lastBmi.height || settings.height || 178;

    document.getElementById('bmi-weight').value =
        lastBmi.weight || settings.weight || 71.5;

    document.getElementById('bmi-age').value =
        settings.age || 29;

    if (lastBmi.value) {
        calculateBmi({
            preventDefault: function () {}
        });
    }
}


var dateSelect = document.getElementById('overview-date-select');

if (dateSelect) {
    dateSelect.options[0].textContent =
        'Today · ' +
        new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });

    dateSelect.options[1].textContent =
        'Yesterday · ' + dayBefore(1);

    dateSelect.onchange = updateDashboard;

    var waterButton = document.querySelector(
        'button[onclick="addWater()"]'
    );

    waterButton.onclick = function () {
        if (dateSelect.value !== 'today') {
            showToast('Select Today to log water.');
            return;
        }

        lockedWrite(function () {
            var data = readAllData();

            var key = 'water-' + today();

            var water = Number(
                data[key] === undefined ? 1.8 : data[key]
            ) + 0.25;

            data[key] = Math.round(water * 100) / 100;

            return writeAllData(data);

        }, function (success) {
            if (!success) {
                return;
            }

            updateDashboard();

            showToast('Added 250 ml water');
        });
    };

    updateDashboard();

    var labels = document
        .getElementById('weekly-chart')
        .nextElementSibling;

    if (labels && loadData('activities', null) !== null) {
        for (var l = 0; l < labels.children.length; l++) {
            var labelDate = new Date();

            labelDate.setDate(labelDate.getDate() - (6 - l));

            labels.children[l].textContent =
                labelDate.toLocaleDateString('en-US', {
                    weekday: 'short'
                });
        }
    }
}


if (document.getElementById('activity-chart-bars')) {
    renderActivityChart = renderSavedActivityChart;

    renderSavedActivityChart('weekly');

    var originalRenderTable = renderTable;

    renderTable = function () {
        originalRenderTable();

        updateActivitySummary();

        var active = document.querySelector('.period-tab.bg-surface');

        renderSavedActivityChart(
            active && active.textContent === 'Monthly'
                ? 'monthly'
                : 'weekly'
        );
    };

    updateActivitySummary();
}

function updateActivitySummary() {
    var totals = dailyTotals(today());

    setText('total-cals-stat', totals.calories + ' kcal');
    setText('total-mins-stat', totals.minutes + ' min');
    setText('activity-steps', totals.steps.toLocaleString());

    setText(
        'activity-distance',
        (totals.steps * 0.00075).toFixed(1) + ' km'
    );

    var steps = document.getElementById('activity-steps');

    steps.nextElementSibling.textContent =
        Math.round(
            totals.steps / (Number(settings.steps) || 10000) * 100
        ) + '% of daily goal';

    document.getElementById('activity-distance').nextElementSibling.textContent =
        'Estimated from logged steps';

    document.getElementById('total-cals-stat').nextElementSibling.textContent =
        'Logged today';

    document.getElementById('total-mins-stat').nextElementSibling.textContent =
        Math.round(totals.minutes / 60 * 100) + '% of 60 min goal';
}


if (document.getElementById('kpi-steps')) {
    var rangeButtons = document.querySelectorAll('.range-btn');

    for (var r = 0; r < rangeButtons.length; r++) {
        rangeButtons[r].addEventListener('click', function () {
            var range =
                this.textContent.indexOf('30') !== -1
                    ? '30d'
                    : this.textContent.indexOf('3 months') !== -1
                        ? '3m'
                        : '7d';

            refreshReports(range);
        });
    }

    refreshReports('7d');
}


var emptyGrids = [
    'activity-tbody',
    'goals-grid',
    'upcoming-grid',
    'completed-grid'
];

for (var g = 0; g < emptyGrids.length; g++) {
    var grid = document.getElementById(emptyGrids[g]);

    if (
        grid &&
        !grid.children.length &&
        grid.tagName !== 'TBODY'
    ) {
        grid.innerHTML =
            '<p class="empty-message">No entries yet. Add one to get started.</p>';
    }
}


document.addEventListener('click', function (event) {
    var menus = [
        'notif-menu',
        'profile-menu'
    ];

    for (var i = 0; i < menus.length; i++) {
        var menu = document.getElementById(menus[i]);

        if (menu && !menu.parentNode.contains(event.target)) {
            menu.classList.add('hidden');
        }
    }
});

document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') {
        return;
    }

    var menus = [
        'notif-menu',
        'profile-menu'
    ];

    for (var i = 0; i < menus.length; i++) {
        var menu = document.getElementById(menus[i]);

        if (menu) {
            menu.classList.add('hidden');
        }
    }
});


tagProfileElements();
updateProfile();
setupSearch();


var notificationMenu = document.getElementById('notif-menu');

if (notificationMenu) {

    function markNotificationsRead() {
        notificationMenu.querySelector('ul').textContent =
            'All caught up. No unread notifications.';

        var dot = document.querySelector(
            'button[aria-label="Notifications"] .absolute'
        );

        if (dot) {
            dot.classList.add('hidden');
        }
    }

    notificationMenu.querySelector('button').onclick = function () {
        storeData('notifications-read', true, function (success) {
            if (!success) {
                return;
            }

            markNotificationsRead();

            showToast('All notifications marked read');
        });
    };

    if (loadData('notifications-read', false)) {
        markNotificationsRead();
    }
}