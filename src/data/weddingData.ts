export const ASSET_VERSION = '20261208r2';

export function assetUrl(path: string): string {
  return path.includes('?') ? `${path}&v=${ASSET_VERSION}` : `${path}?v=${ASSET_VERSION}`;
}

export interface StoryMoment {
  id: string;
  image: string;
  focalPoint: string;
  yearTag: string;
  titleGu: string;
  titleEn: string;
  caption: string;
}

export interface CeremonyEvent {
  id: string;
  chapterRef: string;
  nameGu: string;
  nameEn: string;
  dayLabel: string;
  dateISO: string;
  timeDisplay: string;
  timeGu: string;
  startTime24: string;
  endTime24: string;
  muhuratNote?: string;
  venueName: string;
  venueArea: string;
  isDemoVenue: boolean;
  /** Set a real Google Maps / Apple Maps URL here to enable the 1-tap Directions button. */
  directionsUrl: string | null;
  attireNote: string;
  shortNote: string;
}

export interface WeddingConfig {
  isDemoRecord: boolean;
  studioNotes: {
    dataFilePath: string;
    confirmationFlag: string;
  };
  brand: {
    gujaratiTitle: string;
    englishSubtitle: string;
    kankotriLabel: string;
    shreeGanesh: string;
    shloka: string;
  };
  couple: {
    namesGu: string;
    namesEn: string;
    bride: {
      firstGu: string;
      fullEn: string;
      parentsEn: string;
      parentsGu: string;
      hometown: string;
    };
    groom: {
      firstGu: string;
      fullEn: string;
      parentsEn: string;
      parentsGu: string;
      hometown: string;
    };
  };
  weddingDates: {
    summaryEn: string;
    summaryGu: string;
    cityEn: string;
    cityGu: string;
    primaryDayISO: string;
  };
  familyInvite: {
    headingGu: string;
    sublineEn: string;
    blessingLineGu: string;
    bodyMixed: string;
    eldersSignatureGu: string;
    eldersSignatureEn: string;
  };
  kiteChapter: {
    headingGu: string;
    sublineEn: string;
  };
  tahuko: {
    labelGu: string;
    labelEn: string;
    quoteGu: string;
    quoteEn: string;
    coupleSignGu: string;
  };
  storyFilm: {
    posterSrc: string;
    videoSrc: string;
    durationLabel: string;
    titleGu: string;
    titleEn: string;
    caption: string;
  };
  storyMoments: StoryMoment[];
  events: CeremonyEvent[];
  closing: {
    blessingGu: string;
    blessingEn: string;
    rsvpPhoneDisplay: string;
    hostsGu: string;
    hostsEn: string;
  };
}

/**
 * SINGLE EDITABLE SOURCE OF TRUTH
 * Used identically across the cover crest, quick Muhurat drawer, #schedule,
 * #venues directory, calendar (.ics) exports, and /studio/ek-j-dori.
 */
export const weddingData: WeddingConfig = {
  isDemoRecord: true,
  studioNotes: {
    dataFilePath: 'src/data/weddingData.ts',
    confirmationFlag:
      'Client confirmation needed before publish: confirm primary Hastmelap Muhurat time (currently set to 8:14 PM at Haveli Mukhya Mandap demo record vs earlier 11:00 AM draft), confirm venue addresses, add real Google Maps links in directionsUrl, and replace the demo RSVP desk phone number.',
  },
  brand: {
    gujaratiTitle: 'એક જ દોરી',
    englishSubtitle: 'The Living Kankotri',
    kankotriLabel: 'શુભ લગ્ન કંકોત્રી',
    shreeGanesh: '॥ શ્રી ગણેશાય નમઃ ॥',
    shloka: 'વક્રતુંડ મહાકાય સૂર્યકોટિ સમપ્રભ । નિર્વિઘ્નં કુરુ મે દેવ સર્વકાર્યેષુ સર્વદા ॥',
  },
  couple: {
    namesGu: 'મીરા અને આરવ',
    namesEn: 'Meera & Aarav',
    bride: {
      firstGu: 'મીરા',
      fullEn: 'Meera Shah',
      parentsGu: 'શ્રીમતી નયનાબેન અને શ્રી કીર્તિભાઈ શાહની સુપુત્રી',
      parentsEn: 'Daughter of Naynaben & Kirtibhai Shah',
      hometown: 'Gopipura, Surat',
    },
    groom: {
      firstGu: 'આરવ',
      fullEn: 'Aarav Patel',
      parentsGu: 'શ્રીમતી હેતલબેન અને શ્રી રાજેશભાઈ પટેલના સુપુત્ર',
      parentsEn: 'Son of Hetalben & Rajeshbhai Patel',
      hometown: 'Athwa Lines, Surat',
    },
  },
  weddingDates: {
    summaryEn: '20–21 February 2027',
    summaryGu: '૨૦–૨૧ ફેબ્રુઆરી ૨૦૨૭',
    cityEn: 'Surat, Gujarat',
    cityGu: 'સુરત',
    primaryDayISO: '2027-02-21',
  },
  familyInvite: {
    headingGu: 'આપ સપરિવાર પધારશો',
    sublineEn: 'With folded hands and open courtyard doors',
    blessingLineGu: 'સ્નેહભર્યું નિમંત્રણ',
    bodyMixed:
      'અમારે આંગણે આનંદનો રૂડો અવસર આવ્યો છે. Both families warmly invite you to bless Meera & Aarav as two homes braid into one shared thread.',
    eldersSignatureGu: 'નિમંત્રક : શાહ અને પટેલ પરિવાર',
    eldersSignatureEn: 'Hosted with love by the Shah & Patel Families · Surat',
  },
  kiteChapter: {
    headingGu: 'બે પતંગ, એક જ આકાશ',
    sublineEn: 'Two threads drifting above old Surat terraces until they braid into one.',
  },
  tahuko: {
    labelGu: 'ટહુકો · અંગત સંદેશ',
    labelEn: 'Tahuko · A Personal Whisper',
    quoteGu: 'લાગણીના તાણે અને સ્નેહના વાણે વણાયેલો આ રૂડો પ્રસંગ આપની ઉપસ્થિતિથી જ દીપી ઊઠશે.',
    quoteEn: '“Leave your rush at the gate — come share a cup of terrace chai, garba under lanterns, and bless our new beginning.”',
    coupleSignGu: '— મીરા અને આરવ (સુરત)',
  },
  storyFilm: {
    posterSrc: assetUrl('/assets/static/couple_02.webp'),
    videoSrc: assetUrl('/assets/media/couple_story_film.mp4'),
    durationLabel: '0:03 · Living Reel',
    titleGu: 'અગાસીની સાંજ · જીવંત ક્ષણ',
    titleEn: 'Terrace Tea at Golden Hour',
    caption: 'Tap Play to watch this quiet evening portrait come alive in motion (loads only on tap).',
  },
  storyMoments: [
    {
      id: 'moment-jharokha',
      image: assetUrl('/assets/static/couple_01.webp'),
      focalPoint: '50% 24%',
      yearTag: 'Page I · સુરત ઝરૂખો',
      titleGu: 'પહેલી મુલાકાત',
      titleEn: 'Afternoon Light on the Jharokha',
      caption: 'Quiet laughter under carved teak arches where two family introductions turned effortless.',
    },
    {
      id: 'moment-rooftop',
      image: assetUrl('/assets/static/couple_02.webp'),
      focalPoint: '50% 28%',
      yearTag: 'Page II · ઉત્તરાયણ અને ચા',
      titleGu: 'અગાસી પર સાંજની ચા',
      titleEn: 'Kulhad Chai Above Old Surat Roofs',
      caption: 'Golden-hour talks over earthen cups while kites lingered across the skyline.',
    },
    {
      id: 'moment-courtyard',
      image: assetUrl('/assets/static/couple_03.webp'),
      focalPoint: '50% 25%',
      yearTag: 'Page III · સપ્તપદી પહેલાં',
      titleGu: 'હવેલીના આંગણે',
      titleEn: 'Lanterns Before the Wedding Vows',
      caption: 'Gajra, brass diyas, and a promise to keep life warm, unhurried, and together.',
    },
  ],
  events: [
    {
      id: 'mehendi',
      chapterRef: 'Ch. 06',
      nameGu: 'મહેંદી અને હલ્દી સ્નેહમિલન',
      nameEn: 'Mehendi & Sunlit Courtyard',
      dayLabel: 'Saturday · ૨૦ ફેબ્રુઆરી',
      dateISO: '2027-02-20',
      timeDisplay: '11:30 AM',
      timeGu: 'સવારે ૧૧:૩૦ કલાકે',
      startTime24: '113000',
      endTime24: '150000',
      venueName: 'Chokshi Wadi Courtyard (Demo Venue)',
      venueArea: 'Athwa Lines, Surat',
      isDemoVenue: true,
      directionsUrl: null,
      attireNote: 'Sage, mustard & sunlit handloom cottons',
      shortNote: 'Folk songs, mehendi artists, and afternoon falahar under sage courtyard drapes.',
    },
    {
      id: 'sangeet',
      chapterRef: 'Ch. 07',
      nameGu: 'સંગીત સંધ્યા અને ગરબા',
      nameEn: 'Sangeet & Courtyard Diyas',
      dayLabel: 'Saturday · ૨૦ ફેબ્રુઆરી',
      dateISO: '2027-02-20',
      timeDisplay: '7:00 PM',
      timeGu: 'સાંજે ૭:૦૦ કલાકે',
      startTime24: '190000',
      endTime24: '223000',
      venueName: 'Chokshi Wadi Courtyard (Demo Venue)',
      venueArea: 'Athwa Lines, Surat',
      isDemoVenue: true,
      directionsUrl: null,
      attireNote: 'Patan Patola tones, teal & indigo silks',
      shortNote: 'As brass lanterns ignite at dusk, join both families for garba and music.',
    },
    {
      id: 'jaan',
      chapterRef: 'Ch. 08',
      nameGu: 'જાન આગમન',
      nameEn: 'Jaan Procession & Pokhanu',
      dayLabel: 'Sunday · ૨૧ ફેબ્રુઆરી',
      dateISO: '2027-02-21',
      timeDisplay: '5:30 PM',
      timeGu: 'સાંજે ૫:૩૦ કલાકે',
      startTime24: '173000',
      endTime24: '193000',
      venueName: 'Heritage Pol Gate to Haveli Chowk (Demo Venue)',
      venueArea: 'Gopipura · Vesu Link Road, Surat',
      isDemoVenue: true,
      directionsUrl: null,
      attireNote: 'Festive safas, bandhgala & traditional sarees',
      shortNote: 'Shehnai echoes down the lantern-lit lane as Aarav’s jaan arrives at the toran gate.',
    },
    {
      id: 'hastmelap',
      chapterRef: 'Ch. 09',
      nameGu: 'હસ્તમેળાપ અને શુભ મુહૂર્ત',
      nameEn: 'Hastmelap & Sacred Vows',
      dayLabel: 'Sunday · ૨૧ ફેબ્રુઆરી',
      dateISO: '2027-02-21',
      timeDisplay: '8:14 PM',
      timeGu: 'રાત્રે ૮:૧૪ કલાકે (શુભ મુહૂર્ત)',
      startTime24: '201400',
      endTime24: '213000',
      muhuratNote: 'શુભ મુહૂર્ત · 8:14 PM sharp',
      venueName: 'Haveli Mukhya Mandap (Demo Venue)',
      venueArea: 'Vesu Canal Road, Surat',
      isDemoVenue: true,
      directionsUrl: null,
      attireNote: 'Traditional Gujarati wedding finery',
      shortNote: 'Chhedachhedi knot and seven sacred steps around the havan fire.',
    },
    {
      id: 'bhojan',
      chapterRef: 'Ch. 10',
      nameGu: 'ભોજન સમારંભ અને શુભાશિષ',
      nameEn: 'Wedding Feast & Family Blessings',
      dayLabel: 'Sunday · ૨૧ ફેબ્રુઆરી',
      dateISO: '2027-02-21',
      timeDisplay: '8:45 PM',
      timeGu: 'રાત્રે ૮:૪૫ થી આગળ',
      startTime24: '204500',
      endTime24: '230000',
      venueName: 'Rangmandap Dining Hall (Demo Venue)',
      venueArea: 'Vesu Canal Road, Surat',
      isDemoVenue: true,
      directionsUrl: null,
      attireNote: 'Same venue · Adjacent courtyard pavilion',
      shortNote: 'Traditional Gujarati kansar & celebratory dinner served with family warmth.',
    },
  ],
  closing: {
    blessingGu: 'આપના શુભાશિષ અને સ્નેહસભર આગમનની પ્રતીક્ષામાં...',
    blessingEn: 'Until our courtyards meet in Surat — your presence is our finest blessing.',
    rsvpPhoneDisplay: 'Family Desk · +91 98000 00000 (Demo)',
    hostsGu: 'લી. શાહ અને પટેલ પરિવાર · સુરત',
    hostsEn: 'With love and folded hands, The Shah & Patel Families',
  },
};
