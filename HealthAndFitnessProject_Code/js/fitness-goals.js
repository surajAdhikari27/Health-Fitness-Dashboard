
var goals = [
    {
        title: 'Walk 10,000 steps daily',
        current: 7250,
        target: 10000,
        unit: 'steps',
        deadline: '2026-12-31'
    },
    {
        title: 'Drink 2.5 liters of water',
        current: 1.8,
        target: 2.5,
        unit: 'L',
        deadline: '2026-12-31'
    },
    {
        title: 'Exercise 5 days per week',
        current: 5,
        target: 5,
        unit: 'days',
        deadline: '2026-11-29'
    },
    {
        title: 'Sleep 8 hours daily',
        current: 7.7,
        target: 8,
        unit: 'hrs',
        deadline: '2026-12-31'
    },
    {
        title: 'Lose 3 kg over 2 months',
        current: 1.8,
        target: 3,
        unit: 'kg',
        deadline: '2027-01-15'
    }
];

var initialGoals = loadData('goals', null);
var goalsBaseline = JSON.stringify(initialGoals);

goals = loadRecords('goals', goals, initialGoals);

rememberRecords('goals', goals, goalsBaseline);

var goalFilter = 'all';


function renderGoals() {
    var grid = document.getElementById('goals-grid');

    grid.innerHTML = '';

    var activeCount = 0;
    var achievedCount = 0;

    goals.forEach(function (g, idx) {
        var pct = Math.min(
            100,
            Math.round(g.current / g.target * 100)
        );

        var isAchieved = g.current >= g.target;

        if (isAchieved) {
            achievedCount++;
        } else {
            activeCount++;
        }

        if (goalFilter === 'active' && isAchieved) {
            return;
        }

        if (goalFilter === 'achieved' && !isAchieved) {
            return;
        }

        var badge = isAchieved
            ? '<span class="px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md">Achieved</span>'
            : pct >= 70
                ? '<span class="px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md">On Track</span>'
                : '<span class="px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-md">In Progress</span>';

        var card = document.createElement('article');

        card.setAttribute('data-component-id', 'card-action');
        card.setAttribute('data-component-type', 'card');
        card.setAttribute('data-component-variant', 'action');

        card.className =
            'bg-surface border border-border-subtle rounded-lg p-6 shadow-sm flex flex-col justify-between gap-4 h-full';

        card.innerHTML = `
            <div class="flex flex-col gap-3">

                <div class="flex items-start justify-between gap-3">
                    <div>
                        <h3 class="font-title text-title-md text-on-surface">
                            ${escapeHtml(g.title)}
                        </h3>

                        <p class="font-body text-body-sm text-on-surface-muted tabular-nums mt-0.5">
                            Deadline: ${escapeHtml(g.deadline)}
                        </p>
                    </div>

                    ${badge}
                </div>

                <div class="flex items-center justify-between font-body text-body-md text-on-surface tabular-nums pt-2">
                    <span>
                        ${g.current} / ${g.target} ${escapeHtml(g.unit)}
                    </span>

                    <span class="font-label text-label-md text-primary">
                        ${pct}%
                    </span>
                </div>

                <div class="w-full h-2.5 rounded-full bg-surface-subtle overflow-hidden">
                    <div
                        class="h-full rounded-full bg-primary"
                        style="width:${pct}%">
                    </div>
                </div>

            </div>

            <footer class="flex items-center justify-between gap-2 pt-3 border-t border-border-subtle">

                <div class="flex items-center gap-1">

                    <button
                        type="button"
                        onclick="openGoalModal(${idx})"
                        class="px-2.5 py-1.5 rounded-DEFAULT text-on-surface-muted hover:bg-surface-hover font-label text-label-md">
                        Edit
                    </button>

                    <button
                        type="button"
                        onclick="deleteGoal(${idx})"
                        class="px-2.5 py-1.5 rounded-DEFAULT text-on-surface-muted hover:text-danger hover:bg-danger-container font-label text-label-md">
                        Delete
                    </button>

                </div>

                <button
                    type="button"
                    onclick="incrementGoal(${idx})"
                    class="px-3 py-1.5 rounded-DEFAULT bg-secondary text-on-secondary hover:bg-accent font-label text-label-md">
                    + Update
                </button>

            </footer>
        `;

        grid.appendChild(card);
    });

    document.getElementById('count-active').textContent = activeCount;
    document.getElementById('count-achieved').textContent = achievedCount;
}


function setGoalFilter(f, btn) {
    goalFilter = f;

    document.querySelectorAll('.goal-filter').forEach(function (el) {
        el.className =
            'goal-filter px-3 py-1.5 rounded-sm text-on-surface-muted hover:text-on-surface font-label text-label-md';
    });

    btn.className =
        'goal-filter px-3 py-1.5 rounded-sm bg-surface text-primary shadow-sm font-label text-label-md';

    renderGoals();
}


function incrementGoal(idx) {
    var g = goals[idx];

    var step = g.target >= 100
        ? Math.round(g.target * 0.1)
        : Math.max(0.1, +(g.target * 0.1).toFixed(1));

    g.current = Math.min(
        g.target,
        +(g.current + step).toFixed(1)
    );

    saveRecords('goals', goals, function (success, records) {
        goals = records;

        renderGoals();

        if (!success) {
            return;
        }

        showToast('Goal progress updated');
    });
}


function openGoalModal() {
    var idx = arguments.length > 0 && arguments[0] !== undefined
        ? arguments[0]
        : -1;

    document.getElementById('goal-edit-idx').value = idx;

    if (idx >= 0) {
        var g = goals[idx];

        document.getElementById('goal-modal-title').textContent =
            'Edit Goal';

        document.getElementById('g-title').value = g.title;
        document.getElementById('g-current').value = g.current;
        document.getElementById('g-target').value = g.target;
        document.getElementById('g-unit').value = g.unit;
        document.getElementById('g-deadline').value = g.deadline;

    } else {
        document.getElementById('goal-modal-title').textContent =
            'Add New Goal';

        document.getElementById('g-title').value = '';
        document.getElementById('g-current').value = '0';
        document.getElementById('g-target').value = '';
        document.getElementById('g-unit').value = '';
    }

    document.getElementById('goal-modal').showModal();
}



function saveGoal(e) {
    e.preventDefault();

    var idx = parseInt(
        document.getElementById('goal-edit-idx').value,
        10
    );

    var item = {
        title: document.getElementById('g-title').value.trim(),

        current: parseFloat(
            document.getElementById('g-current').value
        ),

        target: parseFloat(
            document.getElementById('g-target').value
        ),

        unit: document.getElementById('g-unit').value.trim(),

        deadline: document.getElementById('g-deadline').value
    };

    if (idx >= 0) {
        goals[idx] = item;
    } else {
        goals.unshift(item);
    }

    saveRecords('goals', goals, function (success, records) {
        goals = records;

        renderGoals();

        if (!success) {
            return;
        }

        document.getElementById('goal-modal').close();

        showToast('Goal saved');
    });
}


function deleteGoal(idx) {
    goals.splice(idx, 1);

    saveRecords('goals', goals, function (success, records) {
        goals = records;

        renderGoals();

        if (!success) {
            return;
        }

        showToast('Goal deleted');
    });
}



function showToast(msg) {
    var t = document.getElementById('toast');

    t.textContent = msg;
    t.classList.remove('hidden');

    setTimeout(function () {
        t.classList.add('hidden');
    }, 2500);
}

renderGoals();