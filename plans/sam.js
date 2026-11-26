// Sam's plan: 14-year-old setter / right side at Planet Fitness.
// Two ~45-min gym workouts (A → B) that fit alongside Sean's sessions,
// plus club practice logging and optional home setting drills.
// Age-appropriate: technique first, moderate loads, no max lifts,
// low-volume jumps with soft landings.
window.PLANS = window.PLANS || {};
window.PLANS.sam = {
  memberId: 'sam',
  name: 'Sam',
  eyebrow: 'Setter / right side · Planet Fitness',
  title: 'Every Point',
  sub: 'You play every rotation, so the goal is a body that lasts the whole match: strong legs for jump sets and blocks, healthy shoulders for a hard arm swing, a quick rotational core, and the fitness to keep going in the fifth set.',
  chips: ['<b>2 gym</b> + practices / week', '<b>~45 min</b> per session', '12 weeks · 3 phases', 'Planet Fitness'],
  weeklyGoals: [
    { kind: 'plan', target: 2, icon: '\u{1F3CB}️' },
    { kind: 'practice', target: 4, icon: '\u{1F3D0}' }
  ],
  otherStatLabel: 'extra this wk',
  defaultActivity: 'gym',
  activities: [
    { id: 'gym', label: 'Gym', icon: '\u{1F3CB}️', kind: 'plan', location: 'gym' },
    { id: 'practice', label: 'VB practice', icon: '\u{1F3D0}', kind: 'practice', blurb: 'Club practice — log it every time.', notePlaceholder: 'e.g. lots of out-of-system sets' },
    { id: 'freestyle', label: 'Freestyle', icon: '✋', kind: 'freestyle', blurb: 'Home setting drills, a bike ride, beach volleyball — anything extra.', types: ['Setting drills', 'Beach / sand volleyball', 'Walk / bike', 'Sport / other'], notePlaceholder: 'e.g. 100 wall sets' }
  ],
  activityQuestion: 'What did you do?',
  freestyleIcon: '✋',

  why: [
    'Two gym workouts a week, about 45 minutes each. A is legs and jumping; B is upper body and shoulder care. Go in order A → B → A… — the app always shows the next one.',
    'Going to Planet Fitness with Sean? Match his day: when Sean does Day 1 (legs) or Day 3 (power), you do A. When he does Day 2 (upper) or Day 4 (full body), you do B. You’ll be in the same parts of the gym, and you’ll finish around the same time.',
    'At 14, strength training is safe and one of the best things you can do for volleyball — as long as form comes first. Never lift to failure or test a max. If a rep looks ugly, the weight is too heavy.'
  ],

  phases: [
    { id: '1', weeks: 'Weeks 1–4', name: 'Learn it', text: 'Master the movements with light weights. Jumps are about landing quietly, not jumping high.' },
    { id: '2', weeks: 'Weeks 5–8', name: 'Build it', text: 'A little more weight and an extra set. Jumps get more explosive, still with full rest between reps.' },
    { id: '3', weeks: 'Weeks 9–12', name: 'Power it', text: 'Faster, more explosive reps and match-like conditioning. Weights stay moderate — speed is the goal.' }
  ],

  equipment: [
    { label: 'Planet Fitness', text: 'Dumbbells and benches, lat pulldown, cable stations (for rotator-cuff and face-pull work), a sturdy low box or step, stationary bike.' },
    { label: 'Choosing weights', text: 'Pick a weight you could lift 3–4 more times than the plan asks. Move up only when every rep of every set looks clean. Ask Sean or a PF trainer if you’re not sure about a setup.' }
  ],

  warmup: [
    '3 min easy bike',
    'Leg swings × 10 each way, world’s greatest stretch × 3 per side',
    'Bodyweight squat × 10, walking lunge × 6 per leg',
    'Arm circles × 10 each way, band or light-cable pull-apart × 15',
    'Ankle pogo hops × 20 (small, quick, quiet)'
  ],
  cooldown: [
    '3 min easy bike or walk',
    'Sleeper stretch and cross-body shoulder stretch — 30 sec each side (your hitting shoulder will thank you)',
    'Hip flexor, hamstring and calf stretches — 30 sec each side'
  ],

  rotation: ['A', 'B'],
  workouts: {
    A: {
      icon: '⚡', name: 'Legs + jump power', focus: 'Leg strength, safe landings and explosive jumping',
      gym: [
        { label: 'Jumps first (while you’re fresh)', items: [
          { name: 'Box jump, step down', cue: 'Low box. Swing the arms, jump up, land softly in a quarter squat. Always step down — never jump down.', reps: ['3×4', '4×4', '4×5'], rest: '60s', video: { id: "kNIInK_Le8I", title: "How to Do Beginner Box Jump Exercises", channel: "National Academy of Sports Medicine (NASM)" }, search: 'box jump proper form beginner' },
          { name: 'Lateral bound, stick the landing', cue: 'Push off one leg, land balanced on the other and hold for 2 seconds. Like moving along the net.', reps: ['2×4/side', '3×4/side', '3×5/side'], rest: '45s', video: { id: "XDBHOQoAa3w", title: "Lateral Bound with Stick", channel: "Champion Physical Therapy and Performance" }, search: 'lateral bound stick landing' }
        ]},
        { label: 'Strength', items: [
          { name: 'Dumbbell goblet squat', cue: 'Hold one dumbbell at your chest, sit between your heels, chest up, elbows inside the knees.', reps: ['3×8', '3×10', '4×8'], rest: '75s', video: { id: "gCESNsDsbqk", title: "Goblet Squats: Proper Form & Technique", channel: "BuiltLean®" }, search: 'dumbbell goblet squat proper form' },
          { name: 'Dumbbell Romanian deadlift', cue: 'Soft knees, push the hips back, dumbbells close to the legs, flat back.', reps: ['3×8', '3×10', '4×8'], rest: '75s', video: { id: "hQgFixeXdZo", title: "Dumbbell Romanian (RDL) Deadlift |TECHNIQUE for Beginners", channel: "Mike | J2FIT Strength & Conditioning" }, search: 'dumbbell romanian deadlift form' },
          { name: 'Dumbbell reverse lunge', cue: 'Step back, lower under control, drive up through the front heel.', reps: ['2×6/leg', '3×8/leg', '3×8/leg'], rest: '60s', video: { id: "sjlsISvHyZs", title: "How To: Dumbbell Reverse Lunge", channel: "ScottHermanFitness" }, search: 'dumbbell reverse lunge form' }
        ]},
        { label: 'Core + finisher', items: [
          { name: 'Cable woodchop (high to low)', cue: 'Like a swing through the ball — rotate through hips and upper back together, control the return.', reps: ['2×8/side', '3×8/side', '3×10/side'], rest: '45s', video: { id: "ZDt4MCvjMAA", title: "HOW TO: Cable Wood Chop", channel: "Goodlife Health Clubs" }, search: 'cable woodchop proper form' },
          { name: 'Bike sprints', cue: 'All-out effort like a long rally, then easy pedaling to recover. Builds fitness for long matches.', reps: ['6×15s on/45s easy', '8×15s on/45s easy', '8×20s on/40s easy'], rest: '—', video: null, search: 'stationary bike sprint intervals beginner' }
        ]}
      ]
    },
    B: {
      icon: '\u{1F4AA}', name: 'Upper body + arm care', focus: 'Pushing, pulling and the shoulder work that keeps a hitter healthy',
      gym: [
        { label: 'Strength', items: [
          { name: 'Dumbbell bench press', cue: 'Feet flat, shoulder blades pinched back, lower the dumbbells to mid-chest with control.', reps: ['3×8', '3×10', '4×8'], rest: '75s', video: { id: "VmB1G1K7v94", title: "How To: Dumbbell Chest Press", channel: "ScottHermanFitness" }, search: 'dumbbell bench press proper form' },
          { name: 'Lat pulldown', cue: 'Pull the bar to your upper chest, elbows down and back. Strong lats = a faster arm swing.', reps: ['3×8', '3×10', '4×8'], rest: '75s', video: { id: "AOpi-p0cJkc", title: "Beginner's Guide: Lat Pulldown", channel: "SilverSneakers" }, search: 'lat pulldown proper form' },
          { name: 'Single-arm dumbbell row', cue: 'Hand and knee on a bench, flat back, pull the dumbbell to your hip pocket.', reps: ['3×8/arm', '3×10/arm', '4×8/arm'], rest: '60s', video: { id: "ZRSGpBUVcNw", title: "How To Do Single Arm Dumbbell Rows", channel: "PureGym" }, search: 'single arm dumbbell row proper form' }
        ]},
        { label: 'Arm care (do these every time)', items: [
          { name: 'Cable external rotation', cue: 'Elbow pinned to your side (a towel between elbow and ribs helps), rotate the hand out slowly. Light weight.', reps: ['2×12/arm', '3×12/arm', '3×15/arm'], rest: '30s', video: { id: "PVdgjHqAes8", title: "Shoulder External Rotation (With Cable)", channel: "Muscle & Motion" }, search: 'cable external rotation shoulder proper form' },
          { name: 'Cable face pull', cue: 'Rope at face height, pull toward your forehead with elbows high, thumbs pointing back.', reps: ['2×12', '3×15', '3×15'], rest: '30s', video: { id: "eTCBSFlCJ_s", title: "How to do a Face Pull | Proper Form & Technique | NASM", channel: "National Academy of Sports Medicine (NASM)" }, search: 'cable face pull proper form' },
          { name: 'Prone Y-T-W raises', cue: 'Lie face-down on an incline bench, very light dumbbells (or none). Make a Y, then a T, then a W — squeeze the shoulder blades each time.', reps: ['2×6 each', '2×8 each', '3×8 each'], rest: '30s', video: { id: "OFQduBFpDrY", title: "YTW Raises (Incline Bench)", channel: "Brittany Kohnke" }, search: 'prone y t w raise incline bench' }
        ]},
        { label: 'Core', items: [
          { name: 'Cable Pallof press', cue: 'Stand side-on to the cable, press the handle straight out and resist the twist.', reps: ['2×8/side', '3×10/side', '3×10/side'], rest: '30s', video: { id: "HXrLaqNIkTs", title: "How To Do A Pallof Press", channel: "PureGym" }, search: 'pallof press proper form' },
          { name: 'Side plank', cue: 'Elbow under the shoulder, hips high, body in one line.', reps: ['2×20s/side', '3×25s/side', '3×30s/side'], rest: '30s', video: { id: "XeN4pEZZJNI", title: "How To Do A Side Plank | The Right Way | Well+Good", channel: "Well+Good" }, search: 'side plank proper form' }
        ]}
      ]
    }
  },

  extraSections: [
    {
      title: 'Home setting drills (5–10 min, optional)',
      intro: 'Setting accuracy comes from thousands of good touches. Do these on non-gym days and log them as Freestyle → Setting drills.',
      items: [
        { name: 'Wall sets', dose: '3×30', how: 'Stand about an arm’s length from a wall and set to a spot just above your head. Quick hands, same window every time, push through with your legs.', search: 'volleyball wall setting drill' },
        { name: 'Lying-down self sets', dose: '3×25', how: 'Lie on your back and set the ball straight up to yourself. Builds soft hands and a consistent release.', search: 'volleyball setting drill lying on back' },
        { name: 'Set and quarter-turn', dose: '2×20', how: 'Set to the wall, turn your feet and hips a quarter turn, and set again — like squaring up to your target from a bad pass.', search: 'volleyball setter footwork drill at home' },
        { name: 'Back-set to a target', dose: '2×15', how: 'Set backward over your head to a spot on the wall behind you. Keep the ball in front of your forehead and arch slightly — don’t drop your hands.', search: 'volleyball back set drill' }
      ]
    }
  ],

  safety: [
    'Technique first, always. Never lift to failure or try a one-rep max.',
    'Jumps: land quietly with knees over toes. If landings get loud or wobbly, stop the set.',
    'Shoulder or knee pain is a stop sign — tell Dad and skip anything that hurts that day.',
    'On tournament weekends or weeks with extra practices, one gym session is plenty.',
    'Eat a real meal with protein after training, drink water through the day, and aim for 9 hours of sleep.'
  ]
};
