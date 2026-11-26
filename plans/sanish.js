// Sanish's plan: one A→B→C→D rotation shared by Home (kettlebell) and Gym.
// "Next up" is the workout after the last one done, wherever it was done.
// Freestyle (walks etc.) is logged but never moves the rotation.
//
// Exercise fields: name, cue, reps [phase1, phase2, phase3], rest,
// video { id, title, channel } (a reviewed YouTube pick, or null) and
// search (backup YouTube search terms).
window.PLANS = window.PLANS || {};
window.PLANS.sanish = {
  memberId: 'sanish',
  name: 'Sanish',
  eyebrow: 'Home kettlebell + gym strength program',
  title: 'Strong at 50',
  sub: 'A 12-week, 3-days-a-week plan you can do at home with kettlebells or at Crunch / Planet Fitness. Whichever place you train, the app picks up the rotation where you left off.',
  chips: ['<b>12 weeks</b> · 3 phases', '<b>3 workouts</b> / week', '<b>40–50 min</b> per session', 'Home · Gym · Freestyle'],
  weeklyGoal: 3,
  defaultActivity: 'home',
  activities: [
    { id: 'home', label: 'Home', icon: '\u{1F3E0}', kind: 'plan', location: 'home' },
    { id: 'gym', label: 'Gym', icon: '\u{1F3CB}️', kind: 'plan', location: 'gym' },
    { id: 'freestyle', label: 'Freestyle', icon: '\u{1F6B6}', kind: 'freestyle' }
  ],
  freestyleTypes: ['Walk', 'Bike', 'Hike', 'Yard work', 'Sport / other'],
  freestyleIcon: '\u{1F6B6}',

  why: [
    'At 50 the goal is strength you can feel in daily life, joints that stay happy, and a heart that gets regular work. Three full sessions a week covers all of it without needing a rest day between every workout.',
    'The four workouts rotate A → B → C → D. Do them at home with kettlebells or at the gym with machines and dumbbells — whichever is easier that day. The app remembers where you are in the rotation either way. Walks and anything else go in Freestyle: they count, but they never skip you ahead.'
  ],

  phases: [
    { id: '1', weeks: 'Weeks 1–4', name: 'Foundation', text: 'Learn the movements, find your starting weights, and build the habit. Finish every set feeling like you had 3 more reps in you.' },
    { id: '2', weeks: 'Weeks 5–8', name: 'Build', text: 'More sets and slightly heavier weights. Leave about 2 reps in the tank on the last set.' },
    { id: '3', weeks: 'Weeks 9–12', name: 'Strength', text: 'Heavier work on the main lifts, plus a short conditioning finisher. Form still comes first, every rep.' }
  ],

  equipment: [
    { label: 'Home', text: 'Kettlebells: one moderate bell for presses and rows (most men start around 12 kg / 26 lb) and one heavier bell for swings, squats and deadlifts (around 16 kg / 35 lb). A mat. Move up a size when the top of the rep range feels easy for every set.' },
    { label: 'Gym', text: 'Machines and dumbbells that both Crunch and Planet Fitness have: leg press, leg curl, chest press, lat pulldown, cable row, cable stack, dumbbells, assisted pull-up, back extension bench, rower or bike.' }
  ],

  warmup: [
    '3 min easy marching, bike or brisk walk',
    'Cat-cow × 8 and world’s greatest stretch × 3 per side',
    'Glute bridge × 10',
    'Arm circles × 10 each way, then kettlebell halo × 5 each way (home) or band pull-apart × 15 (gym)',
    'One light warm-up set of the first exercise'
  ],
  cooldown: [
    '3–5 min easy walk',
    'Hip flexor stretch, hamstring stretch, chest doorway stretch — 30 sec each side',
    'A few slow deep breaths lying on your back'
  ],

  rotation: ['A', 'B', 'C', 'D'],
  workouts: {
    A: {
      icon: '\u{1F9B5}', name: 'Lower body', focus: 'Squat, hinge and single-leg strength',
      home: [
        { label: 'Main strength', items: [
          { name: 'Kettlebell goblet squat', cue: 'Hold the bell at your chest, sit between your heels, elbows inside the knees at the bottom.', reps: ['3×10', '4×8', '4×8 (heavier)'], rest: '75s', video: { id: "MWHIs0zxkCU", title: "How to do a Kettlebell Goblet Squat", channel: "National Academy of Sports Medicine (NASM)" }, search: 'kettlebell goblet squat form' },
          { name: 'Kettlebell Romanian deadlift', cue: 'Soft knees, push the hips back, bell slides down the thighs, flat back.', reps: ['3×10', '3×10', '4×8'], rest: '75s', video: { id: "Uc5rP5xs7qQ", title: "How to: Kettlebell Romanian Deadlift (RDL)", channel: "Of The Lion Fitness" }, search: 'kettlebell romanian deadlift form' },
          { name: 'Reverse lunge (bell at chest)', cue: 'Step back, lower the back knee gently toward the floor, push up through the front heel.', reps: ['2×8/leg', '3×8/leg', '3×10/leg'], rest: '60s', video: { id: "gWN9epxFqX8", title: "Kettlebell Goblet Reverse Lunge Exercise | Onnit Tutorial", channel: "Onnit" }, search: 'goblet reverse lunge kettlebell form' }
        ]},
        { label: 'Power + carry', items: [
          { name: 'Kettlebell two-hand swing', cue: 'It’s a hip snap, not a squat or a front raise. Bell floats to chest height, glutes squeeze hard at the top.', reps: ['3×10', '4×12', '5×15'], rest: '60s', video: { id: "LBhaLLc153A", title: "The Kettlebell Swing Technique Everyone Gets WRONG!", channel: "Squat University" }, search: 'kettlebell swing form beginner' },
          { name: 'Suitcase carry', cue: 'Bell in one hand, walk tall without leaning. Switch hands each round.', reps: ['2×30 m/side', '3×30 m/side', '3×40 m/side'], rest: '45s', video: { id: "3RKKnZhhelE", title: "How to Perform A Suitcase Carry", channel: "Champion Physical Therapy and Performance" }, search: 'kettlebell suitcase carry form' }
        ]}
      ],
      gym: [
        { label: 'Main strength', items: [
          { name: 'Leg press', cue: 'Feet hip-width in the middle of the platform, lower until your hips start to curl, don’t lock the knees.', reps: ['3×10', '4×8', '4×6 (heavier)'], rest: '90s', video: { id: "qCR9bN3G1t4", title: "How To Do A Seated Leg Press", channel: "PureGym" }, search: 'leg press machine proper form' },
          { name: 'Dumbbell Romanian deadlift', cue: 'Soft knees, hips back, dumbbells close to the legs, flat back.', reps: ['3×10', '3×10', '4×8'], rest: '75s', video: { id: "hQgFixeXdZo", title: "Dumbbell Romanian (RDL) Deadlift |TECHNIQUE for Beginners", channel: "Mike | J2FIT Strength & Conditioning" }, search: 'dumbbell romanian deadlift form' },
          { name: 'Dumbbell reverse lunge', cue: 'Step back, lower under control, drive up through the front heel.', reps: ['2×8/leg', '3×8/leg', '3×10/leg'], rest: '60s', video: { id: "sjlsISvHyZs", title: "How To: Dumbbell Reverse Lunge", channel: "ScottHermanFitness" }, search: 'dumbbell reverse lunge form' }
        ]},
        { label: 'Accessories', items: [
          { name: 'Seated leg curl', cue: 'Pad just above the heels, curl and hold a beat, lower slowly.', reps: ['2×12', '3×12', '3×10'], rest: '60s', video: { id: "t9sTSr-JYSs", title: "Beginner's Guide: Seated Leg Curl", channel: "SilverSneakers" }, search: 'seated leg curl machine form' },
          { name: 'Back extension (45° bench)', cue: 'Hinge at the hips, rise to a straight line — don’t over-arch at the top.', reps: ['2×12', '3×12', '3×12'], rest: '45s', video: { id: "H8Swl1N-uis", title: "STOP Doing Back Extensions Like This!", channel: "Squat University" }, search: '45 degree back extension proper form' }
        ]}
      ]
    },
    B: {
      icon: '\u{1F4AA}', name: 'Push', focus: 'Chest, shoulders and triceps',
      home: [
        { label: 'Main strength', items: [
          { name: 'Kettlebell floor press', cue: 'Lie on your back, upper arm rests on the floor at the bottom, press straight up. One arm at a time.', reps: ['3×8/arm', '3×10/arm', '4×8/arm'], rest: '60s', video: { id: "zGqkWqza2z8", title: "Kettlebell Floor Press | StrongFirst", channel: "StrongFirst" }, search: 'kettlebell floor press form' },
          { name: 'Half-kneeling kettlebell press', cue: 'Squeeze the glute of the down knee, ribs down, press up and slightly back so the bicep ends by your ear.', reps: ['3×6/arm', '3×8/arm', '4×8/arm'], rest: '60s', video: { id: "-YRtKyJ0t90", title: "How to Do the Half Kneeling Press | Dan John Teaches", channel: "Dan John" }, search: 'half kneeling kettlebell press form' },
          { name: 'Push-up (raise your hands if needed)', cue: 'Body in one straight line, elbows about 45° from your sides. Hands on a bench or counter makes it easier.', reps: ['3×8', '3×10', '4×12'], rest: '60s', video: { id: "Gvm5Q29UHbk", title: "How to do an Incline Push-Up", channel: "National Academy of Sports Medicine (NASM)" }, search: 'incline push up proper form' }
        ]},
        { label: 'Shoulder health + core', items: [
          { name: 'Kettlebell halo', cue: 'Light bell, circle it slowly around your head, keep ribs down.', reps: ['2×5 each way', '2×6 each way', '3×6 each way'], rest: '30s', video: { id: "jRwUtI5aIhE", title: "Kettlebell Halo | StrongFirst", channel: "StrongFirst" }, search: 'kettlebell halo form' },
          { name: 'Dead bug', cue: 'Low back pressed into the floor the whole time, move slowly.', reps: ['2×6/side', '3×8/side', '3×10/side'], rest: '30s', video: { id: "GbSC02oU3To", title: "How to Do a Dead Bug: A Guide from Physical Therapists", channel: "Hinge Health" }, search: 'dead bug exercise proper form' }
        ]}
      ],
      gym: [
        { label: 'Main strength', items: [
          { name: 'Chest press machine', cue: 'Handles at mid-chest, shoulder blades back against the pad, don’t lock out hard.', reps: ['3×10', '4×8', '4×6 (heavier)'], rest: '90s', video: { id: "n8TOta_pfr4", title: "How to Use a Chest Press Machine", channel: "LIVESTRONG" }, search: 'chest press machine proper form' },
          { name: 'Seated dumbbell shoulder press', cue: 'Back against an upright bench, press up and slightly in, lower to about ear height.', reps: ['3×10', '3×8', '4×8'], rest: '75s', video: { id: "TsduLWuhlFM", title: "How To Do A Seated Shoulder Press", channel: "PureGym" }, search: 'seated dumbbell shoulder press form' },
          { name: 'Incline dumbbell press', cue: 'Bench at a low incline, dumbbells to upper chest, press up over the shoulders.', reps: ['2×10', '3×10', '3×8'], rest: '60s', video: { id: "8iPEnn-ltC8", title: "How To: Dumbbell Incline Chest Press", channel: "ScottHermanFitness" }, search: 'incline dumbbell press form' }
        ]},
        { label: 'Accessories', items: [
          { name: 'Dumbbell lateral raise', cue: 'Light weight, lead with the elbows, stop at shoulder height.', reps: ['2×12', '3×12', '3×15'], rest: '45s', video: { id: "XPPfnSEATJA", title: "How to do a Dumbbell Lateral Raise", channel: "National Academy of Sports Medicine (NASM)" }, search: 'dumbbell lateral raise proper form' },
          { name: 'Cable triceps pushdown', cue: 'Elbows pinned at your sides, only the forearms move.', reps: ['2×12', '3×12', '3×12'], rest: '45s', video: { id: "LXkCrxn3caQ", title: "How To Do A Tricep Pushdown", channel: "PureGym" }, search: 'cable tricep pushdown form' }
        ]}
      ]
    },
    C: {
      icon: '\u{1F6A3}', name: 'Pull', focus: 'Back, rear shoulders and biceps',
      home: [
        { label: 'Main strength', items: [
          { name: 'Single-arm kettlebell row', cue: 'Free hand on a chair or bench, flat back, pull the bell to your hip pocket.', reps: ['3×10/arm', '4×10/arm', '4×8/arm (heavier)'], rest: '60s', video: { id: "l_cgMGUbFfc", title: "Kettlebell Single Arm Bench Supported Row - Intro to Kettlebell Rows", channel: "Mark Wildman" }, search: 'single arm kettlebell row form' },
          { name: 'Kettlebell deadlift', cue: 'Bell between the feet, hips back, flat back, stand up by pushing the floor away.', reps: ['3×10', '3×10', '4×8'], rest: '75s', video: { id: "hinonqqzatk", title: "How To Do a Kettlebell Deadlift | The Right Way | Well+Good", channel: "Well+Good" }, search: 'kettlebell deadlift form beginner' },
          { name: 'Kettlebell gorilla row', cue: 'Two bells, wide stance, hinge over and row one side at a time while the other bell stays on the floor.', reps: ['—', '3×6/arm', '3×8/arm'], rest: '60s', video: { id: "UsxcaALqr2c", title: "The Kettlebell Gorilla Row", channel: "Testosterone Nation" }, search: 'kettlebell gorilla row form' }
        ]},
        { label: 'Arms + carry', items: [
          { name: 'Kettlebell biceps curl', cue: 'Elbows by your sides, no swinging.', reps: ['2×10', '3×10', '3×12'], rest: '45s', video: { id: "40t3Dld3YCA", title: "Kettlebell Bicep Curl || Kettlebell Kings || Kettlebell workout series", channel: "Kettlebell Kings" }, search: 'kettlebell bicep curl form' },
          { name: 'Farmer carry', cue: 'A bell in each hand (or one heavy bell), walk tall, shoulders down and back.', reps: ['2×30 m', '3×30 m', '3×40 m'], rest: '45s', video: { id: "8OtwXwrJizk", title: "How To Do A Farmer's Walk (Farmer's Carry)", channel: "PureGym" }, search: 'kettlebell farmers carry form' }
        ]}
      ],
      gym: [
        { label: 'Main strength', items: [
          { name: 'Lat pulldown', cue: 'Pull the bar to your upper chest, elbows down and back, don’t lean far back.', reps: ['3×10', '4×8', '4×8 (heavier)'], rest: '75s', video: { id: "AOpi-p0cJkc", title: "Beginner's Guide: Lat Pulldown", channel: "SilverSneakers" }, search: 'lat pulldown proper form' },
          { name: 'Seated cable row', cue: 'Chest up, pull to the belly button, squeeze the shoulder blades together.', reps: ['3×10', '3×10', '4×8'], rest: '75s', video: { id: "lJoozxC0Rns", title: "How To Do A Seated Cable Row", channel: "PureGym" }, search: 'seated cable row proper form' },
          { name: 'Assisted pull-up machine', cue: 'Enough assistance to do every rep with control. Full hang at the bottom.', reps: ['2×6', '3×6', '3×8'], rest: '75s', video: { id: "wFj808u2HWU", title: "How To Use The Assisted Pull Up Machine", channel: "PureGym" }, search: 'assisted pull up machine form' }
        ]},
        { label: 'Accessories', items: [
          { name: 'Cable face pull', cue: 'Rope at face height, pull toward your forehead with elbows high, thumbs pointing back.', reps: ['2×12', '3×15', '3×15'], rest: '45s', video: { id: "eTCBSFlCJ_s", title: "How to do a Face Pull | Proper Form & Technique | NASM", channel: "National Academy of Sports Medicine (NASM)" }, search: 'cable face pull proper form' },
          { name: 'Dumbbell biceps curl', cue: 'Elbows by your sides, no swinging.', reps: ['2×10', '3×10', '3×12'], rest: '45s', video: { id: "av7-8igSXTs", title: "How to Do Standing Dumbbell Curls", channel: "LIVESTRONG" }, search: 'dumbbell bicep curl proper form' }
        ]}
      ]
    },
    D: {
      icon: '\u{1F525}', name: 'Full body + core', focus: 'Total-body strength, conditioning and trunk stability',
      home: [
        { label: 'Main strength', items: [
          { name: 'Goblet squat to press (thruster)', cue: 'Squat, then drive up and press the bell overhead in one smooth motion. Use your lighter bell.', reps: ['3×8', '3×10', '4×10'], rest: '75s', video: { id: "xb4nW_1Efw4", title: "Single kettlebell two handed thruster", channel: "Justin Miller" }, search: 'kettlebell thruster form' },
          { name: 'Kettlebell swing', cue: 'Same hip snap as Day A. Stop the set when the hips stop doing the work.', reps: ['3×12', '4×15', '5×15'], rest: '60s', video: { id: "LBhaLLc153A", title: "The Kettlebell Swing Technique Everyone Gets WRONG!", channel: "Squat University" }, search: 'kettlebell swing form beginner' },
          { name: 'Half Turkish get-up', cue: 'Light bell. Roll to elbow, then hand, then bridge the hips. Eyes on the bell. Reverse slowly.', reps: ['2×3/side', '3×3/side', '3×4/side'], rest: '60s', video: { id: "WradwGWo554", title: "How to do a Half Get-Up with Kettlebell", channel: "National Academy of Sports Medicine (NASM)" }, search: 'half turkish get up form' }
        ]},
        { label: 'Core', items: [
          { name: 'Side plank', cue: 'Elbow under the shoulder, hips high, body in one line. Knees down is fine.', reps: ['2×20s/side', '3×25s/side', '3×30s/side'], rest: '30s', video: { id: "XeN4pEZZJNI", title: "How To Do A Side Plank | The Right Way | Well+Good", channel: "Well+Good" }, search: 'side plank proper form' },
          { name: 'Plank', cue: 'Squeeze glutes and brace like someone is about to poke your stomach.', reps: ['2×30s', '3×30s', '3×45s'], rest: '30s', video: { id: "mwlp75MS6Rg", title: "How to do a Plank | Proper Form & Technique | NASM", channel: "National Academy of Sports Medicine (NASM)" }, search: 'plank proper form' }
        ]}
      ],
      gym: [
        { label: 'Main strength', items: [
          { name: 'Dumbbell step-up', cue: 'Whole foot on a knee-height box, drive through that heel, don’t push off the back leg.', reps: ['2×8/leg', '3×8/leg', '3×10/leg'], rest: '60s', video: { id: "DxUNi119Qzs", title: "How To Do A Dumbbell Step Up", channel: "PureGym" }, search: 'dumbbell step up proper form' },
          { name: 'Dumbbell deadlift', cue: 'Dumbbells beside your feet, hips back, flat back, stand tall.', reps: ['3×10', '3×10', '4×8'], rest: '75s', video: { id: "plb5jEO4Unw", title: "COMPOUND EXERCISES - How to do a Dumbbell Deadlift", channel: "PureGym" }, search: 'dumbbell deadlift proper form' },
          { name: 'Cable Pallof press', cue: 'Stand side-on to the cable, press the handle straight out and resist the twist.', reps: ['2×10/side', '3×10/side', '3×12/side'], rest: '45s', video: { id: "HXrLaqNIkTs", title: "How To Do A Pallof Press", channel: "PureGym" }, search: 'pallof press proper form' }
        ]},
        { label: 'Conditioning finisher', items: [
          { name: 'Rowing machine intervals', cue: 'Legs, then body, then arms. Hard but steady, not an all-out sprint. Bike is fine instead.', reps: ['5×30s on/60s easy', '6×30s on/45s easy', '8×30s on/30s easy'], rest: '—', video: { id: "4zWu1yuJ0_g", title: "Correct Rowing Machine Technique, Improve Your Rowing  | Concept2", channel: "concept2usa" }, search: 'rowing machine proper technique beginner' },
          { name: 'Farmer carry', cue: 'Heavy dumbbells, walk tall, shoulders down and back.', reps: ['2×30 m', '3×30 m', '3×40 m'], rest: '45s', video: { id: "8OtwXwrJizk", title: "How To Do A Farmer's Walk (Farmer's Carry)", channel: "PureGym" }, search: 'dumbbell farmers carry form' }
        ]}
      ]
    }
  },

  safety: [
    'If you haven’t lifted in a while, a quick check-in with your doctor before starting is a good idea.',
    'Joint pain is a stop sign; normal muscle effort isn’t. Swap any exercise that bothers a joint for the other version (home ↔ gym) or skip it that day.',
    'Two minutes of warm-up is not optional at 50. Do the whole thing.',
    'Add weight only when every set hits the top of the rep range with good form.'
  ]
};
