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
  eyebrow: 'One-kettlebell home + gym machine program',
  title: 'Strong at 50',
  sub: 'A 12-week, 3-days-a-week plan you can do at home with one 12 kg kettlebell or on the machines at Crunch / Planet Fitness. Whichever place you train, the app picks up the rotation where you left off.',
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
    'The four workouts rotate A → B → C → D. Do them at home with your kettlebell or at the gym on machines and cables — whichever is easier that day. The app remembers where you are in the rotation either way. Walks and anything else go in Freestyle: they count, but they never skip you ahead.'
  ],

  phases: [
    { id: '1', weeks: 'Weeks 1–4', name: 'Foundation', text: 'Learn the movements, find your starting weights, and build the habit. Finish every set feeling like you had 3 more reps in you.' },
    { id: '2', weeks: 'Weeks 5–8', name: 'Build', text: 'More sets and slightly heavier weights. Leave about 2 reps in the tank on the last set.' },
    { id: '3', weeks: 'Weeks 9–12', name: 'Strength', text: 'Heavier work on the main lifts, plus a short conditioning finisher. Form still comes first, every rep.' }
  ],

  equipment: [
    { label: 'Home', text: 'One 12 kg (26 lb) kettlebell and a mat — that’s all this plan needs. Because the bell stays the same, you progress with more reps, slower lowering (3 seconds down), pauses, and single-leg or single-arm versions. When the top of every rep range feels easy, a 16 kg bell would be the next buy for swings and squats.' },
    { label: 'Gym', text: 'Machines and cables only, all found at both Crunch and Planet Fitness: leg press, Smith machine, leg extension, leg curl, back extension bench, chest press, incline chest press, shoulder press, lat pulldown, seated cable row, assisted pull-up, cable stations, rower or bike.' }
  ],

  warmup: [
    '3 min easy marching, bike or brisk walk',
    'Cat-cow × 8 and world’s greatest stretch × 3 per side',
    'Glute bridge × 10',
    'Arm circles × 10 each way, then kettlebell halo × 5 each way (home) or light cable pull-apart × 15 (gym)',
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
          { name: 'Kettlebell goblet squat (slow lower)', cue: 'Hold the bell at your chest, take 3 seconds to sit between your heels, pause 1 second at the bottom, stand up strong.', reps: ['3×12', '3×15', '4×15 (3-sec lower + pause)'], rest: '60s', video: { id: "MWHIs0zxkCU", title: "How to do a Kettlebell Goblet Squat", channel: "National Academy of Sports Medicine (NASM)" }, search: 'kettlebell goblet squat form' },
          { name: 'Single-leg kettlebell Romanian deadlift', cue: 'Bell in the hand opposite the standing leg. Soft knee, hinge forward as the back leg rises, hips square. Touch a wall for balance at first.', reps: ['3×8/leg', '3×10/leg', '4×10/leg'], rest: '60s', video: { id: "b9bHy3ojQWA", title: "One Kettlebell Single Leg Deadlift", channel: "Purple Patch Fitness" }, search: 'single leg kettlebell romanian deadlift form' },
          { name: 'Reverse lunge (bell at chest)', cue: 'Step back, lower the back knee gently toward the floor, push up through the front heel.', reps: ['2×10/leg', '3×10/leg', '3×12/leg (slow lower)'], rest: '60s', video: { id: "gWN9epxFqX8", title: "Kettlebell Goblet Reverse Lunge Exercise | Onnit Tutorial", channel: "Onnit" }, search: 'goblet reverse lunge kettlebell form' }
        ]},
        { label: 'Power + carry', items: [
          { name: 'Kettlebell two-hand swing', cue: 'It’s a hip snap, not a squat or a front raise. Bell floats to chest height, glutes squeeze hard at the top.', reps: ['3×15', '4×20', '5×20'], rest: '60s', video: { id: "LBhaLLc153A", title: "The Kettlebell Swing Technique Everyone Gets WRONG!", channel: "Squat University" }, search: 'kettlebell swing form beginner' },
          { name: 'Suitcase carry', cue: 'Bell in one hand, walk tall without leaning. Switch hands each round.', reps: ['2×30 m/side', '3×40 m/side', '3×50 m/side'], rest: '45s', video: { id: "3RKKnZhhelE", title: "How to Perform A Suitcase Carry", channel: "Champion Physical Therapy and Performance" }, search: 'kettlebell suitcase carry form' }
        ]}
      ],
      gym: [
        { label: 'Main strength', items: [
          { name: 'Leg press', cue: 'Feet hip-width in the middle of the platform, lower until your hips start to curl, don’t lock the knees.', reps: ['3×10', '4×8', '4×6 (heavier)'], rest: '90s', video: { id: "qCR9bN3G1t4", title: "How To Do A Seated Leg Press", channel: "PureGym" }, search: 'leg press machine proper form' },
          { name: 'Smith machine Romanian deadlift', cue: 'Bar against the thighs, soft knees, push the hips back until you feel the hamstrings, flat back, stand tall.', reps: ['3×10', '3×10', '4×8'], rest: '75s', video: { id: "NBR6tozmx2I", title: "Smith Machine Romanian Deadlift", channel: "Avid Fitness" }, search: 'smith machine romanian deadlift form' },
          { name: 'Leg extension', cue: 'Knee lined up with the machine’s pivot, lift to almost straight, lower slowly.', reps: ['2×12', '3×12', '3×10'], rest: '60s', video: { id: "swZQC689o9U", title: "How to Use Leg Extension Machine for Best Results", channel: "David Duncan" }, search: 'leg extension machine proper form' }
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
          { name: 'Kettlebell floor press', cue: 'Lie on your back, upper arm rests on the floor at the bottom, press straight up. One arm at a time.', reps: ['3×10/arm', '3×12/arm', '4×12/arm (pause at bottom)'], rest: '60s', video: { id: "zGqkWqza2z8", title: "Kettlebell Floor Press | StrongFirst", channel: "StrongFirst" }, search: 'kettlebell floor press form' },
          { name: 'Half-kneeling kettlebell press', cue: 'Squeeze the glute of the down knee, ribs down, press up and slightly back so the bicep ends by your ear.', reps: ['3×6/arm', '3×8/arm', '4×8/arm'], rest: '60s', video: { id: "-YRtKyJ0t90", title: "How to Do the Half Kneeling Press | Dan John Teaches", channel: "Dan John" }, search: 'half kneeling kettlebell press form' },
          { name: 'Push-up (floor, or hands on a counter)', cue: 'Body in one straight line, elbows about 45° from your sides. Hands on a kitchen counter or wall makes it easier.', reps: ['3×8', '3×10', '4×12'], rest: '60s', video: { id: "Gvm5Q29UHbk", title: "How to do an Incline Push-Up", channel: "National Academy of Sports Medicine (NASM)" }, search: 'incline push up proper form' }
        ]},
        { label: 'Shoulder health + core', items: [
          { name: 'Kettlebell halo', cue: 'Circle the bell slowly around your head, keep ribs down.', reps: ['2×5 each way', '2×6 each way', '3×6 each way'], rest: '30s', video: { id: "jRwUtI5aIhE", title: "Kettlebell Halo | StrongFirst", channel: "StrongFirst" }, search: 'kettlebell halo form' },
          { name: 'Dead bug', cue: 'Low back pressed into the floor the whole time, move slowly.', reps: ['2×6/side', '3×8/side', '3×10/side'], rest: '30s', video: { id: "GbSC02oU3To", title: "How to Do a Dead Bug: A Guide from Physical Therapists", channel: "Hinge Health" }, search: 'dead bug exercise proper form' }
        ]}
      ],
      gym: [
        { label: 'Main strength', items: [
          { name: 'Chest press machine', cue: 'Handles at mid-chest, shoulder blades back against the pad, don’t lock out hard.', reps: ['3×10', '4×8', '4×6 (heavier)'], rest: '90s', video: { id: "n8TOta_pfr4", title: "How to Use a Chest Press Machine", channel: "LIVESTRONG" }, search: 'chest press machine proper form' },
          { name: 'Shoulder press machine', cue: 'Seat so the handles start at about chin height, back flat on the pad, press up without locking out.', reps: ['3×10', '3×8', '4×8'], rest: '75s', video: { id: "GcY6TZxfS0k", title: "How To Use The Shoulder Press Machine", channel: "PureGym" }, search: 'shoulder press machine proper form' },
          { name: 'Incline chest press machine', cue: 'Handles at upper-chest height, press up and out, control the way back.', reps: ['2×10', '3×10', '3×8'], rest: '60s', video: { id: "VesHgJR14E8", title: "INCLINE CHEST PRESS | Exercise Form Guide", channel: "Max Euceda" }, search: 'incline chest press machine form' }
        ]},
        { label: 'Accessories', items: [
          { name: 'Cable lateral raise', cue: 'Light weight, handle across your body, lead with the elbow, stop at shoulder height.', reps: ['2×12/side', '3×12/side', '3×15/side'], rest: '45s', video: { id: "Z5FA9aq3L6A", title: "How To Do Cable Lateral Raises", channel: "PureGym" }, search: 'cable lateral raise proper form' },
          { name: 'Cable triceps pushdown', cue: 'Elbows pinned at your sides, only the forearms move.', reps: ['2×12', '3×12', '3×12'], rest: '45s', video: { id: "LXkCrxn3caQ", title: "How To Do A Tricep Pushdown", channel: "PureGym" }, search: 'cable tricep pushdown form' }
        ]}
      ]
    },
    C: {
      icon: '\u{1F6A3}', name: 'Pull', focus: 'Back, rear shoulders and biceps',
      home: [
        { label: 'Main strength', items: [
          { name: 'Staggered-stance kettlebell row', cue: 'One foot forward, free hand on that thigh, flat back. Pull the bell to your hip pocket and pause 1 second.', reps: ['3×10/arm', '3×12/arm', '4×12/arm (pause at top)'], rest: '60s', video: { id: "iTCajlaHO6c", title: "Staggered Stance Kettlebell Row", channel: "Uptown Movement" }, search: 'kettlebell bent over row staggered stance' },
          { name: 'Kettlebell floor pullover', cue: 'Lie on your back holding the bell by the horns over your chest. Lower it behind your head with slightly bent arms, then pull it back over your chest.', reps: ['2×10', '3×10', '3×12'], rest: '45s', video: { id: "49AFHKEB-I4", title: "Kettlebell Lying Lat Pull Over || Kettlebell Kings || Kettlebell workout series", channel: "Kettlebell Kings" }, search: 'kettlebell pullover floor form' },
          { name: 'Prone Y-T-W (no weight)', cue: 'Lie face-down on the floor. Lift your arms into a Y, then a T, then a W — squeeze the shoulder blades each time.', reps: ['2×6 each', '2×8 each', '3×8 each'], rest: '30s', video: { id: "QdGTI4Lshg4", title: "Prone Y T W", channel: "The Active Life" }, search: 'prone y t w raise floor' }
        ]},
        { label: 'Arms + carry', items: [
          { name: 'Kettlebell biceps curl', cue: 'Hold the bell by the horns or one arm at a time. Elbows by your sides, no swinging.', reps: ['2×12', '3×12', '3×15'], rest: '45s', video: { id: "40t3Dld3YCA", title: "Kettlebell Bicep Curl || Kettlebell Kings || Kettlebell workout series", channel: "Kettlebell Kings" }, search: 'kettlebell bicep curl form' },
          { name: 'Suitcase carry', cue: 'Bell in one hand, walk tall without leaning. Switch hands each round.', reps: ['2×30 m/side', '3×40 m/side', '3×50 m/side'], rest: '45s', video: { id: "3RKKnZhhelE", title: "How to Perform A Suitcase Carry", channel: "Champion Physical Therapy and Performance" }, search: 'kettlebell suitcase carry form' }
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
          { name: 'Cable biceps curl', cue: 'Straight bar or rope on the low pulley, elbows by your sides, no leaning back.', reps: ['2×12', '3×12', '3×12'], rest: '45s', video: { id: "NFzTWp2qpiE", title: "How To Do Cable Bicep Curls - Full Video Tutorial and Step-by-Step Guide", channel: "Fit Father Project - Fitness For Busy Fathers" }, search: 'cable bicep curl proper form' }
        ]}
      ]
    },
    D: {
      icon: '\u{1F525}', name: 'Full body + core', focus: 'Total-body strength, conditioning and trunk stability',
      home: [
        { label: 'Main strength', items: [
          { name: 'Goblet squat to press (thruster)', cue: 'Squat, then drive up and press the bell overhead in one smooth motion.', reps: ['3×10', '3×12', '4×12'], rest: '60s', video: { id: "xb4nW_1Efw4", title: "Single kettlebell two handed thruster", channel: "Justin Miller" }, search: 'kettlebell thruster form' },
          { name: 'Kettlebell swing', cue: 'Same hip snap as Day A. Stop the set when the hips stop doing the work.', reps: ['3×15', '4×20', '5×20'], rest: '60s', video: { id: "LBhaLLc153A", title: "The Kettlebell Swing Technique Everyone Gets WRONG!", channel: "Squat University" }, search: 'kettlebell swing form beginner' },
          { name: 'Half Turkish get-up', cue: 'Roll to elbow, then hand, then bridge the hips. Eyes on the bell. Reverse slowly.', reps: ['2×3/side', '3×3/side', '3×4/side'], rest: '60s', video: { id: "WradwGWo554", title: "How to do a Half Get-Up with Kettlebell", channel: "National Academy of Sports Medicine (NASM)" }, search: 'half turkish get up form' }
        ]},
        { label: 'Core', items: [
          { name: 'Side plank', cue: 'Elbow under the shoulder, hips high, body in one line. Knees down is fine.', reps: ['2×20s/side', '3×25s/side', '3×30s/side'], rest: '30s', video: { id: "XeN4pEZZJNI", title: "How To Do A Side Plank | The Right Way | Well+Good", channel: "Well+Good" }, search: 'side plank proper form' },
          { name: 'Plank', cue: 'Squeeze glutes and brace like someone is about to poke your stomach.', reps: ['2×30s', '3×30s', '3×45s'], rest: '30s', video: { id: "mwlp75MS6Rg", title: "How to do a Plank | Proper Form & Technique | NASM", channel: "National Academy of Sports Medicine (NASM)" }, search: 'plank proper form' }
        ]}
      ],
      gym: [
        { label: 'Main strength', items: [
          { name: 'Smith machine squat', cue: 'Feet slightly in front of the bar, sit down between your heels to a comfortable depth, drive up through the whole foot.', reps: ['3×10', '4×8', '4×8 (heavier)'], rest: '90s', video: { id: "AHnX-aimA4E", title: "How To: Smith Machine- Squat", channel: "ScottHermanFitness" }, search: 'smith machine squat proper form' },
          { name: 'Cable pull-through', cue: 'Rope on the low pulley between your legs, face away, hinge the hips back, then squeeze the glutes to stand tall.', reps: ['3×12', '3×12', '4×10'], rest: '60s', video: { id: "IU-ERkjTKXA", title: "How to properly perform cable pull through", channel: "Mia Dales" }, search: 'cable pull through proper form' },
          { name: 'Cable Pallof press', cue: 'Stand side-on to the cable, press the handle straight out and resist the twist.', reps: ['2×10/side', '3×10/side', '3×12/side'], rest: '45s', video: { id: "HXrLaqNIkTs", title: "How To Do A Pallof Press", channel: "PureGym" }, search: 'pallof press proper form' }
        ]},
        { label: 'Core + conditioning finisher', items: [
          { name: 'Cable woodchop (high to low)', cue: 'Arms long, rotate through the upper back and hips together, control the return.', reps: ['2×10/side', '3×10/side', '3×12/side'], rest: '45s', video: { id: "ZDt4MCvjMAA", title: "HOW TO: Cable Wood Chop", channel: "Goodlife Health Clubs" }, search: 'cable woodchop proper form' },
          { name: 'Rowing machine intervals', cue: 'Legs, then body, then arms. Hard but steady, not an all-out sprint. Bike is fine instead.', reps: ['5×30s on/60s easy', '6×30s on/45s easy', '8×30s on/30s easy'], rest: '—', video: { id: "4zWu1yuJ0_g", title: "Correct Rowing Machine Technique, Improve Your Rowing  | Concept2", channel: "concept2usa" }, search: 'rowing machine proper technique beginner' }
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
