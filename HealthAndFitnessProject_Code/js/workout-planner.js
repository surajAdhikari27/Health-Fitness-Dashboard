

var workoutImages = {
    'Running': 'assets/workout-morning-running.jpg',
    'Strength Training': 'assets/workout-strength-training.jpg',
    'Yoga': 'assets/workout-yoga-flexibility.jpg',
    'Cycling': 'assets/workout-road-cycling.jpg',
    'Walking': 'assets/workout-morning-park-walk.jpg',
    'Cardio': 'assets/workout-hiit-cardio.jpg'
};

var workouts = [
    {
        name: 'Morning Running',
        cat: 'Running',
        dur: 35,
        cal: 340,
        diff: 'Intermediate',
        date: '2026-11-28',
        equip: 'Running Shoes',
        desc: 'Steady-pace outdoor aerobic run along a shaded park trail to build endurance and cardiovascular capacity.',
        done: false
    },
    {
        name: 'Strength Training',
        cat: 'Strength Training',
        dur: 40,
        cal: 280,
        diff: 'Intermediate',
        date: '2026-11-28',
        equip: 'Dumbbells & Bench',
        desc: 'Full-body compound dumbbell circuit targeting upper push, lower hinge, and core stability.',
        done: false
    },
    {
        name: 'Yoga & Flexibility',
        cat: 'Yoga',
        dur: 35,
        cal: 130,
        diff: 'Beginner',
        date: '2026-11-29',
        equip: 'Yoga Mat',
        desc: 'Guided mobility flow focusing on hip openers, thoracic rotation, and mindful breathing.',
        done: false
    },
    {
        name: 'Road Cycling',
        cat: 'Cycling',
        dur: 45,
        cal: 420,
        diff: 'Intermediate',
        date: '2026-11-25',
        equip: 'Road Bike & Helmet',
        desc: 'Cadence-focused outdoor ride with rolling hills to strengthen legs without joint impact.',
        done: true
    },
    {
        name: 'Morning Park Walk',
        cat: 'Walking',
        dur: 25,
        cal: 120,
        diff: 'Beginner',
        date: '2026-11-26',
        equip: 'Walking Shoes',
        desc: 'Brisk active recovery walk in fresh morning air to boost daily step count.',
        done: true
    },
    {
        name: 'HIIT Cardio Circuit',
        cat: 'Cardio',
        dur: 25,
        cal: 290,
        diff: 'Advanced',
        date: '2026-11-24',
        equip: 'Plyo Box & Mat',
        desc: 'High-intensity interval intervals pairing 40s work bursts with 20s active recovery.',
        done: true
    }
];


var initialWorkouts = loadData('workouts', null);
var workoutsBaseline = JSON.stringify(initialWorkouts);

workouts = loadRecords('workouts', workouts, initialWorkouts);

for (var workoutIndex = 0; workoutIndex < workouts.length; workoutIndex++) {
    if (!workouts[workoutIndex].id) {
        workouts[workoutIndex].id = 'sample-' + workoutIndex;
    }
}

rememberRecords('workouts', workouts, workoutsBaseline);


var activeCat = 'All';
var selectedDetailIdx = -1;


function renderWorkouts() {
    var up = document.getElementById('upcoming-grid');
    var done = document.getElementById('completed-grid');

    up.innerHTML = '';
    done.innerHTML = '';

    workouts.forEach(function (w, idx) {

        if (activeCat !== 'All' && w.cat !== activeCat) {
            return;
        }

        var img = workoutImages[w.cat] || 'assets/workout-morning-running.jpg';

        var diffBadge = w.diff === 'Advanced'
            ? 'bg-warning-container text-on-warning-container'
            : w.diff === 'Intermediate'
                ? 'bg-secondary text-on-secondary'
                : 'bg-surface-subtle text-on-surface-muted';


        var card = `
            <article
                data-component-id="card-action"
                data-component-type="card"
                data-component-variant="action"
                class="group bg-surface border border-border-subtle rounded-lg overflow-hidden shadow-sm flex flex-col justify-between h-full hover:border-primary transition-colors duration-state-change">

                <div onclick="openDetail(${idx})" class="cursor-pointer">

                    <div class="aspect-video w-full overflow-hidden bg-surface-subtle">
                        <img
                            src="${img}"
                            alt="${escapeHtml(w.name)}"
                            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter">
                    </div>

                    <div class="p-5 flex flex-col gap-2.5">

                        <div class="flex items-center justify-between gap-2">

                            <span class="font-label text-label-sm text-primary">
                                ${escapeHtml(w.cat)}
                            </span>

                            <span class="px-2.5 py-0.5 rounded-full font-label text-label-sm ${diffBadge}">
                                ${escapeHtml(w.diff)}
                            </span>

                        </div>

                        <h4 class="font-title text-title-md text-on-surface">
                            ${escapeHtml(w.name)}
                        </h4>

                        <div class="flex items-center gap-3 font-body text-body-sm text-on-surface-muted tabular-nums">

                            <span>${w.dur} min</span>
                            <span>·</span>
                            <span>${w.cal} kcal</span>
                            <span>·</span>
                            <span>${escapeHtml(w.date)}</span>

                        </div>

                    </div>
                </div>


                <footer class="px-5 py-3.5 bg-surface-subtle border-t border-border-subtle flex items-center justify-between gap-2">

                    <div class="flex items-center gap-1">

                        <button
                            type="button"
                            onclick="openWorkoutModal(${idx})"
                            class="px-2.5 py-1 rounded-DEFAULT text-on-surface-muted hover:bg-surface font-label text-label-md">
                            Edit
                        </button>

                        <button
                            type="button"
                            onclick="deleteWorkout(${idx})"
                            class="px-2.5 py-1 rounded-DEFAULT text-on-surface-muted hover:text-danger hover:bg-danger-container font-label text-label-md">
                            Delete
                        </button>

                    </div>


                    <button
                        type="button"
                        onclick="openDetail(${idx})"
                        class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-DEFAULT ${w.done ? 'bg-surface text-on-surface border border-border-subtle' : 'bg-primary text-on-primary'} font-label text-label-md hover:opacity-90">

                        <span class="material-symbols-outlined text-body-md" aria-hidden="true">
                            ${w.done ? 'visibility' : 'play_arrow'}
                        </span>

                        <span>
                            ${w.done ? 'View Details' : 'Start Workout'}
                        </span>

                    </button>

                </footer>

            </article>
        `;


        if (w.done) {
            done.innerHTML += card;
        } else {
            up.innerHTML += card;
        }

    });
}


function openDetail(idx) {
    selectedDetailIdx = idx;

    var w = workouts[idx];

    document.getElementById('wd-img').src =
        workoutImages[w.cat] || 'assets/workout-morning-running.jpg';

    document.getElementById('wd-img').alt = w.name;

    document.getElementById('wd-cat').textContent = w.cat;
    document.getElementById('wd-diff').textContent = w.diff;
    document.getElementById('wd-title').textContent = w.name;

    document.getElementById('wd-desc').textContent =
        w.desc || 'Guided HealthSync workout session tailored to your weekly fitness goals.';

    document.getElementById('wd-dur').textContent = `${w.dur} min`;
    document.getElementById('wd-cal').textContent = `${w.cal} kcal`;

    document.getElementById('wd-equip').textContent =
        w.equip || 'Bodyweight / Mat';

    document.getElementById('detail-start').textContent =
        w.done ? 'Completed' : 'Complete Workout';

    document.getElementById('detail-start').disabled = w.done;

    document.getElementById('workout-detail-modal').showModal();
}


function startSelectedWorkout() {
    if (selectedDetailIdx < 0) {
        return;
    }

    logWorkout(workouts[selectedDetailIdx], workouts, function (success, records) {

        if (!success) {
            showToast('Workout not saved. Check browser storage or reload if another tab changed it.');
            return;
        }

        workouts = records;

        rememberRecords('workouts', workouts, JSON.stringify(workouts));

        renderWorkouts();

        document.getElementById('workout-detail-modal').close();

        showToast('Workout completed and logged');

    });
}


function filterCategory(cat, btn) {
    activeCat = cat;

    document.querySelectorAll('.cat-pill').forEach(function (el) {
        el.className =
            'cat-pill px-3.5 py-1.5 rounded-full bg-surface border border-border-subtle text-on-surface-muted hover:text-on-surface font-label text-label-md';
    });

    btn.className =
        'cat-pill px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-md';

    renderWorkouts();
}


function openWorkoutModal() {
    var idx = arguments.length > 0 && arguments[0] !== undefined
        ? arguments[0]
        : -1;

    document.getElementById('w-edit-idx').value = idx;

    if (idx >= 0) {

        var w = workouts[idx];

        document.getElementById('w-modal-title').textContent = 'Edit Workout';

        document.getElementById('w-name').value = w.name;
        document.getElementById('w-cat').value = w.cat;
        document.getElementById('w-diff').value = w.diff;
        document.getElementById('w-dur').value = w.dur;
        document.getElementById('w-cal').value = w.cal;
        document.getElementById('w-date').value = w.date;

    } else {

        document.getElementById('w-modal-title').textContent = 'Schedule Workout';

        document.getElementById('w-name').value = '';
        document.getElementById('w-dur').value = '';
        document.getElementById('w-cal').value = '';

    }

    document.getElementById('workout-modal').showModal();
}


function saveWorkout(e) {
    e.preventDefault();

    var idx = parseInt(document.getElementById('w-edit-idx').value, 10);

    var item = {
        id: idx >= 0
            ? workouts[idx].id
            : 'workout-' + Date.now() + '-' + Math.random().toString(36).slice(2, 9),

        name: document.getElementById('w-name').value.trim(),
        cat: document.getElementById('w-cat').value,
        diff: document.getElementById('w-diff').value,

        dur: parseInt(document.getElementById('w-dur').value, 10),
        cal: parseInt(document.getElementById('w-cal').value, 10),

        date: document.getElementById('w-date').value,

        equip: idx >= 0
            ? workouts[idx].equip
            : 'Bodyweight / Mat',

        desc: idx >= 0
            ? workouts[idx].desc
            : 'Your custom workout plan.',

        done: idx >= 0
            ? workouts[idx].done
            : false
    };


    if (idx >= 0) {
        workouts[idx] = item;
    } else {
        workouts.unshift(item);
    }


    saveRecords('workouts', workouts, function (success, records) {

        workouts = records;

        renderWorkouts();

        if (!success) {
            return;
        }

        document.getElementById('workout-modal').close();

        showToast('Workout plan saved');

    });
}


function deleteWorkout(idx) {
    workouts.splice(idx, 1);

    saveRecords('workouts', workouts, function (success, records) {

        workouts = records;

        renderWorkouts();

        if (!success) {
            return;
        }

        showToast('Workout removed');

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


renderWorkouts();


var workoutTimerInterval = null;

var workoutTotalSeconds = 0;
var workoutRemainingMs = 0;
var workoutLastTick = 0;

var workoutRunning = false;
var workoutPaused = false;


function createWorkoutTimer() {

    if (document.getElementById('workout-timer-modal')) {
        return;
    }

    var modal = document.createElement('dialog');

    modal.id = 'workout-timer-modal';

    modal.className =
        'w-full max-w-md rounded-xl bg-surface text-on-surface p-6 shadow-xl backdrop:bg-black/50';

    modal.addEventListener('cancel', function (event) {
        event.preventDefault();
    });


    modal.innerHTML = `
        <div class="flex flex-col items-center gap-5">

            <h2 class="font-headline text-headline-md">
                Workout In Progress
            </h2>

            <p
                id="timer-workout-name"
                class="text-body-md text-on-surface-muted">
            </p>


            <div class="w-48 h-48 rounded-full border-8 border-primary flex flex-col items-center justify-center">

                <span
                    class="text-4xl font-bold tabular-nums"
                    id="workout-timer">
                    00:00
                </span>

                <span class="text-sm text-on-surface-muted">
                    Time Remaining
                </span>

            </div>


            <p
                id="timer-status"
                class="text-primary font-semibold">
                Workout Running
            </p>


            <div class="flex flex-wrap justify-center gap-3">

                <button
                    id="pause-workout-btn"
                    onclick="toggleWorkoutPause()"
                    class="px-5 py-2.5 rounded-lg bg-secondary text-on-secondary">

                    Pause

                </button>


                <button
                    onclick="finishWorkout()"
                    class="px-5 py-2.5 rounded-lg bg-primary text-on-primary">

                    Finish Workout

                </button>

            </div>


            <button
                onclick="discardWorkout()"
                class="text-danger font-semibold">

                Stop & Discard

            </button>

        </div>
    `;

    document.body.appendChild(modal);
}



function formatWorkoutTime(seconds) {

    seconds = Math.max(0, Math.floor(seconds));

    var hours = Math.floor(seconds / 3600);

    var minutes = Math.floor((seconds % 3600) / 60);

    var remainingSeconds = seconds % 60;

    var m = String(minutes).padStart(2, '0');
    var s = String(remainingSeconds).padStart(2, '0');


    if (hours > 0) {
        return String(hours).padStart(2, '0') + ':' + m + ':' + s;
    }

    return m + ':' + s;
}


function getWorkoutRemainingSeconds() {
    return Math.max(0, Math.ceil(workoutRemainingMs / 1000));
}


function getWorkoutElapsedSeconds() {
    return Math.min(
        workoutTotalSeconds,
        Math.max(0, workoutTotalSeconds - getWorkoutRemainingSeconds())
    );
}


function updateWorkoutTimer() {

    var timer = document.getElementById('workout-timer');

    if (timer) {
        timer.textContent = formatWorkoutTime(getWorkoutRemainingSeconds());
    }
}


function startSelectedWorkout() {

    if (selectedDetailIdx < 0) {
        return;
    }

    var workout = workouts[selectedDetailIdx];

    if (workout.done) {
        return;
    }

    createWorkoutTimer();


    var minutes = Number(workout.dur) > 0
        ? Number(workout.dur)
        : 1;

    workoutTotalSeconds = Math.round(minutes * 60);

    workoutRemainingMs = workoutTotalSeconds * 1000;

    workoutLastTick = Date.now();

    workoutRunning = true;
    workoutPaused = false;

    document.getElementById('timer-workout-name').textContent =
        workout.name;

    document.getElementById('timer-status').textContent =
        'Workout Running';

    document.getElementById('pause-workout-btn').textContent =
        'Pause';


    document.getElementById('workout-detail-modal').close();

    document.getElementById('workout-timer-modal').showModal();

    updateWorkoutTimer();


    clearInterval(workoutTimerInterval);


    workoutTimerInterval = setInterval(function () {

        var now = Date.now();

        if (workoutRunning && !workoutPaused) {

            workoutRemainingMs -= (now - workoutLastTick);

            if (workoutRemainingMs <= 0) {

                workoutRemainingMs = 0;

                updateWorkoutTimer();

                workoutTimeUp();

            } else {

                updateWorkoutTimer();

            }
        }

        workoutLastTick = now;

    }, 250);
}


function workoutTimeUp() {

    clearInterval(workoutTimerInterval);

    var status = document.getElementById('timer-status');

    if (status) {
        status.textContent = "Time's up! Saving workout...";
    }

    try {

        var audio = new (window.AudioContext || window.webkitAudioContext)();

        var osc = audio.createOscillator();

        osc.frequency.value = 880;

        osc.connect(audio.destination);

        osc.start();

        osc.stop(audio.currentTime + 0.4);

    } catch (error) {
    }


    finishWorkout();
}



function toggleWorkoutPause() {

    if (!workoutRunning) {
        return;
    }

    workoutPaused = !workoutPaused;

    var button = document.getElementById('pause-workout-btn');

    var status = document.getElementById('timer-status');


    if (workoutPaused) {

        button.textContent = 'Resume';

        status.textContent = 'Workout Paused';

    } else {

        workoutLastTick = Date.now();

        button.textContent = 'Pause';

        status.textContent = 'Workout Running';

    }
}



function finishWorkout() {

    if (!workoutRunning) {
        return;
    }

    var elapsedSeconds = getWorkoutElapsedSeconds();


    if (elapsedSeconds < 1) {
        showToast('Complete at least one second of workout.');
        return;
    }


    clearInterval(workoutTimerInterval);

    workoutRunning = false;
    workoutPaused = false;


    var index = selectedDetailIdx;

    var actualMinutes = Math.max(
        1,
        Math.round(elapsedSeconds / 60)
    );

    var originalWorkout = workouts[index];


    var actualCalories = Math.round(
        originalWorkout.cal *
        (actualMinutes / originalWorkout.dur)
    );


    workouts[index].dur = actualMinutes;

    workouts[index].cal = actualCalories;


    logWorkout(
        workouts[index],
        workouts,
        function (success, records) {

            if (!success) {

                workouts[index].dur = originalWorkout.dur;

                workouts[index].cal = originalWorkout.cal;

                showToast('Unable to save workout.');

                return;
            }


            workouts = records;

            rememberRecords(
                'workouts',
                workouts,
                JSON.stringify(workouts)
            );


            document.getElementById('workout-timer-modal').close();

            renderWorkouts();

            showToast(
                'Workout completed! Duration: ' +
                actualMinutes + ' minutes'
            );


            workoutRemainingMs = 0;

            workoutTotalSeconds = 0;

        }
    );
}



function discardWorkout() {

    clearInterval(workoutTimerInterval);

    workoutRunning = false;
    workoutPaused = false;

    workoutRemainingMs = 0;
    workoutTotalSeconds = 0;

    document.getElementById('workout-timer-modal').close();

    showToast('Workout session discarded.');
}