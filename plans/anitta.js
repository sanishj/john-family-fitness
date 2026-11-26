// Anitta's plan: three full-body-leaning gym workouts at Crunch Fitness,
// rotating A → B → C. Freestyle (walks, classes, etc.) is logged but never
// moves the rotation. Same exercise shape as plans/sanish.js.
window.PLANS = window.PLANS || {};
window.PLANS.anitta = {
  memberId: 'anitta',
  name: 'Anitta',
  eyebrow: 'Crunch Fitness strength program',
  title: 'Strong & Steady',
  sub: 'A 12-week, 3-days-a-week gym plan built around the machines, cables and dumbbells at Crunch. Strength training a few times a week is one of the best things you can do for energy, posture, joints and bones.',
  chips: ['<b>12 weeks</b> · 3 phases', '<b>3 workouts</b> / week', '<b>40–50 min</b> per session', 'Crunch Fitness'],
  weeklyGoal: 3,
  defaultActivity: 'gym',
  activities: [
    { id: 'gym', label: 'Gym', icon: '\u{1F3CB}️', kind: 'plan', location: 'gym' },
    { id: 'freestyle', label: 'Freestyle', icon: '\u{1F6B6}‍♀️', kind: 'freestyle', blurb: 'Walks, a group class, a bike ride, yoga — anything active.' }
  ],
  activityQuestion: 'What are you doing today?',
  freestyleTypes: ['Walk', 'Group class', 'Yoga / stretch', 'Bike', 'Sport / other'],
  freestyleIcon: '\u{1F6B6}‍♀️',

  why: [
    'Three workouts a week, each one hitting the whole body with a different emphasis: A leans on legs and glutes, B on back, shoulders and arms, C mixes everything with a short cardio finisher. That spread lets every muscle group get worked twice a week without any single session running long.',
    'Do them in order A → B → C. If a week gets busy, just pick up with whatever the app shows as next — nothing resets. Walks, classes and anything else go in Freestyle: they count toward your week but never skip you ahead.'
  ],

  phases: [
    { id: '1', weeks: 'Weeks 1–4', name: 'Foundation', text: 'Learn each machine and movement, find comfortable starting weights, and build the routine. Finish every set feeling like you could do 3 more.' },
    { id: '2', weeks: 'Weeks 5–8', name: 'Build', text: 'An extra set on the main lifts and a little more weight. Leave about 2 reps in the tank on the last set.' },
    { id: '3', weeks: 'Weeks 9–12', name: 'Strength', text: 'Heavier weights for fewer reps on the main lifts, plus a slightly longer finisher. Good form first, always.' }
  ],

  equipment: [
    { label: 'Crunch', text: 'Leg press, hip thrust or glute machine (or a bench and a dumbbell), leg curl, hip abduction machine, lat pulldown, seated cable row, chest press machine, cable stations, dumbbells and a bench, StairMaster or treadmill.' },
    { label: 'Choosing weights', text: 'Pick a weight where the last 2–3 reps of each set feel challenging but your form stays clean. When every set reaches the top of the rep range, go up one small step next time.' }
  ],

  warmup: [
    '5 min easy treadmill walk, bike or elliptical',
    'Cat-cow × 8 and world’s greatest stretch × 3 per side',
    'Glute bridge × 12 and bodyweight squat × 10',
    'Arm circles × 10 each way and band or light-cable pull-apart × 15',
    'One light warm-up set of the first exercise'
  ],
  cooldown: [
    '3–5 min easy walk',
    'Hip flexor, hamstring, glute and chest stretches — 30 sec each side',
    'A few slow deep breaths before heading out'
  ],

  rotation: ['A', 'B', 'C'],
  workouts: {
    A: {
      icon: '\u{1F351}', name: 'Legs + glutes', focus: 'Lower-body strength with a little core work',
      gym: [
        { label: 'Main strength', items: [
          { name: 'Leg press', cue: 'Feet hip-width in the middle of the platform, lower until your hips start to curl, don’t lock the knees.', reps: ['3×12', '4×10', '4×8 (heavier)'], rest: '90s', video: { id: "qCR9bN3G1t4", title: "How To Do A Seated Leg Press", channel: "PureGym" }, search: 'leg press machine proper form' },
          { name: 'Dumbbell Romanian deadlift', cue: 'Soft knees, push the hips back, dumbbells slide down close to the legs, flat back.', reps: ['3×10', '3×10', '4×8'], rest: '75s', video: { id: "hQgFixeXdZo", title: "Dumbbell Romanian (RDL) Deadlift |TECHNIQUE for Beginners", channel: "Mike | J2FIT Strength & Conditioning" }, search: 'dumbbell romanian deadlift form' },
          { name: 'Hip thrust (machine, or bench + dumbbell)', cue: 'Upper back on the pad or bench, chin tucked, drive through the heels and squeeze the glutes at the top.', reps: ['3×10', '3×12', '4×10'], rest: '75s', video: { id: "29OfN4ztW_g", title: "Dumbbell Hip Thrust (FULL TUTORIAL) - Glute Exercises for Beginners", channel: "Mike | J2FIT Strength & Conditioning" }, search: 'dumbbell hip thrust proper form' }
        ]},
        { label: 'Accessories + core', items: [
          { name: 'Seated leg curl', cue: 'Pad just above the heels, curl and hold a beat, lower slowly.', reps: ['2×12', '3×12', '3×10'], rest: '60s', video: { id: "t9sTSr-JYSs", title: "Beginner's Guide: Seated Leg Curl", channel: "SilverSneakers" }, search: 'seated leg curl machine form' },
          { name: 'Hip abduction machine', cue: 'Sit tall, push the pads out with control, slow on the way back in.', reps: ['2×15', '3×15', '3×15'], rest: '45s', video: { id: "Nw09BzZPyVs", title: "HOW TO USE THE SEATED ABDUCTION MACHINE | Coach Kelly Cues", channel: "Kelly Matthews" }, search: 'hip abduction machine proper form' },
          { name: 'Dead bug', cue: 'Low back pressed into the floor the whole time, move slowly.', reps: ['2×6/side', '3×8/side', '3×10/side'], rest: '30s', video: { id: "GbSC02oU3To", title: "How to Do a Dead Bug: A Guide from Physical Therapists", channel: "Hinge Health" }, search: 'dead bug exercise proper form' }
        ]}
      ]
    },
    B: {
      icon: '\u{1F4AA}', name: 'Upper body', focus: 'Back, chest, shoulders and arms',
      gym: [
        { label: 'Main strength', items: [
          { name: 'Lat pulldown', cue: 'Pull the bar to your upper chest, elbows down and back, don’t lean far back.', reps: ['3×10', '4×10', '4×8 (heavier)'], rest: '75s', video: { id: "AOpi-p0cJkc", title: "Beginner's Guide: Lat Pulldown", channel: "SilverSneakers" }, search: 'lat pulldown proper form' },
          { name: 'Chest press machine', cue: 'Handles at mid-chest, shoulder blades back against the pad, don’t lock out hard.', reps: ['3×10', '3×10', '4×8'], rest: '75s', video: { id: "n8TOta_pfr4", title: "How to Use a Chest Press Machine", channel: "LIVESTRONG" }, search: 'chest press machine proper form' },
          { name: 'Seated cable row', cue: 'Chest up, pull to the belly button, squeeze the shoulder blades together.', reps: ['3×10', '3×12', '4×10'], rest: '60s', video: { id: "lJoozxC0Rns", title: "How To Do A Seated Cable Row", channel: "PureGym" }, search: 'seated cable row proper form' },
          { name: 'Seated dumbbell shoulder press', cue: 'Back against an upright bench, press up and slightly in, lower to about ear height.', reps: ['2×10', '3×10', '3×8'], rest: '60s', video: { id: "TsduLWuhlFM", title: "How To Do A Seated Shoulder Press", channel: "PureGym" }, search: 'seated dumbbell shoulder press form' }
        ]},
        { label: 'Arms + shoulder health', items: [
          { name: 'Cable face pull', cue: 'Rope at face height, pull toward your forehead with elbows high, thumbs pointing back.', reps: ['2×12', '3×15', '3×15'], rest: '45s', video: { id: "eTCBSFlCJ_s", title: "How to do a Face Pull | Proper Form & Technique | NASM", channel: "National Academy of Sports Medicine (NASM)" }, search: 'cable face pull proper form' },
          { name: 'Dumbbell biceps curl', cue: 'Elbows by your sides, no swinging.', reps: ['2×10', '2×12', '3×12'], rest: '45s', video: { id: "av7-8igSXTs", title: "How to Do Standing Dumbbell Curls", channel: "LIVESTRONG" }, search: 'dumbbell bicep curl proper form' },
          { name: 'Cable triceps pushdown', cue: 'Elbows pinned at your sides, only the forearms move.', reps: ['2×12', '2×12', '3×12'], rest: '45s', video: { id: "LXkCrxn3caQ", title: "How To Do A Tricep Pushdown", channel: "PureGym" }, search: 'cable tricep pushdown form' }
        ]}
      ]
    },
    C: {
      icon: '\u{1F525}', name: 'Full body + cardio', focus: 'Whole-body strength with a short cardio finisher',
      gym: [
        { label: 'Main strength', items: [
          { name: 'Dumbbell goblet squat', cue: 'Hold one dumbbell at your chest, sit between your heels, chest up, elbows inside the knees.', reps: ['3×10', '3×10', '4×8'], rest: '75s', video: { id: "gCESNsDsbqk", title: "Goblet Squats: Proper Form & Technique", channel: "BuiltLean®" }, search: 'dumbbell goblet squat proper form' },
          { name: 'Single-arm dumbbell row', cue: 'Hand and knee on a bench, flat back, pull the dumbbell to your hip pocket.', reps: ['3×10/arm', '3×10/arm', '4×8/arm'], rest: '60s', video: { id: "ZRSGpBUVcNw", title: "How To Do Single Arm Dumbbell Rows", channel: "PureGym" }, search: 'single arm dumbbell row proper form' },
          { name: 'Dumbbell step-up', cue: 'Whole foot on a knee-height box, drive through that heel, don’t push off the back leg.', reps: ['2×8/leg', '3×8/leg', '3×10/leg'], rest: '60s', video: { id: "DxUNi119Qzs", title: "How To Do A Dumbbell Step Up", channel: "PureGym" }, search: 'dumbbell step up proper form' },
          { name: 'Incline dumbbell press', cue: 'Bench at a low incline, dumbbells to upper chest, press up over the shoulders.', reps: ['2×10', '3×10', '3×8'], rest: '60s', video: { id: "8iPEnn-ltC8", title: "How To: Dumbbell Incline Chest Press", channel: "ScottHermanFitness" }, search: 'incline dumbbell press form' }
        ]},
        { label: 'Core + cardio finisher', items: [
          { name: 'Cable woodchop (high to low)', cue: 'Arms long, rotate through the upper back and hips together, control the return.', reps: ['2×10/side', '3×10/side', '3×12/side'], rest: '45s', video: { id: "ZDt4MCvjMAA", title: "HOW TO: Cable Wood Chop", channel: "Goodlife Health Clubs" }, search: 'cable woodchop proper form' },
          { name: 'StairMaster or incline treadmill intervals', cue: 'Hard enough that talking is tough, then easy to recover. Hands light on the rails.', reps: ['6 min: 30s hard/60s easy', '8 min: 30s hard/45s easy', '10 min: 40s hard/40s easy'], rest: '—', video: { id: "SZU9Rm0sNOo", title: "HOW TO USE A STAIRMASTER | Beginner's Guide", channel: "Naomi Kong" }, search: 'stairmaster for beginners how to use' }
        ]}
      ]
    }
  },

  safety: [
    'If you haven’t lifted in a while, a quick check-in with your doctor before starting is a good idea.',
    'Joint pain is a stop sign; normal muscle effort isn’t. Swap or skip anything that bothers a joint that day.',
    'Ask a Crunch staff member to show you how to set up any machine the first time — seat height matters.',
    'Add weight only when every set hits the top of the rep range with good form.'
  ]
};
