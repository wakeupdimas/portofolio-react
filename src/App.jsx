import { MotionConfig } from 'motion/react';
import welcomePhoto from '@/assets/images/welcome.webp';
import Curtain from '@/components/Curtain/Curtain';
import CursorRing from '@/components/Cursor/CursorRing';
import PageNav from '@/components/Pages/PageNav';
import SlideChain from '@/components/SlideChain/SlideChain';
import {
  blinds,
  cascade,
  dive,
  frame,
  lift,
  pan,
  portal,
  reel,
  slit,
  stack,
  swell,
} from '@/components/SlideChain/transitions';
import About from '@/sections/About/About';
import Academic from '@/sections/Academic/Academic';
import Achievements from '@/sections/Achievements/Achievements';
import { HseCertificates, OtherCertificates } from '@/sections/Certificates/Certificates';
import Closing from '@/sections/Closing/Closing';
import Contact from '@/sections/Contact/Contact';
import Experience from '@/sections/Experience/Experience';
import Organizations from '@/sections/Organizations/Organizations';
import Projects from '@/sections/Projects/Projects';
import Software from '@/sections/Software/Software';
import Welcome from '@/sections/Welcome/Welcome';

// Scroll transitions between all the pages, one per pair, each different (see SlideChain).
const TRANSITIONS = [
  stack,
  portal,
  blinds,
  swell,
  dive('Organisasi'),
  pan,
  frame,
  slit,
  cascade,
  reel,
  lift,
];

// What the first page needs before the intro lifts off it.
const INTRO_PRELOAD = [welcomePhoto];

export default function App() {
  return (
    // Animations are skipped for visitors who prefer reduced motion.
    <MotionConfig reducedMotion="user">
      <Curtain preload={INTRO_PRELOAD}>
        <main>
          <SlideChain transitions={TRANSITIONS}>
            <Welcome />
            <About />
            <Experience />
            <Academic />
            <Projects />
            <Organizations />
            <Achievements />
            <Software />
            <HseCertificates />
            <OtherCertificates />
            <Contact />
            <Closing />
          </SlideChain>
        </main>
        <PageNav />
      </Curtain>
      <CursorRing />
    </MotionConfig>
  );
}
