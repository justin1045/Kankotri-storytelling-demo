# એક જ દોરી · Phase 2 handoff · 8 December 2026

## Preview and source
Guest preview http://127.0.0.1:4187/w/ek-j-dori
Studio preview http://127.0.0.1:4187/studio/ek-j-dori

This edition builds on commit `d31393e` in the storytelling repository. Run `npm.cmd run build` and `npm.cmd run preview -- --host 127.0.0.1 --port 4187` from the repository root. The verification results below were collected locally before publication.

## Editorial choices
This is a fictional family. Existing demo names Meera Shah and Aarav Patel, their parents, and the evening record remain stable across loads and shared links. Hastmelap is 21 February 2027 at 8:14 PM IST, Haveli Mukhya Mandap, Vesu Canal Road, Surat. The tea memory and ટહુકો are newly written demo copy. The alternate morning preset remains a labelled Studio scenario. The primary guest route has no verified map pin.

## Changed files
- `src/App.tsx`, `components/SequenceStage.tsx` and `hooks/useScrollSequence.ts` control the cover. Only intentional opening or nearby scrolling activates the strip. The endpoint still can carry the open state on a slow connection. Touch retains native scrolling.
- `components/RooftopToFamilyStage.tsx` uses one ScrollTrigger progress value for the kite handoff. The family panel enters higher. Gujarati parent lines are 15 px, and A+ renders stacked families in normal document flow at 18 px.
- `components/CeremonyLeaves.tsx` renders four scroll-driven sequences from the supplied artwork: opening haveli doors, the courtyard changing from daylight to dusk, the jaan procession, and the knot revealing the mandap. Each scene loads near the viewport. Reduced motion uses endpoint stills with the ceremony details.
- `components/CoupleStoryChapter.tsx` keeps both faces, hands and tea inside the 3:4 frame. Play is inside the photograph, the mount centres before playback and leaving view pauses the film. The guest can resume using the native control.
- `components/ScheduleSection.tsx`, `components/QuickScheduleModal.tsx` and `components/StudioRoute.tsx` serve the practical details from `data/weddingData.ts`. The selected wedding venue now leads the directory. The sheet gives the full date and IST. Calendar exports anchor local ceremony times to UTC. Demo venue disclosures are written for guests.
- `styles/index.css` contains the ceremony and reading layouts, seal and fallback control treatments, and quieter thumb navigation.

## Mobile verification
Fresh production build passed TypeScript and Vite. Touch-enabled Chromium at 360, 390 and 430 × 844 passed seal opening, schedule, rooftop/reverse, film start and offscreen pause, wedding venue first, direct venue entry, A+, landscape width, reduced motion, guest and Studio load, and the actual downloaded ceremony calendar. Calendar DTSTART was `20270221T144400Z`, equivalent to 8:14 PM IST.

Before the ceremony motion restoration, at 390 px the live baseline was 22,165 CSS px tall. The local revision measured 11,895 px (46% shorter); album entry was around y=3,300. The baseline requested 28 opening frames before interaction; the revision requested zero sequence frames and zero MP4s at rest. Initial reported transfer was 1,443,210 bytes on the earlier live test and 670,352 bytes from the final local static server, above the 600 kB target. Server compression and external-font responses differ. Compare equivalent cold network conditions on any future public preview.

The film filled y=234–674 at activation in the 390 px run. The video paused after a jump out of view. The slow-network run used 1.6 Mbit/s down and 100 ms latency. Seal availability took 2.29 seconds, and the opened endpoint poster resolved. A 17-frame playback sample recorded zero dropped frames. Main-thread aggregate paint time in the sampled cover, roof and film windows was 40.7, 20.3 and 59.3 ms. The original windows measured 37.2, 47.4 and 49.9 ms. Gesture timing and capture work differ. No general frame-rate improvement is claimed.

The initial audit and final evidence live in the chat visualization folder. `phase-2/before-and-after.jpg` pairs actual closed cover, family, film and venue frames. The three viewport JSON reports and diagnostic profile are alongside it.

## Remaining checks
Physical iPhone and Android WhatsApp browsers, VoiceOver/TalkBack, public CDN transfer size, and calendar-app import.
