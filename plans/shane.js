// Shane's plan: club volleyball practice is the default thing he logs.
// Two short college-gym workouts (A → B) for fitness and weight loss.
// Practice and Fun are logged but never move the gym rotation.
window.PLANS = window.PLANS || {};
window.PLANS.shane = {
  memberId: 'shane',
  name: 'Shane',
  eyebrow: 'College club volleyball · fitness + weight loss',
  title: 'Court Ready',
  sub: 'Practice is the backbone of your week. Add one or two quick gym sessions in the college gym — about 40 minutes each — to get stronger, leaner, and harder to wear down late in a match.',
  chips: ['<b>2 practices</b> + <b>1–2 gym</b> / week', '<b>~40 min</b> per gym session', '12 weeks · 3 phases', 'College gym'],
  weeklyGoals: [
    { kind: 'practice', target: 2, icon: '\u{1F3D0}' },
    { kind: 'plan', target: 1, icon: '\u{1F3CB}️' }
  ],
  otherStatLabel: 'fun this wk',
  defaultActivity: 'practice',
  activities: [
    { id: 'practice', label: 'VB practice', icon: '\u{1F3D0}', kind: 'practice', blurb: 'Club practice at Lewis — log it every time.', notePlaceholder: 'e.g. lots of blocking reps' },
    { id: 'fun', label: 'Fun', icon: '\u{1F3D3}', kind: 'fun', blurb: 'Pickleball, pickup games, a hike — anything active and fun.', types: ['Pickleball', 'Basketball', 'Beach / sand volleyball', 'Pickup sport', 'Hike / walk', 'Other'], notePlaceholder: 'e.g. 3 games of doubles' },
    { id: 'gym', label: 'Gym', icon: '\u{1F3CB}️', kind: 'plan', location: 'gym' }
  ],
  activityQuestion: 'What did you do?',

  why: [
    'You’re already training twice a week at practice, so the gym’s job is simple: build strength that protects your knees and shoulders, and burn some extra calories. Two full-body workouts, A and B, each about 40 minutes with a short conditioning finisher at the end.',
    'Go in order A → B → A… — whichever you did last, the app shows the other one next. One gym session a week keeps you on track; two speeds things up. Practice and anything fun get logged too and count for your week, but never change the gym rotation.',
    'For weight loss, most of the result comes from food: protein at every meal, plenty of water, fewer sugary drinks and late-night snacks. Aim for slow and steady — about half a pound to a pound a week.'
  ],

  phases: [
    { id: '1', weeks: 'Weeks 1–4', name: 'Foundation', text: 'Learn the lifts and find your starting weights. Finish every set feeling like you could do 3 more reps.' },
    { id: '2', weeks: 'Weeks 5–8', name: 'Build', text: 'An extra set on the main lifts, a bit more weight, and a longer finisher.' },
    { id: '3', weeks: 'Weeks 9–12', name: 'Strength', text: 'Heavier main lifts for fewer reps. Keep the finisher hard but controlled.' }
  ],

  equipment: [
    { label: 'College gym', text: 'Dumbbells and a bench, lat pulldown, cable stations, a box or step, rower or bike, treadmill. If something is taken, swap to the closest thing — a machine row for a cable row is fine.' },
    { label: 'Time-saver', text: 'Pair two exercises that use different muscles (for example a press with a row) and alternate between them, resting about 60 seconds. It cuts the session to about 40 minutes.' }
  ],

  warmup: [
    '3–4 min easy bike or rower',
    'Leg swings × 10 each way, world’s greatest stretch × 3 per side',
    'Bodyweight squat × 10, walking lunge × 6 per leg',
    'Band or light-cable pull-apart × 15, arm circles × 10 each way',
    'One light warm-up set of the first exercise'
  ],
  cooldown: [
    '3 min easy walk',
    'Hip flexor, hamstring, calf and chest stretches — 30 sec each side',
    'Refill your water bottle on the way out'
  ],

  rotation: ['A', 'B'],
  workouts: {
    A: {
      icon: '\u{1F9B5}', name: 'Full body — squat + push', focus: 'Legs, chest and back, then a short rowing finisher',
      gym: [
        { label: 'Main strength (pair them up)', items: [
          { name: 'Dumbbell goblet squat', cue: 'Hold one dumbbell at your chest, sit between your heels, chest up, elbows inside the knees.', reps: ['3×10', '4×8', '4×8 (heavier)'], rest: '60s', video: { id: "gCESNsDsbqk", title: "Goblet Squats: Proper Form & Technique", channel: "BuiltLean®" }, search: 'dumbbell goblet squat proper form' },
          { name: 'Dumbbell bench press', cue: 'Feet flat, shoulder blades pinched back, lower the dumbbells to mid-chest with control.', reps: ['3×10', '4×8', '4×6'], rest: '60s', video: { id: "VmB1G1K7v94", title: "How To: Dumbbell Chest Press", channel: "ScottHermanFitness" }, search: 'dumbbell bench press proper form' },
          { name: 'Lat pulldown', cue: 'Pull the bar to your upper chest, elbows down and back, don’t lean far back.', reps: ['3×10', '3×10', '4×8'], rest: '60s', video: { id: "AOpi-p0cJkc", title: "Beginner's Guide: Lat Pulldown", channel: "SilverSneakers" }, search: 'lat pulldown proper form' },
          { name: 'Dumbbell walking lunge', cue: 'Long steps, back knee lowers gently toward the floor, torso tall.', reps: ['2×8/leg', '3×8/leg', '3×10/leg'], rest: '60s', video: { id: "Pbmj6xPo-Hw", title: "Walking Lunges Exercise Tutorial | Build Legendary Legs & Cardio", channel: "Buff Dudes Workouts" }, search: 'dumbbell walking lunge proper form' }
        ]},
        { label: 'Core + finisher', items: [
          { name: 'Plank', cue: 'Squeeze glutes and brace like someone is about to poke your stomach.', reps: ['2×30s', '3×40s', '3×45s'], rest: '30s', video: { id: "mwlp75MS6Rg", title: "How to do a Plank | Proper Form & Technique | NASM", channel: "National Academy of Sports Medicine (NASM)" }, search: 'plank proper form' },
          { name: 'Rowing machine intervals', cue: 'Legs, then body, then arms. Hard but steady. Bike is fine instead.', reps: ['6×30s on/45s easy', '8×30s on/30s easy', '10×30s on/30s easy'], rest: '—', video: { id: "4zWu1yuJ0_g", title: "Correct Rowing Machine Technique, Improve Your Rowing  | Concept2", channel: "concept2usa" }, search: 'rowing machine proper technique beginner' }
        ]}
      ]
    },
    B: {
      icon: '\u{1F525}', name: 'Full body — hinge + pull', focus: 'Hips, back and shoulders, then a kettlebell or carry finisher',
      gym: [
        { label: 'Main strength (pair them up)', items: [
          { name: 'Dumbbell Romanian deadlift', cue: 'Soft knees, push the hips back, dumbbells close to the legs, flat back.', reps: ['3×10', '4×8', '4×8 (heavier)'], rest: '60s', video: { id: "hQgFixeXdZo", title: "Dumbbell Romanian (RDL) Deadlift |TECHNIQUE for Beginners", channel: "Mike | J2FIT Strength & Conditioning" }, search: 'dumbbell romanian deadlift form' },
          { name: 'Incline dumbbell press', cue: 'Bench at a low incline, dumbbells to upper chest, press up over the shoulders.', reps: ['3×10', '3×10', '4×8'], rest: '60s', video: { id: "8iPEnn-ltC8", title: "How To: Dumbbell Incline Chest Press", channel: "ScottHermanFitness" }, search: 'incline dumbbell press form' },
          { name: 'Seated cable row', cue: 'Chest up, pull to the belly button, squeeze the shoulder blades together.', reps: ['3×10', '4×10', '4×8'], rest: '60s', video: { id: "lJoozxC0Rns", title: "How To Do A Seated Cable Row", channel: "PureGym" }, search: 'seated cable row proper form' },
          { name: 'Dumbbell step-up', cue: 'Whole foot on a knee-height box, drive through that heel, don’t push off the back leg.', reps: ['2×8/leg', '3×8/leg', '3×10/leg'], rest: '60s', video: { id: "DxUNi119Qzs", title: "How To Do A Dumbbell Step Up", channel: "PureGym" }, search: 'dumbbell step up proper form' }
        ]},
        { label: 'Shoulder health + finisher', items: [
          { name: 'Cable face pull', cue: 'Rope at face height, pull toward your forehead with elbows high — keeps hitting shoulders healthy.', reps: ['2×15', '3×15', '3×15'], rest: '30s', video: { id: "eTCBSFlCJ_s", title: "How to do a Face Pull | Proper Form & Technique | NASM", channel: "National Academy of Sports Medicine (NASM)" }, search: 'cable face pull proper form' },
          { name: 'Kettlebell swing + farmer carry circuit', cue: '15 swings, then carry heavy dumbbells 30 m. That’s one round. Hips snap the swing, not your arms.', reps: ['3 rounds', '4 rounds', '5 rounds'], rest: '60s', video: { id: "LBhaLLc153A", title: "The Kettlebell Swing Technique Everyone Gets WRONG!", channel: "Squat University" }, search: 'kettlebell swing form beginner' }
        ]}
      ]
    }
  },

  safety: [
    'On weeks with extra practices or tournaments, one gym session is plenty — recovery matters more than an extra workout.',
    'Knee or shoulder pain is a stop sign; normal muscle effort isn’t. Swap or skip anything that bothers a joint that day.',
    'Add weight only when every set hits the top of the rep range with good form.',
    'Eat something with protein within a couple of hours after training, and get 8 hours of sleep when you can.'
  ]
};
