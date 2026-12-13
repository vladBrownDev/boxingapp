import { GuideContent } from './types';

/** Screen chrome for the technique guide. Spread into the `en` dictionary in translations.ts. */
export const guideUiEn = {
  'menu.guide': 'Technique guide',
  'guide.title': 'Technique guide',
  'guide.subtitle': 'How to throw every punch and do every exercise.',
  'guide.tabPunches': 'Punches',
  'guide.tabExercises': 'Exercises',
  'guide.type.J': 'Jab',
  'guide.type.C': 'Cross',
  'guide.type.H': 'Hook',
  'guide.type.U': 'Uppercut',
  'guide.leadHand': 'Lead hand',
  'guide.rearHand': 'Rear hand',
  'guide.howToThrow': 'How to throw it',
  'guide.target': 'Target',
  'guide.toBody': 'Taking it to the body',
  'guide.mistakes': 'Common mistakes',
  'guide.mirrored': 'Shown for your southpaw stance.',
  'guide.seeAlso': 'Same punch',
  'guide.howToDo': 'How to do it',
  'guide.keyCue': 'Key cue',
  'guide.photos': 'Photos',
  'guide.credit': 'Instructions and photos adapted from Free Exercise DB (public domain).',
  'guide.seeAll': 'See all',
  'guide.exercisesCard': 'Exercise how-tos',
  'guide.exercisesCardMeta': 'Step by step for all {{count}} exercises',
} as const;

export const guideEn: GuideContent = {
  punches: {
    J: {
      summary: {
        head: 'Your fastest and longest punch. It measures distance, sets up everything else and keeps your opponent busy.',
        body: 'The jab taken downstairs: a fast, long punch to the stomach that brings your opponent\'s guard down and opens up the head.',
      },
      lead: [
        'Start in your stance: feet a little wider than your shoulders, lead foot forward, knees soft, weight on the balls of your feet. Hands at cheekbone height, elbows tucked in to cover your ribs, chin down.',
        'Push off the ball of your rear foot and take a small step forward with your lead foot as you throw, so the punch lands as the foot lands. You can also jab on the spot.',
        'Send the lead hand straight from your chin to the target along the shortest line. No wind-up: don\'t pull the hand back or drop it first.',
        'Turn the fist over in the last few centimetres so the palm faces the floor, and hit with the two big knuckles.',
        'As the arm straightens, raise your lead shoulder to cover your chin and turn your lead hip and shoulder slightly forward for extra reach.',
        'Keep your rear hand glued to your cheek the whole time. It\'s your guard against the counter.',
        'Snap the hand straight back to your face along the same line, faster than it went out. Breathe out sharply on impact.',
      ],
      rear: [
        'Start in your stance: hands up, elbows in, chin down, weight evenly between your feet.',
        'Shoot the rear hand straight from your chin to the target without any wind-up.',
        'Turn your rear hip and shoulder only a little, just enough to reach. This is a fast, light shot, not a power punch, so your rear heel barely lifts.',
        'Turn the fist over at the end so the palm faces the floor, and raise your rear shoulder to protect your chin.',
        'Keep your lead hand high at your face, and don\'t let your head drift forward past your lead knee.',
        'Bring the hand straight back to your chin and breathe out on impact.',
      ],
      head: 'Aim at the nose or chin, or straight into the guard to make your opponent react.',
      body: [
        'Drop your level by bending your knees until your shoulder is at the height of the stomach or solar plexus. Don\'t bend forward at the waist.',
        'Keep your back straight and your eyes on your opponent, not on the target.',
        'Throw straight out along the new line. Being lower, your shoulder covers your chin even more.',
        'Come straight back up into your stance so you don\'t get caught low.',
      ],
      mistakes: [
        'Dropping or pulling the hand back before throwing, which shows the punch coming.',
        'Leaving the arm out, or letting it fall low on the way back.',
        'Lifting the chin or leaning forward over the lead foot.',
        'Flaring the elbow out to the side instead of keeping it behind the fist.',
      ],
    },
    C: {
      summary: {
        head: 'A straight power punch to the head. The force starts at the ground: your back foot, hips and shoulders turn together, and the arm just delivers it.',
        body: 'A straight power punch to the stomach or solar plexus. The force starts at the ground: your back foot, hips and shoulders turn together, and the arm just delivers it.',
      },
      lead: [
        'Start in your stance: hands up, elbows in, chin down.',
        'Settle a little weight onto your rear foot, then drive it forward from the rear leg into the lead leg as you throw.',
        'Turn your lead hip and lead shoulder forward towards the target, much more than on a jab, and let the lead foot turn slightly in with them.',
        'Drive the lead hand straight from your chin and turn the fist over at the end. It\'s a jab with your whole body behind it: slower, but much heavier.',
        'Keep your rear hand at your cheek and your lead shoulder high over your chin.',
        'Bring the hand straight back and turn your shoulders back into your stance.',
      ],
      rear: [
        'Start in your stance: hands up, elbows in, chin down, weight evenly between your feet.',
        'Push off the ball of your rear foot and pivot it, turning the heel outwards as if crushing a bug under it.',
        'Drive your rear hip forward so it turns towards the target. The hips start the punch before the hand moves.',
        'Let your shoulders follow your hips: the rear shoulder comes forward until your chest almost faces the target.',
        'Shoot the rear hand straight from your chin along the shortest line, turning the fist palm-down at the last moment. The arm reaches full length without locking the elbow.',
        'Raise your rear shoulder against your chin and keep your lead hand up at your face to cover the other side.',
        'Keep your weight centred: your head finishes over your lead knee, not past it.',
        'Bring the hand back to your chin along the same line and turn your hips back into your stance. Breathe out sharply on impact.',
      ],
      head: 'Aim at the chin or nose, usually straight down the middle after a jab.',
      body: [
        'Bend your knees and drop your level so your shoulder is at the height of the stomach or solar plexus. Keep your back straight.',
        'If you can, step your lead foot slightly outside your opponent\'s lead foot so your head is off the centre line.',
        'Use the same foot pivot and hip turn as to the head. The punch travels straight forward, not downwards.',
        'Come straight back up into your stance.',
      ],
      mistakes: [
        'Punching with the arm only: the back heel stays flat and the hips don\'t turn.',
        'Dropping the other hand from your face as you punch.',
        'Overreaching, so your head goes past your lead knee and you lose balance.',
        'Bringing the punch back low or slowly, leaving your chin open.',
      ],
    },
    H: {
      summary: {
        head: 'A short, curved power punch to the side of the head. The arm stays bent and locked, and the whole body turns to swing it.',
        body: 'A short, curved power punch into the side of the ribs. The arm stays bent and locked, and the whole body turns to swing it.',
      },
      lead: [
        'Start in your stance at mid-range. A hook is a close punch; it doesn\'t need to reach.',
        'Shift a little weight onto your lead leg and bend your knees slightly so there\'s power to release.',
        'Raise your lead elbow until the forearm is parallel to the floor and the arm is bent at about 90°. Keep that angle locked.',
        'Pivot on the ball of your lead foot, turning the heel outwards, and turn your lead hip and shoulder sharply towards the centre.',
        'Let the rotation pull the fist across in a short arc at the height of your elbow. The thumb can point up or the palm can face down; both are used.',
        'Stop the rotation when your fist reaches the centre line. Don\'t swing through: your chest now faces slightly past the target.',
        'Keep your rear hand tight against your cheek. A hook opens up your lead side.',
        'Turn back into your stance and bring the hand back to your face. Breathe out on impact.',
      ],
      rear: [
        'Start in your stance at close range. The rear hook is thrown when you\'re already inside, often after a lead punch.',
        'Bend your knees slightly and load your weight onto your rear leg.',
        'Raise your rear elbow so the arm is bent at about 90° and the forearm is parallel to the floor.',
        'Pivot on the ball of your rear foot, heel turning out, and drive your rear hip and shoulder forward and across.',
        'Let the body\'s rotation carry the fist in a tight arc to the side of the target. The arm doesn\'t swing on its own.',
        'Keep your lead hand up at your face and your chin tucked behind your rear shoulder.',
        'Stop at the centre line, turn back into your stance and bring the hand back to your cheek.',
      ],
      head: 'Aim at the jaw or temple, around the side of the guard.',
      body: [
        'Bend your knees until your elbow is at the height of your opponent\'s ribs. Don\'t lean sideways or bend at the waist to get there.',
        'Dip the punching shoulder slightly and turn the palm up or towards you, so the fist digs in under the elbow.',
        'Aim at the side of the ribs, below your opponent\'s elbow.',
        'Rotate from the legs and hips exactly as to the head, then come straight back up into your stance.',
      ],
      mistakes: [
        'Winding up: pulling the hand back before the punch starts.',
        'Opening the arm too wide, so it turns into a slow, looping swing.',
        'Turning the arm without the feet and hips. No pivot, no power.',
        'Over-rotating past the target and losing balance, or dropping the other hand.',
      ],
    },
    U: {
      summary: {
        head: 'A rising punch from below that comes up through the gap in a high guard. It works at close range, especially against an opponent who leans forward.',
        body: 'A rising punch from below into the stomach or solar plexus. It works at close range, especially when your opponent covers up high.',
      },
      lead: [
        'Start in your stance at close range.',
        'Bend your knees and shift a little weight onto your lead leg, dipping your lead shoulder slightly. Keep this load small so it doesn\'t give the punch away.',
        'Let the lead hand drop only a little, to chest height, with the palm facing you and the elbow bent at about 90°.',
        'Drive up from your legs, straightening the knees, and turn the lead hip back towards the target.',
        'The fist rises straight up the centre line. Keep the elbow in front of your body, not out to the side.',
        'Stop the punch when it reaches the target. The arm stays bent; an uppercut never reaches full extension.',
        'Keep your rear hand at your cheek and bring the lead hand straight back into your guard.',
      ],
      rear: [
        'Start in your stance at close range.',
        'Bend your knees and dip your rear shoulder a little, loading your weight onto your rear leg.',
        'Keep the rear hand at chest height with the palm facing you. Don\'t drop it down to your waist.',
        'Push off the ball of your rear foot, pivoting the heel out, and drive your rear hip up and forward.',
        'Let the drive from your legs and hips lift the fist straight up the centre line, elbow bent at about 90° and in front of your body.',
        'Stop when the punch reaches the target, and keep your lead hand at your face with your chin tucked.',
        'Turn back into your stance and bring the hand back to your chin.',
      ],
      head: 'Aim under the chin, up through the middle of the guard.',
      body: [
        'Drop your level a little more by bending your knees, so the fist rises into the stomach or solar plexus.',
        'The punch travels more forward than up: drive the fist up and in at about 45°.',
        'Keep your head off the centre line and your other hand up, then come back into your stance.',
      ],
      mistakes: [
        'Dropping the hand to your waist to wind up. It\'s slow and easy to see.',
        'Throwing from too far away. The uppercut has no reach.',
        'Lifting with the arm instead of driving up from the legs.',
        'Leaning back or lifting your chin as you punch.',
      ],
    },
  },

  exercises: {
    // Adapted from Free Exercise DB: Rope Jumping.
    jumpRope: [
      'Hold an end of the rope in each hand and position the rope behind you on the ground.',
      'Raise your arms and turn the rope over your head, bringing it down in front of you.',
      'When it reaches the ground, jump over it.',
      'Find a turning pace you can keep up. Change speed and footwork to add variety.',
    ],
    jumpingJacks: [
      'Stand tall with your feet together and your arms by your sides.',
      'Jump your feet out wider than your shoulders while swinging your arms up overhead.',
      'Jump back to the start, bringing your feet together and your arms down.',
      'Land softly on the balls of your feet and keep a steady rhythm.',
    ],
    // Adapted from Free Exercise DB: Arm Circles.
    armCircles: [
      'Stand up and extend your arms straight out to the sides, parallel to the floor. This is your starting position.',
      'Slowly start to make circles about 30 cm (1 foot) across with each outstretched arm. Breathe normally.',
      'Keep circling for about ten seconds, then reverse and go the opposite direction.',
    ],
    neckRolls: [
      'Stand tall with your shoulders relaxed and down.',
      'Drop your chin to your chest, then slowly roll your head towards one shoulder.',
      'Roll back down past your chest and up to the other shoulder. Don\'t roll your head backwards.',
      'Move slowly and stop where it feels tight; don\'t force it.',
    ],
    hipCircles: [
      'Stand with your feet shoulder-width apart and your hands on your hips.',
      'Push your hips forward, then out to one side, back and round to the other side, drawing a big circle.',
      'Keep your head and shoulders still; only the hips move.',
      'Do about ten circles, then change direction.',
    ],
    torsoTwists: [
      'Stand with your feet shoulder-width apart, knees soft, arms bent in front of your chest.',
      'Keep your hips facing forward and turn your upper body to one side as far as it comfortably goes.',
      'Turn smoothly to the other side, letting your arms follow.',
      'Build up the speed gradually as you warm up.',
    ],
    highKnees: [
      'Stand tall with your feet hip-width apart.',
      'Run on the spot, driving one knee up to hip height, then the other.',
      'Stay on the balls of your feet and pump your arms like a sprinter.',
      'Keep your chest up. Don\'t lean back to get the knees higher.',
    ],
    shadowBoxing: [
      'Get into your stance with your hands up and chin down.',
      'Move as if facing an opponent: step in, out and to the sides, keeping your feet apart.',
      'Throw single punches and short combos, bringing each punch straight back to your guard.',
      'Mix in defence such as slips, rolls and blocks, and breathe out with every punch.',
      'Stay relaxed and light. Speed and form matter more than power.',
    ],
    // Adapted from Free Exercise DB: Pushups.
    pushUps: [
      'Lie face down and place your hands a little wider than your shoulders, holding your body up at arm\'s length.',
      'Breathe in and lower yourself until your chest almost touches the floor.',
      'Breathe out and press back up to the starting position, squeezing your chest.',
      'Pause briefly at the top, then lower yourself again.',
    ],
    // Adapted from Free Exercise DB: Bodyweight Squat.
    squats: [
      'Stand with your feet shoulder-width apart. You can place your hands behind your head. This is your starting position.',
      'Begin by bending your knees and hips, sitting back with your hips.',
      'Go down to full depth if you can, then quickly reverse the motion back to the start.',
      'As you squat, keep your head and chest up and push your knees out.',
    ],
    reverseLunges: [
      'Stand tall with your feet hip-width apart and your hands on your hips.',
      'Take a big step back with one foot and lower until both knees are bent at about 90°, the back knee almost touching the floor.',
      'Keep your front knee over your ankle and your chest upright.',
      'Push through the front heel to step back to standing, then switch legs.',
    ],
    // Adapted from Free Exercise DB: Freehand Jump Squat.
    jumpSquats: [
      'Cross your arms over your chest. Head up, back straight, feet at shoulder width.',
      'Keeping your back straight and chest up, breathe in and squat until your thighs are parallel to the floor or lower.',
      'Pressing mainly through the balls of your feet, jump straight up as high as you can, using your thighs like springs. Breathe out as you jump.',
      'As soon as you touch the floor, squat down and jump again.',
    ],
    // Adapted from Free Exercise DB: Plyo Push-up.
    powerPushUps: [
      'Support your weight on your hands and toes, arms straight and hands about shoulder-width apart. Keep your body straight throughout. This is your starting position.',
      'Bend your elbows and lower your chest towards the floor.',
      'At the bottom, push yourself up as fast as you can, so hard that your hands leave the floor.',
      'Land softly and go straight into the next rep. For an extra challenge, clap in the air.',
    ],
    burpees: [
      'Stand with your feet shoulder-width apart, then squat down and put your hands on the floor in front of you.',
      'Jump your feet back into a high plank.',
      'Lower your chest to the floor, then push back up.',
      'Jump your feet back in towards your hands.',
      'Jump up explosively with your arms overhead, land softly and go straight into the next rep.',
    ],
    // Adapted from Free Exercise DB: Mountain Climbers.
    mountainClimbers: [
      'Begin in a push-up position, with your weight on your hands and toes.',
      'Bring one knee up until it\'s roughly under your hip. This is your starting position.',
      'Explosively switch legs: push the bent leg back until it\'s straight and resting on the toes, while bringing the other knee up.',
      'Keep alternating for 20–30 seconds.',
    ],
    squatThrusts: [
      'Stand with your feet shoulder-width apart.',
      'Squat down and put your hands on the floor just in front of your feet.',
      'Jump your feet back into a high plank, your body in one straight line.',
      'Jump your feet back in to your hands, then stand up.',
    ],
    runInPlace: [
      'Stand tall with your feet hip-width apart.',
      'Run on the spot as fast as you can, staying on the balls of your feet.',
      'Pump your arms hard, elbows bent at about 90°.',
      'Keep your core tight and your breathing steady.',
    ],
    // Adapted from Free Exercise DB: Plank.
    plank: [
      'Lie face down and lift yourself onto your toes and forearms, elbows directly under your shoulders.',
      'Keep your body in one straight line the whole time and hold the position as long as you can.',
      'To make it harder, lift one arm or one leg.',
    ],
    // Adapted from Free Exercise DB: Russian Twist.
    russianTwists: [
      'Sit on the floor with your knees bent. Hook your feet under something that won\'t move, or lift them off the floor for a harder version.',
      'Lean back so your upper body and thighs make a V shape. Hold your arms straight out in front of you with the hands together. This is your starting position.',
      'Breathe out and twist your torso to one side until your arms are parallel with the floor.',
      'Hold for a second, come back to the middle and twist to the other side.',
    ],
    legRaises: [
      'Lie on your back with your legs straight and your hands flat under your hips or by your sides.',
      'Press your lower back into the floor and keep it there throughout.',
      'Lift your straight legs until they point at the ceiling.',
      'Lower them slowly until they hover just above the floor, then lift again.',
    ],
    // Adapted from Free Exercise DB: Sit-Up.
    sitUps: [
      'Lie on the floor with your knees bent and your feet hooked under something that won\'t move, or have a partner hold them.',
      'Put your hands behind your head and clasp your fingers. This is your starting position.',
      'Breathe out and raise your upper body until it makes a V shape with your thighs.',
      'Hold for a second, then breathe in and lower your upper body back down.',
    ],
    hollowHold: [
      'Lie on your back with your arms stretched overhead and your legs straight.',
      'Press your lower back firmly into the floor.',
      'Lift your arms, shoulders and legs a few centimetres off the floor into a shallow banana shape.',
      'Hold and keep breathing. If your lower back lifts, bend your knees or bring your arms forward.',
    ],
    vUps: [
      'Lie flat on your back with your arms stretched overhead and your legs straight.',
      'Lift one straight leg and your upper body at the same time.',
      'At the top, reach with the opposite hand to touch your foot.',
      'Lower with control and repeat with the other leg and hand.',
    ],
    plankRotations: [
      'Start in a high plank, hands under your shoulders, body in a straight line.',
      'Shift your weight onto one hand and turn sideways into a side plank, stacking your feet.',
      'Reach the top arm up to the ceiling, keeping your hips high.',
      'Come back to the plank and repeat on the other side.',
    ],
    boxerSitUps: [
      'Lie on your back with your knees bent, feet flat on the floor and hands up in your guard.',
      'Sit all the way up, keeping your hands at your chin.',
      'At the top, throw a jab and then a cross, turning your shoulders with each punch.',
      'Bring your hands back to your guard and lower down with control.',
    ],
    // Adapted from Free Exercise DB: Shoulder Stretch.
    shoulderStretch: [
      'Reach one arm across your body and hold it straight.',
      'With the other hand, gently pull it towards your chest at the elbow, keeping the shoulder down.',
      'Hold for 20–30 seconds, then switch sides.',
    ],
    // Adapted from Free Exercise DB: Triceps Stretch.
    tricepStretch: [
      'Reach one hand behind your head and down your back.',
      'Hold that elbow with your other hand and gently pull.',
      'Hold for 10 to 20 seconds, then switch sides.',
    ],
    chestStretch: [
      'Stand side-on to a wall and place your palm on it behind you at shoulder height, arm straight.',
      'Slowly turn your body away from the wall until you feel a stretch across your chest and the front of your shoulder.',
      'Hold for 20–30 seconds, breathing slowly.',
      'Switch sides.',
    ],
    quadStretch: [
      'Stand on one leg, holding on to something for balance if you need to.',
      'Bend the other knee, take hold of your foot and pull your heel towards your glute.',
      'Keep your knees together and push your hips slightly forward.',
      'Hold for 20–30 seconds, then switch legs.',
    ],
    figureFour: [
      'Lie on your back with both knees bent and your feet flat on the floor.',
      'Cross one ankle over the opposite knee.',
      'Reach through and hold the back of the lower thigh, then pull both legs towards your chest.',
      'Hold for 20–30 seconds, feeling the stretch in the glute of the crossed leg, then switch sides.',
    ],
    hamstringReach: [
      'Sit on the floor with your legs straight out in front of you and your feet together.',
      'Sit up tall, then fold forward from your hips, keeping your back long.',
      'Reach towards your toes until you feel a stretch along the backs of your legs.',
      'Hold for 20–30 seconds without bouncing.',
    ],
    butterfly: [
      'Sit on the floor, bring the soles of your feet together and pull your heels in towards you.',
      'Hold your feet with your hands and sit up tall.',
      'Let your knees drop towards the floor. You can press on them gently with your elbows.',
      'Hold for 20–30 seconds, breathing slowly.',
    ],
    // Adapted from Free Exercise DB: Child's Pose.
    childsPose: [
      'Get on your hands and knees, then walk your hands out in front of you.',
      'Lower your hips to sit on your heels, letting your arms slide along the floor to stretch your whole spine.',
      'Once you\'re settled on your heels, rest your forehead on the floor, relax and breathe into your back.',
      'Avoid this position if you have knee problems.',
    ],
  },
};
