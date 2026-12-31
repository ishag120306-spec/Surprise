// =====================================================================
//  ✨ PERSONALIZED FOR DHRUV ❤️ FROM SANS (BETU) ✨
//  Bas yahan values change karo — poori website automatically update ho jayegi!
// =====================================================================

export const SURPRISE_CONFIG = {
  // Names & nicknames
  recipientName: 'Dhruv',
  recipientNickname: 'Betu',
  recipientNicknames: ['Betu', 'Babu', 'Cutu'],
  senderName: 'Sans',
  senderNickname: 'Betu',
  yearFrom: 2026,
  yearTo: 2027,

  // Target midnight time — exact 12:00:00 AM IST (1 Jan 2027)
  targetDateISO: '2027-01-01T00:00:00+05:30',

  // Relationship start date (for live "Days Loving You" counter)
  relationshipStartDate: '2024-06-25',

  // Background Soundtrack — Auto-Looping Playlist (Alfaaz -> Tuu -> Alfaaz...)
  // Drop alfaaz.mp3 & tuu.mp3 in public/audio/ for 100% AUTOMATIC playback + looping!
  // Until MP3 files are added, official Spotify embeds stay ready as fallback.
  audio: {
    playlist: [
      {
        id: 'alfaaz',
        src: '/audio/alfaaz.mp3',
        title: 'Alfaaz',
        artist: 'Hamza Malik, Zain Zohaib',
        spotifyTrackId: '0tW2gwaRzFQQrgr2UCO56G',
        spotifyUrl: 'https://open.spotify.com/track/0tW2gwaRzFQQrgr2UCO56G',
      },
      {
        id: 'tuu',
        src: '/audio/tuu.mp3',
        title: 'Tuu',
        artist: 'Harrdy Sandhu',
        spotifyTrackId: '0EAnqEVLCcbRj3TXa6UC0K',
        spotifyUrl: 'https://open.spotify.com/track/0EAnqEVLCcbRj3TXa6UC0K',
      },
    ],
  },

  // Opening Countdown Lock & Midnight Envelope Copy (Scene 0)
  intro: {
    lockedEyebrow: '31 December 2026 • Midnight Surprise',
    lockedHeadline: 'Wait Until Midnight, Dhruv',
    lockedSubtext:
      '12 bajte hi ye taare tumhare liye ek chhota sa raaz kholenge, Bachha. Tab tak bas inn palon ko mehsoos karo.',
    lockedFooter: 'Unlocks automatically at 12:00 AM • 1 Jan 2027',
    eyebrow: 'Happy New Year 2027 • For Dhruv',
    headline: 'A Secret Written In The Stars, Bachha',
    subtext:
      'Iss saal ke aakhiri kuch pal aur 2027 ki pehli dhadkan — sirf mere Dhruv, mere Babu, mere Cutu ke naam.',
    envelopeLabel: 'For My Dhruv (Bachha)',
    cta: 'Open My Surprise',
  },

  // Countdown & Heart Scene Copy (Scene 1)
  countdownScene: {
    preMidnightEyebrow: 'Counting down to our 2027, Babu',
    preMidnightTitle: 'Har Second Mere Dhruv Ke Naam',
    preMidnightSubtext:
      '12 bajte hi ye poora aasmaan sirf tumhare liye jagmagaayega, Cutu. Tab tak, iss 3D dil ko touch karke dekho.',
    celebrationEyebrow: 'Happy New Year 2027, Mere Cutu',
    celebrationTitle: 'Naya Saal Mubarak ho Babu',
    celebrationSubtext:
      '2024 ne mujhe sabse khoobsurat insaan diya — mera Dhruv. And ab to 2026 ko pure 2.5 saal ho gaye yaar. Ab 2027 hamara saal hai, jab hum pehli baar milenge aur ye doori hamesha ke liye khatam hogi! ✨',
    skipButton: 'Celebrate Now ✨',
    nextButton: 'Our 2026 Wrapped',
  },

  // Our 2026 Wrapped Stats (Scene 2)
  stats: [
    {
      id: 'days',
      label: 'Days Loving Dhruv',
      value: 'AUTO_DAYS', // Auto-calculates from relationshipStartDate
      suffix: '+',
      note: 'Since 25 June 2024 • Har din zyada',
    },
    {
      id: 'laughs',
      label: 'Shared Laughs',
      value: '∞',
      suffix: '',
      note: 'Tumhare saath sab best hai',
    },
    {
      id: 'distance',
      label: 'Next Chapter',
      value: '2027',
      suffix: '',
      note: 'Our first meeting in person!',
    },
    {
      id: 'forever',
      label: 'Favorite Person',
      value: 'DHRUV',
      suffix: '',
      note: 'Betu • Babu • Cutu ❤️',
    },
  ],

  // Polaroid Memory Gallery (Scene 2) — Sans & Dhruv's real photos!
  memories: [
    {
      id: 1,
      image: '/memories/memory-1.jpg',
      date: '25 June 2024 • Our Beginning',
      title: 'Mere Cutu & me',
      place: 'If we had met as kids',
      caption:
        'Dekho kitne cute lag rahe hain hum dono!',
      rotation: -3.2,
      palette: ['#2e1d4a', '#ff7b9c', '#f4c97a'],
      motif: 'spark',
    },
    {
      id: 2,
      image: '/memories/memory-2.jpg',
      imgFit: 'contain',
      imgBg: '#000000',
      date: 'My Reality',
      title: 'Tumhari Aankhein & Main',
      place: 'Love turned into reality',
      caption:
        'I thought love was just a feeling — phir mere Dhruv ne usse meri sabse khoobsurat reality bana diya. Favorite photo ever, Cutu!',
      rotation: 2.8,
      palette: ['#1e1b3a', '#f4a261', '#ffe3a3'],
      motif: 'moon',
    },
    {
      id: 3,
      image: '/memories/memory-3.jpg',
      date: '3:06 AM • 1% Battery',
      title: '2 Hr 11 Min & Still Talking',
      place: 'Phone battery lost, heart won',
      caption:
        'Phone 1% pe marne wala tha, phir bhi hum dono call kaatna nahi chahte the! Yehi hoti hai asli aadat, mere Bachha.',
      rotation: -2.4,
      palette: ['#101936', '#7b8cde', '#ff9eb5'],
      motif: 'stars',
    },
    {
      id: 4,
      image: '/memories/memory-4.png',
      date: '2:36 AM • Endless Talks',
      title: '3 Hr 40 Min Calls',
      place: 'D<3:)🖤 • My safe place',
      caption:
        'Aadhi raat ke 3-4 ghante wale calls, bina neend ke hasna aur ek dusre ko sunna — 2026 ki meri sabse pyari yaad.',
      rotation: 3.1,
      palette: ['#2f1730', '#ff6b8b', '#ffd1dc'],
      motif: 'heart',
    },
    {
      id: 5,
      image: '/memories/memory-5.jpg',
      date: 'Dream Polaroid',
      title: 'Ek Din Bilkul Aise',
      place: 'Soon in 2027 • Real life',
      caption:
        'Abhi toh ye edit hai, par 2027 mein hum pakka milke bilkul aise hi saath khade hoke apni pehli REAL photo khinchenge, Dhruv! ❤️',
      rotation: -2.6,
      palette: ['#17273b', '#67d4c6', '#f4c97a'],
      motif: 'lantern',
    },
    {
      id: 6,
      image: '/memories/memory-6.jpg',
      imgFit: 'contain',
      imgBg: '#0e0b0a',
      date: '11:27 • Video Call Vibes',
      title: 'Peace Signs & Big Smiles',
      place: 'Screen to screen, heart to heart',
      caption:
        'Distance kitna bhi ho, ek video call aur mere Cutu ki yeh smile mera poora din instantly best bana deti hai. Love you, Bachha!',
      rotation: 2.2,
      palette: ['#1f1436', '#c88dff', '#ffe0a3'],
      motif: 'firework',
    },
  ],

  // Heartfelt Love Letter (Scene 3 — Tab 1)
  letter: {
    salutation: 'Mere Sabse Pyaare Dhruv (Mera Bachha),',
    paragraphs: [
      'Aaj 2026 khatam ho raha ha or mein tumse bas ye kehna chahti hu I love you bahut bahut saraaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa❤️.',
      'Bhale hi hum abhi tak face-to-face nahi mile hain, par sach kahoon toh jitna sukoon aur apnapan mujhe tumhare saath feel hota hai, utna kisi se nahi hua. Jab tum pyaar se "Sans" ya "Betu" bulaate ho na, mera poora din khil uthta hai.',
      'And tum mera bahut jyada khayal rakhte ho yaar and bahut sara pyar dete ho mereko mein bahut grateful hu ki aap mere life me ho bas ase hi humesha sath rehna no nazar.',
      '2027 ke liye mera sabse bada sapna aur sabse pehla promise yehi hai — iss saal hum pakka pehli baar milenge! Aur jab milenge, toh sabse pehle main tumhe ek bahut lambi, tight hug dungi aur chhodungi hi nahi. or hum bahut sara sex bhi karenge u know na hehehe',
      'Main promise karti hoon main tumhe khoob saara pyaar dungi aur hamesha tumhara khayal rakhungi, chahe kaisa bhi din ho. Thank you for being mine, Bachha. Happy New Year 2027! ✨',
    ],
    closing: 'Hamesha aur sirf tumhari,',
    signature: 'Sans (Tumhari Betu) ❤️',
  },

  // Scratch-to-Reveal 2027 Promise Coupons (Scene 3 — Tab 2)
  coupons: [
    {
      id: 'coupon-1',
      foilLabel: 'Scratch Promise #1 ✨',
      badge: 'PROMISE #1 • 2027',
      title: '2027 Mein Pakka Milenge!',
      desc: 'First time face-to-face milna pakka hai, Bachha — sabse pehle ek lambi tight hug aur uske baad endlessly baatein!',
      code: 'FIRST-MEET',
    },
    {
      id: 'coupon-2',
      foilLabel: 'Scratch Promise #2 ✨',
      badge: 'PROMISE #2 • LOVE',
      title: 'Khoob Saara Pyaar Dungi',
      desc: 'Har din, bina kisi limit ke — apne Babu aur Cutu ko duniya bhar ka pyaar, warmth, aur endless affection.',
      code: 'PYAAR-INF',
    },
    {
      id: 'coupon-3',
      foilLabel: 'Scratch Promise #3 ✨',
      badge: 'PROMISE #3 • CARE',
      title: 'Hamesha Khayal Rakhungi',
      desc: 'Har chhoti baat, tumhari health, neend aur muskaan — tumhari Sans (Betu) hamesha tumhare saath khadi hai.',
      code: 'ALWAYS-CARE',
    },
  ],

  // Preset Wish Suggestions (Scene 3 — Tab 3: Sky Lantern)
  wishPresets: [
    '2027 mein humari first meeting sabse magical ho ✨',
    'Mera Bachha hamesha happy, healthy & smiling rahe ❤️',
    'Doori khatam ho aur jaldi se hum saath hon 🌙',
    'More endless love, laughs & late-night talks 💫',
  ],

  // Reasons I Love You Deck (Scene 4)
  reasons: [
    'Kyunki jab tum pyaar se "Betu" ya "Sans" bulaate ho, mera dil melt ho jaata hai.',
    'Because you make even miles of distance feel like zero, Dhruv.',
    'Mere Bachha ki ek smile mera poora din instantly bright kar deti hai.',
    'Kyunki tumhari awaaz mein mujhe duniya ka sabse bada sukoon milta hai.',
    'Because my Babu notices the tiniest mood changes without me saying a word.',
    'Cutu ki woh cute-cute baatein aur silly jokes meri favourite therapy hain.',
    'Kyunki screen ke uss paar hoke bhi tum mera sabse bada safe place ho.',
    'Because you are so patient, kind, and genuine with my heart.',
    'Mere saath har sapna dekhna — especially 2027 mein hamari first meeting!',
    'Kyunki tumse baat kiye bina ek din bhi poora nahi lagta, Bachha.',
    'Because you treat your Sans like she is the most precious person ever.',
    'Simply because you are my Dhruv — and I would choose you in every lifetime.',
  ],

  // Finale Copy (Scene 4)
  finale: {
    eyebrow: 'Welcome to 2027, Dhruv',
    headline: 'Happy New Year, Mere Bachha',
    subtext:
      'Tap anywhere in the night sky to launch fireworks — aur ye yaad rakhna: tumhari Sans (Betu) tumse bahut pyaar karti hai, Babu. 2027 mein milte hain! ✨',
    hugMessage: 'First virtual hug now — next one real mein, in 2027! Love you Cutu 🤍',
  },
};
