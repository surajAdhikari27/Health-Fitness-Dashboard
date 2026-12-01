
var activities = [
    {
        name: 'Morning Park Walk',
        type: 'Walking',
        duration: 20,
        calories: 110,
        date: '2026-11-28'
    },
    {
        name: 'Evening Strength & Core',
        type: 'Strength Training',
        duration: 30,
        calories: 210,
        date: '2026-11-28'
    },
    {
        name: 'Riverside 5K Run',
        type: 'Running',
        duration: 28,
        calories: 310,
        date: '2026-11-27'
    },
    {
        name: 'Vinyasa Recovery Flow',
        type: 'Yoga',
        duration: 40,
        calories: 145,
        date: '2026-11-26'
    },
    {
        name: 'Indoor Spin Intervals',
        type: 'Cycling',
        duration: 45,
        calories: 420,
        date: '2026-11-25'
    }
];

var initialActivities = loadData('activities', null);
var activitiesBaseline = JSON.stringify(initialActivities);

activities = loadRecords('activities', activities, initialActivities);
rememberRecords('activities', activities, activitiesBaseline);

var typeThumbs = {
    'Running': 'assets/workout-morning-park-walk.jpg',
    'Walking': 'assets/workout-morning-park-walk.jpg',
    'Strength Training': 'assets/thumbnail-strength.jpg',
    'Cycling': 'assets/thumbnail-cycling.jpg',
    'Yoga': 'assets/thumbnail-yoga.jpg',
    'Cardio': 'assets/workout-hiit-cardio.jpg'
};


function renderTable() {
    var q = (document.getElementById('activity-search').value || '').toLowerCase();

    var filtered = activities.filter(function (a) {
        return a.name.toLowerCase().includes(q) ||
            a.type.toLowerCase().includes(q);
    });

    var tbody = document.getElementById('activity-tbody');
    tbody.innerHTML = '';

    filtered.forEach(function (a) {
        var idx = activities.indexOf(a);
        var thumb = typeThumbs[a.type] || 'assets/workout-morning-park-walk.jpg';

        var tr = document.createElement('tr');

        tr.className = 'hover:bg-surface-subtle transition-colors duration-state-change';

        tr.innerHTML = `
            <td class="px-5 py-3.5">
                <div class="flex items-center gap-3">
                    <img
                        src="${thumb}"
                        alt="${escapeHtml(a.type)}"
                        class="w-10 h-10 rounded-md object-cover border border-border-subtle shrink-0"
                    >
                    <span class="font-title text-title-md text-on-surface">
                        ${escapeHtml(a.name)}
                    </span>
                </div>
            </td>

            <td class="px-5 py-3.5">
                <span class="px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md">
                    ${escapeHtml(a.type)}
                </span>
            </td>

            <td class="px-5 py-3.5 font-body text-body-md text-on-surface-muted tabular-nums">
                ${a.duration} min
            </td>

            <td class="px-5 py-3.5 font-body text-body-md text-on-surface tabular-nums">
                ${a.calories} kcal
            </td>

            <td class="px-5 py-3.5 font-body text-body-md text-on-surface-muted tabular-nums">
                ${escapeHtml(a.date)}
            </td>

            <td class="px-5 py-3.5 text-right whitespace-nowrap">
                <button
                    type="button"
                    onclick="openActivityModal(${idx})"
                    aria-label="Edit ${escapeHtml(a.name)}"
                    class="p-1.5 rounded-DEFAULT text-on-surface-muted hover:text-primary hover:bg-surface-hover"
                >
                    <span class="material-symbols-outlined text-headline-sm" aria-hidden="true">
                        edit
                    </span>
                </button>

                <button
                    type="button"
                    onclick="deleteActivity(${idx})"
                    aria-label="Delete ${escapeHtml(a.name)}"
                    class="p-1.5 rounded-DEFAULT text-on-surface-muted hover:text-danger hover:bg-danger-container"
                >
                    <span class="material-symbols-outlined text-headline-sm" aria-hidden="true">
                        delete
                    </span>
                </button>
            </td>
        `;

        tbody.appendChild(tr);
    });

    document.getElementById('activity-count').textContent =
        `${filtered.length} entries`;
}


function openActivityModal() {
    var idx = arguments.length > 0 && arguments[0] !== undefined
        ? arguments[0]
        : -1;

    document.getElementById('edit-index').value = idx;

    document.getElementById('act-steps').value =
        idx >= 0 ? (activities[idx].steps || 0) : 0;

    if (idx >= 0) {
        var a = activities[idx];

        document.getElementById('modal-title').textContent = 'Edit Activity';
        document.getElementById('act-name').value = a.name;
        document.getElementById('act-type').value = a.type;
        document.getElementById('act-duration').value = a.duration;
        document.getElementById('act-calories').value = a.calories;
        document.getElementById('act-date').value = a.date;

    } else {
        document.getElementById('modal-title').textContent = 'Add Activity';
        document.getElementById('act-name').value = '';
        document.getElementById('act-duration').value = '';
        document.getElementById('act-calories').value = '';
    }

    document.getElementById('activity-modal').showModal();
}


function saveActivity(e) {
    e.preventDefault();

    var idx = parseInt(
        document.getElementById('edit-index').value,
        10
    );

    var item = {
        name: document.getElementById('act-name').value.trim(),
        steps: Number(document.getElementById('act-steps').value) || 0,
        type: document.getElementById('act-type').value,
        duration: parseInt(document.getElementById('act-duration').value, 10),
        calories: parseInt(document.getElementById('act-calories').value, 10),
        date: document.getElementById('act-date').value
    };

    if (idx >= 0) {
        activities[idx] = item;
    } else {
        activities.unshift(item);
    }

    saveRecords('activities', activities, function (success, records) {
        activities = records;

        renderTable();

        if (!success) return;

        document.getElementById('activity-modal').close();
        showToast('Activity saved');
    });
}


function deleteActivity(idx) {
    activities.splice(idx, 1);

    saveRecords('activities', activities, function (success, records) {
        activities = records;

        renderTable();

        if (!success) return;

        showToast('Activity removed');
    });
}


function renderActivityChart(period, btn) {
    if (btn) {
        document.querySelectorAll('.period-tab').forEach(function (el) {
            el.className =
                'period-tab px-3 py-1 rounded-sm text-on-surface-muted hover:text-on-surface font-label text-label-md';
        });

        btn.className =
            'period-tab px-3 py-1 rounded-sm bg-surface text-primary shadow-sm font-label text-label-md';
    }

    var data = period === 'monthly'
        ? {
            labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7'],
            vals: [2150, 2480, 2310, 2790, 2640, 2890, 2420],
            max: 3200
        }
        : {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            vals: [490, 560, 410, 630, 520, 420, 380],
            max: 700
        };

    var bars = document.getElementById('activity-chart-bars');
    var labels = document.getElementById('activity-chart-labels');

    bars.innerHTML = '';
    labels.innerHTML = '';

    data.vals.forEach(function (v, i) {
        var h = Math.round(v / data.max * 100);

        bars.innerHTML += `
            <div class="flex flex-col items-center justify-end h-full gap-1">
                <span class="font-label text-label-sm text-on-surface-muted tabular-nums">
                    ${v}
                </span>

                <div
                    class="w-full max-w-10 rounded-t-md ${i === 5 ? 'bg-primary' : 'bg-accent'}"
                    style="height: ${h}%;">
                </div>
            </div>
        `;

        labels.innerHTML += `<span>${data.labels[i]}</span>`;
    });
}


function showToast(msg) {
    var t = document.getElementById('toast');

    t.textContent = msg;
    t.classList.remove('hidden');

    setTimeout(function () {
        return t.classList.add('hidden');
    }, 2500);
}


renderTable();
renderActivityChart('weekly');
