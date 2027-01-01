/* Story Paths, Paheli Riddles, Brain Quiz & Boss Battle Data */
(function (global) {
  'use strict';

  const PAHELI_RIDDLES = [
    {
      q: 'I have keys, yet I open no door. I have space, yet I have no room. What am I? (मेरे पास चाबियाँ हैं पर ताला नहीं खुलता...)',
      options: ['A Keyboard', 'A Map', 'A Piano Room', 'A Clock'],
      answer: 0,
      explain: 'A computer keyboard has keys, a Space bar, and Enter — no physical doors!'
    },
    {
      q: 'The more you take away from me, the bigger I get. What am I? (जितना मुझे हटाओगे, मैं उतना बड़ा होऊँगा)',
      options: ['A Mountain', 'A Hole', 'A Cloud', 'A Bucket'],
      answer: 1,
      explain: 'Removing soil or matter makes a hole larger.'
    },
    {
      q: 'मैं दिन में सोती हूँ और रात में चमकती हूँ, पर मैं तारा नहीं। मैं क्या हूँ?',
      options: ['बर्फ़', 'चाँद (Moon)', 'सूरज', 'आसमान'],
      answer: 1,
      explain: 'Moon shines in the night sky by reflecting sunlight.'
    },
    {
      q: 'What runs all around a backyard yet never moves? (जो पूरे आँगन के चारों ओर घूमती है पर हिलती नहीं)',
      options: ['A Fence', 'A River', 'A Dog', 'Wind'],
      answer: 0,
      explain: 'A fence surrounds the yard without moving.'
    },
    {
      q: 'I am full of bugs, yet no insect lives inside me. Developers hate finding me. What am I?',
      options: ['A Garden', 'Software Code', 'A Textbook', 'A Battery'],
      answer: 1,
      explain: 'In programming, errors are called "bugs" and fixing them is debugging.'
    },
    {
      q: 'एक हाथ में चार पैर, और सब उस पर बैठें। बताओ कौन?',
      options: ['कुर्सी (Chair)', 'मेज़', 'पलंग', 'सीढ़ी'],
      answer: 0,
      explain: 'A chair has four legs and supports someone sitting.'
    },
    {
      q: 'What has hands and a face, but cannot clap or smile?',
      options: ['A Robot', 'A Clock', 'A Mirror', 'A Coin'],
      answer: 1,
      explain: 'A clock has hour/minute hands and a watch face.'
    },
    {
      q: 'Which word becomes shorter when you add two letters to it?',
      options: ['Small', 'Short', 'Tiny', 'Less'],
      answer: 1,
      explain: 'Add "er" to "Short" and it literally becomes "Shorter".'
    }
  ];

  const BRAIN_QUIZ = [
    {
      q: 'Which finger normally presses the F key in touch typing?',
      options: ['Left Index', 'Left Middle', 'Right Index', 'Left Ring'],
      answer: 0,
      explain: 'F (with its raised bump) is the home position for your Left Index finger.'
    },
    {
      q: 'What does CPU stand for in a computer?',
      options: ['Central Processing Unit', 'Computer Power Utility', 'Core Program Unit', 'Central Page Updater'],
      answer: 0,
      explain: 'CPU is the Central Processing Unit, often called the brain of the computer.'
    },
    {
      q: 'How is gross WPM calculated in typing tests?',
      options: ['Words × 60', 'Correct characters ÷ 5 ÷ elapsed minutes', 'Total keys ÷ 10', 'Lines × accuracy'],
      answer: 1,
      explain: 'One standard word equals 5 characters, divided by elapsed minutes.'
    },
    {
      q: 'Which data structure follows LIFO (Last In, First Out)?',
      options: ['Queue', 'Stack', 'Array', 'Graph'],
      answer: 1,
      explain: 'A Stack removes the most recently pushed item first (LIFO).'
    },
    {
      q: 'What does HTTP status code 404 mean?',
      options: ['OK', 'Unauthorized', 'Not Found', 'Server Timeout'],
      answer: 2,
      explain: '404 means the requested resource could not be found on the server.'
    },
    {
      q: 'Which key pair holds the raised tactile bumps on a standard QWERTY keyboard?',
      options: ['A and L', 'D and K', 'F and J', 'G and H'],
      answer: 2,
      explain: 'F and J have small bumps so you can find the home row without looking.'
    },
    {
      q: 'Which binary value equals decimal number 10?',
      options: ['1010', '1100', '1001', '0111'],
      answer: 0,
      explain: 'In binary: 8 + 0 + 2 + 0 = 1010.'
    },
    {
      q: 'What is the time complexity of binary search on a sorted array?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
      answer: 1,
      explain: 'Binary search halves the remaining search space on every step: O(log n).'
    }
  ];

  const STORY_WORLDS = [
    {
      id: 'space-coders',
      title: 'Space Relay Station',
      desc: 'Repair the satellite typing link across 3 chapters.',
      chapters: [
        {
          title: 'Chapter 1: Booting the Terminal',
          story: 'Bisu enters the quiet control deck orbiting Earth. The navigation console waits for a calm command before dawn.',
          q: 'Which habit protects accuracy when sending an urgent command?',
          options: ['Calm focus on home row', 'Mashing keys rapidly', 'Looking only at hands', 'Skipping spaces'],
          answer: 0,
          explain: 'Calm home-row typing keeps signals accurate and prevents mission errors.'
        },
        {
          title: 'Chapter 2: Fixing the Packet Loss',
          story: 'A solar flare scrambles one out of every ten characters in the telemetry stream. You must pick the clean diagnostic step.',
          q: 'If accuracy drops below 85%, what is the best next move?',
          options: ['Type twice as fast', 'Slow down and fix weak keys', 'Turn off the screen', 'Ignore errors'],
          answer: 1,
          explain: 'Slowing slightly to eliminate recurring errors quickly boosts net WPM.'
        },
        {
          title: 'Chapter 3: Transmission Complete',
          story: 'The green signal bar locks at 100%. Earth station confirms your clean code patch!',
          q: 'Which metric rewards both speed and accuracy together?',
          options: ['Total keys pressed', 'Score = round(WPM × Accuracy / 100)', 'Time left only', 'Font size'],
          answer: 1,
          explain: 'Combining speed and accuracy prevents reckless typing from inflating scores.'
        }
      ]
    },
    {
      id: 'jungle-temple',
      title: 'Emerald Logic Temple',
      desc: 'Solve ancient gate puzzles inside the coding jungle.',
      chapters: [
        {
          title: 'Chapter 1: The Bridge of F & J',
          story: 'Fireflies illuminate two glowing stone tiles marked F and J at the entrance of the temple.',
          q: 'Where should your index fingers rest before starting any sentence?',
          options: ['Q and P', 'F and J', 'Z and M', '1 and 0'],
          answer: 1,
          explain: 'Resting index fingers on F and J anchors all eight fingers symmetrically.'
        },
        {
          title: 'Chapter 2: The Echoing Door',
          story: 'A carved door repeats every mistake you make twice as loudly. Only steady rhythm unlocks it.',
          q: 'How can a beginner build consistent typing rhythm?',
          options: ['Use steady even keystrokes', 'Squeeze the keyboard hard', 'Hold Shift forever', 'Never practice daily'],
          answer: 0,
          explain: 'Even pacing avoids frantic bursts followed by long stalls.'
        }
      ]
    },
    {
      id: 'ocean-lab',
      title: 'Deep Sea Data Vault',
      desc: 'Restore the underwater fiber cable logs.',
      chapters: [
        {
          title: 'Chapter 1: The Glass Tunnel',
          story: 'Inside the marine lab, blue bubbles rise past thick glass while the backup server asks for verification.',
          q: 'Which shortcut cancels or closes most dialogs cleanly in VS SUCCESS?',
          options: ['Escape', 'Caps Lock', 'Scroll Lock', 'Pause'],
          answer: 0,
          explain: 'The Escape key provides quick accessible dismissal for dialogs.'
        },
        {
          title: 'Chapter 2: Final Checksum',
          story: 'The vault opens with a soft chime, saving today’s mission log into local browser history.',
          q: 'Why is it smart to check Daily History after finishing?',
          options: ['To track real progress over days', 'To delete all scores', 'To disable keyboard', 'To skip learning'],
          answer: 0,
          explain: 'Comparing daily best WPM and accuracy shows steady improvement over time.'
        }
      ]
    }
  ];

  const BOSS_QUESTIONS = [
    {
      q: 'BOSS ROUND: You typed 250 correct characters in 1 minute (50 WPM) with 92% accuracy. What is your Score?',
      options: ['46', '50', '92', '25'],
      answer: 0,
      explain: 'Score = round(50 × 92 / 100) = 46.'
    },
    {
      q: 'BOSS ROUND: With 75% accuracy in a Typing Mission, how many diamonds do you earn (before daily limit)?',
      options: ['0 diamonds', '1 diamond', '2 diamonds', '3 diamonds'],
      answer: 2,
      explain: 'Above 50% = 1, at least 75% = 2, at least 90% = 3 diamonds.'
    },
    {
      q: 'BOSS ROUND: Which HTTP header/method is typically used for safe read-only page loading?',
      options: ['GET', 'DELETE', 'DROP', 'WIPE'],
      answer: 0,
      explain: 'GET retrieves resources without modifying server state.'
    },
    {
      q: 'BOSS ROUND: Which Git command uploads committed changes to a remote branch?',
      options: ['git push', 'git init', 'git status', 'git diff'],
      answer: 0,
      explain: 'git push sends local commits to the configured remote repository.'
    }
  ];

  global.VSStoryPaths = {
    PAHELI_RIDDLES,
    BRAIN_QUIZ,
    STORY_WORLDS,
    BOSS_QUESTIONS,
    BOSS_UNLOCK_LEVEL: 2
  };
})(window);
