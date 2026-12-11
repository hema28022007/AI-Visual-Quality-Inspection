const path = require('path');
const pptxgen = require('pptxgenjs');

async function buildFinalPresentation() {
  const pres = new pptxgen();

  // 16:9 Widescreen Layout (13.333 x 7.5 inches)
  pres.defineLayout({ name: 'WIDE_16_9', width: 13.333, height: 7.5 });
  pres.layout = 'WIDE_16_9';

  // Master Palette: Professional, Clean, Student Pitch Quality
  // Deep Navy, Slate, Warm Off-White, Subtle Teal Accents
  const C = {
    NAVY_DARK: '0B192C',
    NAVY_SLATE: '0F172A',
    NAVY_CARD: '132238',
    NAVY_BORDER: '233853',
    SLATE_DARK: '1E293B',
    SLATE_MUTED: '475569',
    SLATE_LIGHT: '64748B',
    BG_LIGHT: 'F8FAFC',
    CARD_LIGHT: 'FFFFFF',
    BORDER_LIGHT: 'E2E8F0',
    BORDER_SUBTLE: 'CBD5E1',
    TEAL_PRIMARY: '0D9488',
    TEAL_VIBRANT: '14B8A6',
    TEAL_BG: 'F0FDFA',
    TEAL_BORDER: '99F6E4',
    TEAL_DARK: '0F766E',
    GREEN_ACCENT: '059669',
    GREEN_BG: 'ECFDF5',
    GREEN_BORDER: 'A7F3D0',
    GREEN_TEXT: '065F46',
    AMBER_ACCENT: 'D97706',
    AMBER_BG: 'FEF3C7',
    AMBER_BORDER: 'FDE68A',
    AMBER_TEXT: '92400E',
    ROSE_ACCENT: 'E11D48',
    ROSE_BG: 'FFF1F2',
    ROSE_BORDER: 'FDA4AF',
    ROSE_TEXT: '9F1239',
    WHITE: 'FFFFFF'
  };

  const FONT_HEADING = 'Segoe UI';
  const FONT_BODY = 'Segoe UI';

  // Helper: Header for Slides 2 to 7
  function renderSlideHeader(slide, category, title, subtitle, slideNum) {
    // Top category badge
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: 0.8, y: 0.40, w: 3.2, h: 0.28,
      rectRadius: 0.04,
      fill: { color: C.TEAL_BG },
      line: { color: C.TEAL_BORDER, width: 1 }
    });
    slide.addText(category, {
      x: 0.8, y: 0.40, w: 3.2, h: 0.28,
      fontFace: FONT_HEADING, fontSize: 8.5, bold: true, color: C.TEAL_DARK,
      align: 'center', valign: 'middle'
    });

    // Top Right Small Label
    slide.addText([
      { text: 'Voice Khata  ', options: { bold: true, color: C.NAVY_DARK } },
      { text: '·  PS2 (Gnani.ai)', options: { color: C.SLATE_LIGHT } }
    ], {
      x: 8.5, y: 0.40, w: 4.033, h: 0.28,
      fontFace: FONT_BODY, fontSize: 9.5, align: 'right', valign: 'middle'
    });

    // Slide Main Title
    slide.addText(title, {
      x: 0.8, y: 0.72, w: 11.733, h: 0.44,
      fontFace: FONT_HEADING, fontSize: 20, bold: true, color: C.NAVY_DARK,
      valign: 'top'
    });

    // Subtitle
    slide.addText(subtitle, {
      x: 0.8, y: 1.16, w: 11.733, h: 0.26,
      fontFace: FONT_BODY, fontSize: 10.5, color: C.SLATE_MUTED,
      valign: 'top'
    });

    // Divider Line below header
    slide.addShape(pres.shapes.LINE, {
      x: 0.8, y: 1.44, w: 11.733, h: 0,
      line: { color: C.BORDER_LIGHT, width: 1 }
    });

    // Footer Divider Line
    slide.addShape(pres.shapes.LINE, {
      x: 0.8, y: 7.00, w: 11.733, h: 0,
      line: { color: C.BORDER_LIGHT, width: 1 }
    });

    // Footer Info
    slide.addText('Voice Khata · Hackathon Project Presentation · PS2 (Gnani.ai)', {
      x: 0.8, y: 7.06, w: 8.5, h: 0.26,
      fontFace: FONT_BODY, fontSize: 8.5, color: C.SLATE_LIGHT, valign: 'middle'
    });
    slide.addText(`Slide ${slideNum} of 7`, {
      x: 10.0, y: 7.06, w: 2.533, h: 0.26,
      fontFace: FONT_BODY, fontSize: 8.5, bold: true, color: C.SLATE_LIGHT, align: 'right', valign: 'middle'
    });
  }

  // =========================================================================
  // SLIDE 1 – TITLE
  // =========================================================================
  const slide1 = pres.addSlide();
  slide1.background = { color: C.NAVY_DARK };

  // Top Teal Accent Bar
  slide1.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 13.333, h: 0.08,
    fill: { color: C.TEAL_PRIMARY }, line: { color: C.TEAL_PRIMARY }
  });

  // Hackathon Badge
  slide1.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 0.70, w: 4.8, h: 0.34,
    rectRadius: 0.05,
    fill: { color: '162B44' },
    line: { color: C.TEAL_PRIMARY, width: 1 }
  });
  slide1.addText('HACKATHON SUBMISSION · PROBLEM STATEMENT 2 (GNANI.AI)', {
    x: 0.8, y: 0.70, w: 4.8, h: 0.34,
    fontFace: FONT_HEADING, fontSize: 9, bold: true, color: C.TEAL_VIBRANT,
    align: 'center', valign: 'middle'
  });

  // Main Title
  slide1.addText('Voice Khata', {
    x: 0.8, y: 1.15, w: 5.6, h: 1.05,
    fontFace: FONT_HEADING, fontSize: 50, bold: true, color: C.WHITE,
    valign: 'middle'
  });

  // Tagline
  slide1.addText('Your Voice. Your Ledger. Your Business.', {
    x: 0.8, y: 2.24, w: 5.6, h: 0.42,
    fontFace: FONT_HEADING, fontSize: 18, bold: true, color: C.TEAL_VIBRANT,
    valign: 'top'
  });

  // Subtitle / Concept Note
  slide1.addText(
    'A voice-based digital ledger tailored for Indian Kirana store owners to record credit (udhaar) and payment transactions naturally through Indic speech.',
    {
      x: 0.8, y: 2.74, w: 5.5, h: 0.70,
      fontFace: FONT_BODY, fontSize: 11.5, color: 'CBD5E1',
      lineSpacingMultiple: 1.2, valign: 'top'
    }
  );

  // Editable Submission Details Card
  slide1.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 3.62, w: 5.6, h: 3.10,
    rectRadius: 0.08,
    fill: { color: C.NAVY_CARD },
    line: { color: C.NAVY_BORDER, width: 1.2 }
  });

  slide1.addText('TEAM & SUBMISSION DETAILS', {
    x: 1.05, y: 3.78, w: 5.1, h: 0.28,
    fontFace: FONT_HEADING, fontSize: 9.5, bold: true, color: C.TEAL_VIBRANT,
    valign: 'middle'
  });
  slide1.addShape(pres.shapes.LINE, {
    x: 1.05, y: 4.10, w: 5.1, h: 0,
    line: { color: C.NAVY_BORDER, width: 1 }
  });

  const s1Meta = [
    { label: 'Problem Statement:', val: 'PS2 – Voice Khata (Gnani.ai)' },
    { label: 'Theme:', val: '[Insert official hackathon theme]' },
    { label: 'Team Name:', val: '[Insert team name]' },
    { label: 'Team ID:', val: '[Insert team ID]' },
    { label: 'College Name:', val: '[Insert college name]' }
  ];

  s1Meta.forEach((item, idx) => {
    const yPos = 4.22 + (idx * 0.43);
    slide1.addText(item.label, {
      x: 1.05, y: yPos, w: 2.0, h: 0.35,
      fontFace: FONT_BODY, fontSize: 9.5, bold: true, color: '94A3B8',
      valign: 'middle'
    });
    slide1.addText(item.val, {
      x: 3.05, y: yPos, w: 3.1, h: 0.35,
      fontFace: FONT_BODY, fontSize: 9.5, bold: item.val.startsWith('['), color: item.val.startsWith('[') ? 'FDE047' : C.WHITE,
      valign: 'middle'
    });
  });

  slide1.addText('* Note: Bracketed fields are editable in PowerPoint for your team details.', {
    x: 1.05, y: 6.42, w: 5.1, h: 0.20,
    fontFace: FONT_BODY, fontSize: 7.5, italic: true, color: '64748B', valign: 'middle'
  });

  // Right Side: Realistic Indian Kirana Store Photograph
  const imgPath = path.resolve(__dirname, 'kirana_store.jpg');
  slide1.addImage({
    path: imgPath,
    x: 6.75, y: 0.70, w: 5.78, h: 6.02
  });

  slide1.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 6.75, y: 0.70, w: 5.78, h: 6.02,
    rectRadius: 0.08,
    fill: { type: 'none' },
    line: { color: C.NAVY_BORDER, width: 2 }
  });

  // Minimal Caption Banner at bottom of photo
  slide1.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 7.05, y: 6.08, w: 5.18, h: 0.50,
    rectRadius: 0.05,
    fill: { color: C.NAVY_DARK, transparency: 10 },
    line: { color: C.TEAL_PRIMARY, width: 1 }
  });
  slide1.addText('Empowering Indian Kirana Stores with Natural Voice AI', {
    x: 7.15, y: 6.08, w: 4.98, h: 0.50,
    fontFace: FONT_HEADING, fontSize: 9.5, bold: true, color: C.WHITE,
    align: 'center', valign: 'middle'
  });

  slide1.addNotes(
    "Good morning judges and mentors. We are presenting our project, Voice Khata, developed for Problem Statement 2 with Gnani.ai.\n\nKirana stores are the lifeline of neighborhood commerce in India, and trust-based credit—udhaar—is central to how they operate. But managing udhaar with pen and paper or typing apps slows shopkeepers down. Our project introduces a voice-first ledger that lets store owners record transactions simply by speaking. Let us show you why we built this and how it works."
  );

  // =========================================================================
  // SLIDE 2 – PROBLEM + EXISTING GAP
  // =========================================================================
  const slide2 = pres.addSlide();
  slide2.background = { color: C.BG_LIGHT };
  renderSlideHeader(
    slide2,
    '01 · PROBLEM + EXISTING GAP',
    'The Problem Behind Every Udhaar Entry',
    'Why traditional paper records and typing-based apps create friction at the kirana counter.',
    2
  );

  // 3-Column Comparative Structure (Paper vs. Typing App vs. Problem We Solve)
  const s2ColW = 3.75;
  const s2ColGap = 0.24;

  // Column 1: Traditional Paper Khata
  slide2.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 1.58, w: s2ColW, h: 4.15,
    rectRadius: 0.06,
    fill: { color: C.CARD_LIGHT },
    line: { color: C.BORDER_LIGHT, width: 1.2 }
  });

  slide2.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 1.05, y: 1.76, w: 1.8, h: 0.24,
    rectRadius: 0.04,
    fill: { color: 'F1F5F9' },
    line: { color: 'CBD5E1', width: 1 }
  });
  slide2.addText('TRADITIONAL METHOD', {
    x: 1.05, y: 1.76, w: 1.8, h: 0.24,
    fontFace: FONT_HEADING, fontSize: 7.5, bold: true, color: C.SLATE_DARK, align: 'center', valign: 'middle'
  });

  slide2.addText('Paper Khata Books', {
    x: 1.05, y: 2.10, w: s2ColW - 0.4, h: 0.35,
    fontFace: FONT_HEADING, fontSize: 13, bold: true, color: C.NAVY_DARK
  });

  slide2.addText([
    { text: '• Everyday Practice:\n', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'Small kirana shops maintain udhaar and repayment records in physical red paper khata books.\n\n', options: { color: C.SLATE_MUTED } },
    { text: '• Counter Multitasking:\n', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'Shopkeepers must write names and amounts while handling customers, counting cash, and packing products.\n\n', options: { color: C.SLATE_MUTED } },
    { text: '• Maintenance Challenges:\n', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'Paper records are fragile, get oil-stained or torn, and are difficult to search when a customer asks for past balance.', options: { color: C.SLATE_MUTED } }
  ], {
    x: 1.05, y: 2.52, w: s2ColW - 0.5, h: 3.05,
    fontFace: FONT_BODY, fontSize: 8.5, lineSpacingMultiple: 1.18, valign: 'top'
  });

  // Column 2: Typing-Based Digital Apps
  slide2.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.8 + s2ColW + s2ColGap, y: 1.58, w: s2ColW, h: 4.15,
    rectRadius: 0.06,
    fill: { color: C.CARD_LIGHT },
    line: { color: C.BORDER_LIGHT, width: 1.2 }
  });

  slide2.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 1.05 + s2ColW + s2ColGap, y: 1.76, w: 1.9, h: 0.24,
    rectRadius: 0.04,
    fill: { color: 'F1F5F9' },
    line: { color: 'CBD5E1', width: 1 }
  });
  slide2.addText('EXISTING DIGITAL APPS', {
    x: 1.05 + s2ColW + s2ColGap, y: 1.76, w: 1.9, h: 0.24,
    fontFace: FONT_HEADING, fontSize: 7.5, bold: true, color: C.SLATE_DARK, align: 'center', valign: 'middle'
  });

  slide2.addText('Typing-Based Ledger Apps', {
    x: 1.05 + s2ColW + s2ColGap, y: 2.10, w: s2ColW - 0.4, h: 0.35,
    fontFace: FONT_HEADING, fontSize: 13, bold: true, color: C.NAVY_DARK
  });

  slide2.addText([
    { text: '• Smartphone Dependent:\n', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'Modern ledger apps store data digitally, but still require manual keyboard typing and touchscreen navigation.\n\n', options: { color: C.SLATE_MUTED } },
    { text: '• Busy Hands Obstacle:\n', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'Shopkeepers weighing flour, spices, or handling wet/dusty items cannot easily type on a screen.\n\n', options: { color: C.SLATE_MUTED } },
    { text: '• Navigation Barrier:\n', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'Searching contact lists and typing digits through multiple menus creates resistance, especially for older owners.', options: { color: C.SLATE_MUTED } }
  ], {
    x: 1.05 + s2ColW + s2ColGap, y: 2.52, w: s2ColW - 0.5, h: 3.05,
    fontFace: FONT_BODY, fontSize: 8.5, lineSpacingMultiple: 1.18, valign: 'top'
  });

  // Column 3: Who is Affected & The Problem We Are Solving
  slide2.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.8 + (s2ColW + s2ColGap) * 2, y: 1.58, w: s2ColW, h: 4.15,
    rectRadius: 0.06,
    fill: { color: C.TEAL_BG },
    line: { color: C.TEAL_BORDER, width: 1.2 }
  });

  slide2.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 1.05 + (s2ColW + s2ColGap) * 2, y: 1.76, w: 1.8, h: 0.24,
    rectRadius: 0.04,
    fill: { color: C.TEAL_PRIMARY },
    line: { color: C.TEAL_PRIMARY }
  });
  slide2.addText('WHO IS AFFECTED', {
    x: 1.05 + (s2ColW + s2ColGap) * 2, y: 1.76, w: 1.8, h: 0.24,
    fontFace: FONT_HEADING, fontSize: 7.5, bold: true, color: C.WHITE, align: 'center', valign: 'middle'
  });

  slide2.addText('The Counter Reality', {
    x: 1.05 + (s2ColW + s2ColGap) * 2, y: 2.10, w: s2ColW - 0.4, h: 0.35,
    fontFace: FONT_HEADING, fontSize: 13, bold: true, color: C.NAVY_DARK
  });

  slide2.addText([
    { text: '• Small Kirana Shopkeepers:\n', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'During rush hours, pausing to write or type causes inconvenience and unrecorded credit.\n\n', options: { color: C.SLATE_MUTED } },
    { text: '• Credit Customers:\n', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'Customers buying goods on udhaar lack instant, clear balance verification at the counter.\n\n', options: { color: C.SLATE_MUTED } },
    { text: '• Calculation Mistakes:\n', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'Fast mental addition under pressure leads to inadvertent calculation errors on both sides.', options: { color: C.SLATE_MUTED } }
  ], {
    x: 1.05 + (s2ColW + s2ColGap) * 2, y: 2.52, w: s2ColW - 0.5, h: 3.05,
    fontFace: FONT_BODY, fontSize: 8.5, lineSpacingMultiple: 1.18, valign: 'top'
  });

  // Bottom Central Gap Statement (Prominent Card)
  slide2.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 5.86, w: 11.733, h: 1.02,
    rectRadius: 0.06,
    fill: { color: C.CARD_LIGHT },
    line: { color: C.TEAL_PRIMARY, width: 1.4 }
  });

  slide2.addText([
    { text: 'THE CORE GAP WE ARE SOLVING:\n', options: { bold: true, color: C.TEAL_DARK, fontSize: 9.5 } },
    { text: '"Digital records are available, but recording transactions through typing is still inconvenient during busy shop hours."', options: { bold: true, color: C.NAVY_DARK, fontSize: 12, italic: true } }
  ], {
    x: 1.05, y: 5.92, w: 11.2, h: 0.88,
    fontFace: FONT_HEADING, align: 'center', valign: 'middle'
  });

  slide2.addNotes(
    "On Slide 2, we look at the everyday reality of a kirana counter. Udhaar is essential for neighborhood loyalty, but recording it is inconvenient. Paper khata books get damaged, misplaced, and take time to search. Existing digital apps exist, but they still require typing on a touchscreen. When a shopkeeper's hands are dusty from weighing sugar or packing lentils, unlocking a phone and typing customer names is practically impossible during a rush. If recording takes too long, entries get skipped or miscalculated. Digital apps solved storage, but they didn't solve the counter friction."
  );

  // =========================================================================
  // SLIDE 3 – PROPOSED SOLUTION
  // =========================================================================
  const slide3 = pres.addSlide();
  slide3.background = { color: C.BG_LIGHT };
  renderSlideHeader(
    slide3,
    '02 · PROPOSED SOLUTION',
    'What If a Shopkeeper Could Update a Khata by Speaking?',
    'Introducing Voice Khata: changing how a shopkeeper interacts with their digital ledger.',
    3
  );

  // Top Idea Highlight Banner
  slide3.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 1.58, w: 11.733, h: 0.72,
    rectRadius: 0.05,
    fill: { color: C.NAVY_DARK },
    line: { color: C.TEAL_PRIMARY, width: 1.2 }
  });
  slide3.addText('CORE CONCEPT:  "We are not just digitising the khata book. We are changing how a shopkeeper interacts with it."', {
    x: 1.05, y: 1.58, w: 11.2, h: 0.72,
    fontFace: FONT_HEADING, fontSize: 11, bold: true, color: C.WHITE,
    align: 'center', valign: 'middle'
  });

  // Middle Section: Visual Before-and-After Concept (Side by Side)
  const s3BoxW = 5.73;

  // Before Box (Manual Writing / Typing)
  slide3.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 2.42, w: s3BoxW, h: 2.65,
    rectRadius: 0.06,
    fill: { color: C.CARD_LIGHT },
    line: { color: C.BORDER_LIGHT, width: 1.2 }
  });

  slide3.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 1.05, y: 2.58, w: 2.2, h: 0.24,
    rectRadius: 0.04,
    fill: { color: C.ROSE_BG },
    line: { color: C.ROSE_BORDER, width: 1 }
  });
  slide3.addText('BEFORE: MANUAL WRITING / TYPING', {
    x: 1.05, y: 2.58, w: 2.2, h: 0.24,
    fontFace: FONT_HEADING, fontSize: 7.5, bold: true, color: C.ROSE_TEXT, align: 'center', valign: 'middle'
  });

  slide3.addText([
    { text: '1. Pause Customer Interaction: ', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'Stop packing goods or handling cash.\n', options: { color: C.SLATE_MUTED } },
    { text: '2. Physical Tool: ', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'Search for a pen and open a 200-page paper notebook, or wipe hands and unlock a smartphone.\n', options: { color: C.SLATE_MUTED } },
    { text: '3. Manual Input: ', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'Manually write customer name, tally items, or tap through app screens and numeric keyboards.\n', options: { color: C.SLATE_MUTED } },
    { text: '4. Silent Confirmation: ', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'No verbal feedback—customer cannot easily verify what was written without checking.', options: { color: C.SLATE_MUTED } }
  ], {
    x: 1.05, y: 2.94, w: s3BoxW - 0.5, h: 2.0,
    fontFace: FONT_BODY, fontSize: 8.5, lineSpacingMultiple: 1.22, valign: 'top'
  });

  // After Box (Voice Khata Entry)
  slide3.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 6.8, y: 2.42, w: s3BoxW, h: 2.65,
    rectRadius: 0.06,
    fill: { color: C.TEAL_BG },
    line: { color: C.TEAL_BORDER, width: 1.2 }
  });

  slide3.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 7.05, y: 2.58, w: 2.2, h: 0.24,
    rectRadius: 0.04,
    fill: { color: C.TEAL_PRIMARY },
    line: { color: C.TEAL_PRIMARY }
  });
  slide3.addText('AFTER: VOICE-BASED ENTRY', {
    x: 7.05, y: 2.58, w: 2.2, h: 0.24,
    fontFace: FONT_HEADING, fontSize: 7.5, bold: true, color: C.WHITE, align: 'center', valign: 'middle'
  });

  slide3.addText([
    { text: '1. Keep Serving the Customer: ', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'Hands remain free to weigh goods and pack items.\n', options: { color: C.SLATE_MUTED } },
    { text: '2. Natural Speech: ', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'Shopkeeper simply speaks: ', options: { color: C.SLATE_MUTED } },
    { text: '"Ramesh ka 340 rupaye udhaar."\n', options: { bold: true, color: C.TEAL_DARK, italic: true } },
    { text: '3. Automated Understanding: ', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'System identifies customer (Ramesh), amount (₹340), and transaction type (Udhaar).\n', options: { color: C.SLATE_MUTED } },
    { text: '4. Spoken Confirmation: ', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'System speaks back: ', options: { color: C.SLATE_MUTED } },
    { text: '"Ramesh ke khate mein 340 rupaye udhaar darj kiya gaya."', options: { bold: true, color: C.GREEN_TEXT, italic: true } }
  ], {
    x: 7.05, y: 2.94, w: s3BoxW - 0.5, h: 2.0,
    fontFace: FONT_BODY, fontSize: 8.5, lineSpacingMultiple: 1.20, valign: 'top'
  });

  // Bottom Section: 4 Clear Solution Advantages
  const advCols = [
    { title: 'Zero Entire Typing', desc: 'No need to type customer names or amounts; speech handles the entry.' },
    { title: 'Natural Speech', desc: 'Shopkeepers speak in natural everyday language without structured formats.' },
    { title: 'Customer-Wise Ledger', desc: 'Automatically maintains individual customer accounts and running balances.' },
    { title: 'Smart Clarification', desc: 'System can ask for spoken confirmation when details are unclear before saving.' }
  ];

  const advW = 2.76;
  const advGap = 0.23;

  advCols.forEach((ac, idx) => {
    const ax = 0.8 + (idx * (advW + advGap));
    slide3.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: ax, y: 5.22, w: advW, h: 1.65,
      rectRadius: 0.05,
      fill: { color: C.CARD_LIGHT },
      line: { color: C.BORDER_LIGHT, width: 1 }
    });

    slide3.addText(ac.title, {
      x: ax + 0.12, y: 5.34, w: advW - 0.24, h: 0.32,
      fontFace: FONT_HEADING, fontSize: 10, bold: true, color: C.NAVY_DARK
    });

    slide3.addText(ac.desc, {
      x: ax + 0.12, y: 5.70, w: advW - 0.24, h: 1.05,
      fontFace: FONT_BODY, fontSize: 8.5, color: C.SLATE_MUTED, lineSpacingMultiple: 1.15, valign: 'top'
    });
  });

  slide3.addNotes(
    "Slide 3 presents our proposed solution: Voice Khata. Our core philosophy is simple: we are not just digitising the khata book, we are changing how a shopkeeper interacts with it. Instead of pausing to type, the shopkeeper simply speaks: 'Ramesh ka 340 rupaye udhaar.' The system captures the voice, extracts the name, amount, and transaction type, updates Ramesh's ledger, and speaks back: 'Ramesh ke khate mein 340 rupaye udhaar darj kiya gaya.' It takes under three seconds, requires no typing, and gives a spoken confirmation that both shopkeeper and customer hear clearly."
  );

  // =========================================================================
  // SLIDE 4 – ARCHITECTURE + TECH STACK
  // =========================================================================
  const slide4 = pres.addSlide();
  slide4.background = { color: C.BG_LIGHT };
  renderSlideHeader(
    slide4,
    '03 · ARCHITECTURE + TECH STACK',
    'How Voice Khata Works',
    'End-to-end system flow and proposed technology stack powered by Gnani API Platform.',
    4
  );

  // Top Area: Exact 9-Step Clean Architecture Flow
  slide4.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 1.58, w: 11.733, h: 2.30,
    rectRadius: 0.06,
    fill: { color: C.CARD_LIGHT },
    line: { color: C.BORDER_LIGHT, width: 1.2 }
  });

  slide4.addText('END-TO-END SYSTEM PIPELINE (SHOPKEEPER TO SPOKEN CONFIRMATION)', {
    x: 1.05, y: 1.70, w: 7.5, h: 0.24,
    fontFace: FONT_HEADING, fontSize: 8.5, bold: true, color: C.SLATE_DARK
  });

  // 9 Flow Nodes displayed in a clean, legible 2-row connected diagram or single wrapping path
  // Row 1: 5 nodes (Left to Right), Row 2: 4 nodes (Right to Left or Left to Right)
  // Let's make it a clean 5-step top row and 4-step bottom row!
  const row1Nodes = [
    { num: '1', title: 'Shopkeeper', sub: 'Speaks Command' },
    { num: '2', title: 'Mobile Mic', sub: 'Audio Capture' },
    { num: '3', title: 'WebSocket', sub: 'Audio Streaming' },
    { num: '4', title: 'Prisma v3.0', sub: 'Gnani STT Engine', hl: true },
    { num: '5', title: 'LLM / NLU', sub: 'Intent & Entity' }
  ];

  const row2Nodes = [
    { num: '9', title: 'Spoken Output', sub: 'To Shopkeeper' },
    { num: '8', title: 'Timbre v3.0', sub: 'Gnani TTS Engine', hl: true },
    { num: '7', title: 'Database', sub: 'Customer Records' },
    { num: '6', title: 'Backend Logic', sub: 'Validation & Ledger' }
  ];

  // Draw Row 1 (x: 1.05 to 11.5)
  const r1W = 1.95;
  const r1Gap = 0.45;
  row1Nodes.forEach((nd, i) => {
    const nx = 1.05 + (i * (r1W + r1Gap));
    slide4.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: nx, y: 2.02, w: r1W, h: 0.70,
      rectRadius: 0.04,
      fill: { color: nd.hl ? C.TEAL_BG : 'F8FAFC' },
      line: { color: nd.hl ? C.TEAL_PRIMARY : C.BORDER_LIGHT, width: nd.hl ? 1.4 : 1 }
    });

    slide4.addText(`${nd.num}. ${nd.title}`, {
      x: nx + 0.08, y: 2.06, w: r1W - 0.16, h: 0.32,
      fontFace: FONT_HEADING, fontSize: 9.5, bold: true, color: nd.hl ? C.TEAL_DARK : C.NAVY_DARK, align: 'center', valign: 'middle'
    });
    slide4.addText(nd.sub, {
      x: nx + 0.08, y: 2.36, w: r1W - 0.16, h: 0.28,
      fontFace: FONT_BODY, fontSize: 8, color: C.SLATE_MUTED, align: 'center', valign: 'top'
    });

    if (i < row1Nodes.length - 1) {
      slide4.addShape(pres.shapes.RIGHT_ARROW, {
        x: nx + r1W + 0.12, y: 2.26, w: 0.20, h: 0.18,
        fill: { color: C.TEAL_PRIMARY }, line: { color: C.TEAL_PRIMARY }
      });
    }
  });

  // Down Arrow from Node 5 to Node 6
  slide4.addShape(pres.shapes.DOWN_ARROW, {
    x: 1.05 + (4 * (r1W + r1Gap)) + (r1W / 2) - 0.09, y: 2.80, w: 0.18, h: 0.18,
    fill: { color: C.TEAL_PRIMARY }, line: { color: C.TEAL_PRIMARY }
  });

  // Draw Row 2 (Nodes 6, 7, 8, 9 running from Right to Left for a natural snake flow)
  // Position 4 (under 5): Node 6 (Backend Logic)
  // Position 3 (under 4): Node 7 (Database)
  // Position 2 (under 3): Node 8 (Timbre v3.0)
  // Position 1 (under 2): Node 9 (Spoken Confirmation)
  const r2Positions = [
    { nd: row2Nodes[3], pos: 4 }, // 6: Backend
    { nd: row2Nodes[2], pos: 3 }, // 7: DB
    { nd: row2Nodes[1], pos: 2 }, // 8: Timbre
    { nd: row2Nodes[0], pos: 1 }  // 9: Spoken Output
  ];

  r2Positions.forEach((item, idx) => {
    const nx = 1.05 + (item.pos * (r1W + r1Gap));
    const nd = item.nd;

    slide4.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: nx, y: 3.05, w: r1W, h: 0.70,
      rectRadius: 0.04,
      fill: { color: nd.hl ? C.GREEN_BG : 'F8FAFC' },
      line: { color: nd.hl ? C.GREEN_ACCENT : C.BORDER_LIGHT, width: nd.hl ? 1.4 : 1 }
    });

    slide4.addText(`${nd.num}. ${nd.title}`, {
      x: nx + 0.08, y: 3.09, w: r1W - 0.16, h: 0.32,
      fontFace: FONT_HEADING, fontSize: 9.5, bold: true, color: nd.hl ? C.GREEN_TEXT : C.NAVY_DARK, align: 'center', valign: 'middle'
    });
    slide4.addText(nd.sub, {
      x: nx + 0.08, y: 3.39, w: r1W - 0.16, h: 0.28,
      fontFace: FONT_BODY, fontSize: 8, color: C.SLATE_MUTED, align: 'center', valign: 'top'
    });

    // Arrow to the left (except last)
    if (idx < r2Positions.length - 1) {
      slide4.addShape(pres.shapes.LEFT_ARROW, {
        x: nx - 0.32, y: 3.30, w: 0.20, h: 0.18,
        fill: { color: C.TEAL_PRIMARY }, line: { color: C.TEAL_PRIMARY }
      });
    }
  });

  // Bottom Area: Technology Stack Shown Separately
  const techCards = [
    {
      category: 'Frontend Client',
      badge: 'Proposed Stack',
      badgeColor: 'F1F5F9',
      badgeText: C.SLATE_DARK,
      title: 'Mobile-Friendly Web App',
      points: [
        '• Responsive React / Web Interface',
        '• Web Audio API for raw mic streaming',
        '• Low-latency WebSocket client connection',
        '• Designed for low-cost Android phones'
      ]
    },
    {
      category: 'Speech AI Platform',
      badge: 'Gnani API Platform',
      badgeColor: C.TEAL_BG,
      badgeText: C.TEAL_DARK,
      title: 'Prisma v3.0 & Timbre v3.0',
      points: [
        '• Gnani Prisma v3.0: Streaming STT',
        '• Robust against kirana background noise',
        '• Gnani Timbre v3.0: Natural Indic TTS',
        '• Clear spoken voice confirmations'
      ]
    },
    {
      category: 'Intelligence & Parsing',
      badge: 'Proposed AI Logic',
      badgeColor: 'F1F5F9',
      badgeText: C.SLATE_DARK,
      title: 'LLM / Entity Understanding',
      points: [
        '• Prompted Transaction Parser',
        '• Extracts: Customer, Amount, Category',
        '• Handles code-mixed Indic numbers',
        '• Flags ambiguities for clarification'
      ]
    },
    {
      category: 'Backend & Database',
      badge: 'Proposed Backend',
      badgeColor: 'F1F5F9',
      badgeText: C.SLATE_DARK,
      title: 'Python FastAPI & Database',
      points: [
        '• Python FastAPI async endpoints',
        '• Relational DB (SQLite / PostgreSQL)',
        '• Customer ledger balances & audit logs',
        '• Validation & error handling logic'
      ]
    }
  ];

  const tcW = 2.76;
  const tcGap = 0.23;

  techCards.forEach((tc, idx) => {
    const tx = 0.8 + (idx * (tcW + tcGap));
    slide4.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: tx, y: 4.05, w: tcW, h: 2.82,
      rectRadius: 0.06,
      fill: { color: C.CARD_LIGHT },
      line: { color: C.BORDER_LIGHT, width: 1.2 }
    });

    slide4.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: tx + 0.15, y: 4.18, w: 1.5, h: 0.22,
      rectRadius: 0.03,
      fill: { color: tc.badgeColor },
      line: { color: C.BORDER_LIGHT, width: 1 }
    });
    slide4.addText(tc.badge, {
      x: tx + 0.15, y: 4.18, w: 1.5, h: 0.22,
      fontFace: FONT_HEADING, fontSize: 7, bold: true, color: tc.badgeText, align: 'center', valign: 'middle'
    });

    slide4.addText(tc.title, {
      x: tx + 0.15, y: 4.46, w: tcW - 0.3, h: 0.34,
      fontFace: FONT_HEADING, fontSize: 10.5, bold: true, color: C.NAVY_DARK, valign: 'top'
    });

    slide4.addText(tc.points.join('\n'), {
      x: tx + 0.15, y: 4.86, w: tcW - 0.3, h: 1.90,
      fontFace: FONT_BODY, fontSize: 8.5, color: C.SLATE_MUTED, lineSpacingMultiple: 1.22, valign: 'top'
    });
  });

  slide4.addNotes(
    "Slide 4 walks through our system flow and technology stack. The shopkeeper speaks into their mobile phone microphone. The audio is streamed in real time over WebSockets to Gnani Prisma v3.0 for speech-to-text. The transcribed text passes to our transaction understanding module, which extracts the customer name, amount, and credit type. Our proposed FastAPI backend validates the entry, updates the database records, and triggers Gnani Timbre v3.0 to synthesize a natural spoken confirmation. We have clearly labeled full-stack components like React and FastAPI as proposed, keeping Gnani's speech platform at the core."
  );

  // =========================================================================
  // SLIDE 5 – KEY FEATURES
  // =========================================================================
  const slide5 = pres.addSlide();
  slide5.background = { color: C.BG_LIGHT };
  renderSlideHeader(
    slide5,
    '04 · KEY FEATURES',
    'Designed Around the Kirana Counter',
    'Practical voice capabilities focused on everyday shop operations and customer interactions.',
    5
  );

  // Top Innovation Statement
  slide5.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 1.58, w: 11.733, h: 0.52,
    rectRadius: 0.04,
    fill: { color: C.TEAL_BG },
    line: { color: C.TEAL_BORDER, width: 1.2 }
  });
  slide5.addText('CORE INNOVATION:  "Hands-free, natural-language ledger management designed for everyday kirana shop operations."', {
    x: 1.05, y: 1.58, w: 11.2, h: 0.52,
    fontFace: FONT_HEADING, fontSize: 10.5, bold: true, color: C.TEAL_DARK,
    align: 'center', valign: 'middle'
  });

  // The 5 Exact Features (3 on Top, 2 on Bottom + Status Summary Card)
  const featuresList = [
    {
      num: '1',
      title: 'Voice-Based Transaction Entry',
      status: 'Partially Implemented (Prototype Flow)',
      statusColor: C.TEAL_BG,
      statusBorder: C.TEAL_BORDER,
      statusText: C.TEAL_DARK,
      desc: 'Record credit (udhaar) and payment entries simply by speaking. Operates hands-free so shopkeepers do not have to touch the screen while packing items.'
    },
    {
      num: '2',
      title: 'Spoken Amount & Language Understanding',
      status: 'Partially Implemented (In Development)',
      statusColor: C.TEAL_BG,
      statusBorder: C.TEAL_BORDER,
      statusText: C.TEAL_DARK,
      desc: 'Handles supported Indic-language speech, spoken currency numbers, and English code-mixing (e.g. "Ramesh ka 340 rupaye udhaar" or "teen sau chaalis").'
    },
    {
      num: '3',
      title: 'Customer-Wise Digital Ledger',
      status: 'Implemented Baseline',
      statusColor: C.GREEN_BG,
      statusBorder: C.GREEN_BORDER,
      statusText: C.GREEN_TEXT,
      desc: 'Maintains individual customer transaction records and running balances. Eliminates manual paper page flipping and arithmetic mistakes.'
    },
    {
      num: '4',
      title: 'Voice-Based Balance Queries',
      status: 'Planned Roadmap Feature',
      statusColor: C.AMBER_BG,
      statusBorder: C.AMBER_BORDER,
      statusText: C.AMBER_TEXT,
      desc: 'Shopkeepers can ask quick spoken questions such as "Ramesh ka kitna baki hai?" and receive instant spoken balance answers.'
    },
    {
      num: '5',
      title: 'Correction and Clarification',
      status: 'Planned Roadmap Feature',
      statusColor: C.AMBER_BG,
      statusBorder: C.AMBER_BORDER,
      statusText: C.AMBER_TEXT,
      desc: 'Prompts the shopkeeper to confirm unclear amounts or ambiguous customer names before saving, preventing accidental database entries.'
    }
  ];

  // Top Row: 3 Features
  const fW = 3.75;
  const fGap = 0.24;

  featuresList.slice(0, 3).forEach((feat, idx) => {
    const fx = 0.8 + (idx * (fW + fGap));
    slide5.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: fx, y: 2.24, w: fW, h: 2.22,
      rectRadius: 0.06,
      fill: { color: C.CARD_LIGHT },
      line: { color: C.BORDER_LIGHT, width: 1.2 }
    });

    slide5.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: fx + 0.15, y: 2.38, w: 2.4, h: 0.24,
      rectRadius: 0.04,
      fill: { color: feat.statusColor },
      line: { color: feat.statusBorder, width: 1 }
    });
    slide5.addText(feat.status, {
      x: fx + 0.15, y: 2.38, w: 2.4, h: 0.24,
      fontFace: FONT_HEADING, fontSize: 7, bold: true, color: feat.statusText, align: 'center', valign: 'middle'
    });

    slide5.addText(`${feat.num}. ${feat.title}`, {
      x: fx + 0.15, y: 2.70, w: fW - 0.3, h: 0.44,
      fontFace: FONT_HEADING, fontSize: 11, bold: true, color: C.NAVY_DARK, valign: 'top'
    });

    slide5.addText(feat.desc, {
      x: fx + 0.15, y: 3.18, w: fW - 0.3, h: 1.15,
      fontFace: FONT_BODY, fontSize: 8.5, color: C.SLATE_MUTED, lineSpacingMultiple: 1.2, valign: 'top'
    });
  });

  // Bottom Row: 2 Features (Left) + Honest Implementation Summary Card (Right)
  featuresList.slice(3, 5).forEach((feat, idx) => {
    const fx = 0.8 + (idx * (fW + fGap));
    slide5.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: fx, y: 4.60, w: fW, h: 2.26,
      rectRadius: 0.06,
      fill: { color: C.CARD_LIGHT },
      line: { color: C.BORDER_LIGHT, width: 1.2 }
    });

    slide5.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: fx + 0.15, y: 4.74, w: 2.4, h: 0.24,
      rectRadius: 0.04,
      fill: { color: feat.statusColor },
      line: { color: feat.statusBorder, width: 1 }
    });
    slide5.addText(feat.status, {
      x: fx + 0.15, y: 4.74, w: 2.4, h: 0.24,
      fontFace: FONT_HEADING, fontSize: 7, bold: true, color: feat.statusText, align: 'center', valign: 'middle'
    });

    slide5.addText(`${feat.num}. ${feat.title}`, {
      x: fx + 0.15, y: 5.06, w: fW - 0.3, h: 0.44,
      fontFace: FONT_HEADING, fontSize: 11, bold: true, color: C.NAVY_DARK, valign: 'top'
    });

    slide5.addText(feat.desc, {
      x: fx + 0.15, y: 5.54, w: fW - 0.3, h: 1.20,
      fontFace: FONT_BODY, fontSize: 8.5, color: C.SLATE_MUTED, lineSpacingMultiple: 1.2, valign: 'top'
    });
  });

  // Bottom Right: Implementation Status Legend & AI Role
  slide5.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.8 + (2 * (fW + fGap)), y: 4.60, w: fW, h: 2.26,
    rectRadius: 0.06,
    fill: { color: C.NAVY_DARK },
    line: { color: C.NAVY_BORDER, width: 1.2 }
  });

  slide5.addText('IMPLEMENTATION STATUS SUMMARY', {
    x: 0.8 + (2 * (fW + fGap)) + 0.2, y: 4.76, w: fW - 0.4, h: 0.26,
    fontFace: FONT_HEADING, fontSize: 9, bold: true, color: C.TEAL_VIBRANT
  });

  slide5.addText([
    { text: '• Implemented: ', options: { bold: true, color: C.GREEN_TEXT } },
    { text: 'Core customer-wise ledger schema & balance calculation logic.\n\n', options: { color: 'CBD5E1' } },
    { text: '• In Development: ', options: { bold: true, color: C.TEAL_VIBRANT } },
    { text: 'Voice transaction input pipeline & Indic numeral parsing.\n\n', options: { color: 'CBD5E1' } },
    { text: '• Planned: ', options: { bold: true, color: 'FDE047' } },
    { text: 'Spoken queries ("baki hai?") and automated voice clarification prompts.', options: { color: 'CBD5E1' } }
  ], {
    x: 0.8 + (2 * (fW + fGap)) + 0.2, y: 5.12, w: fW - 0.4, h: 1.62,
    fontFace: FONT_BODY, fontSize: 8.5, lineSpacingMultiple: 1.2, valign: 'top'
  });

  slide5.addNotes(
    "Slide 5 outlines our five key features, designed specifically around the physical realities of a kirana counter. First, voice-based credit and payment recording. Second, understanding spoken Indic amounts and code-mixed numbers. Third, maintaining customer-wise digital ledgers and running balances. Fourth, voice queries like 'Ramesh ka kitna baki hai?'. And fifth, voice clarification—if a customer name is ambiguous or an amount is unclear, the system asks for confirmation before committing. We have marked our current development status honestly, distinguishing our core baseline from planned roadmap features."
  );

  // =========================================================================
  // SLIDE 6 – IMPACT + FEASIBILITY
  // =========================================================================
  const slide6 = pres.addSlide();
  slide6.background = { color: C.BG_LIGHT };
  renderSlideHeader(
    slide6,
    '05 · IMPACT + FEASIBILITY',
    'A Practical Solution for Everyday Retail',
    'Real-world relevance, operational feasibility, and sensible deployment considerations.',
    6
  );

  const impactCols = [
    {
      title: 'Beneficiaries',
      badge: 'Target Users',
      points: [
        '• Small Kirana Shopkeepers: Everyday store owners managing credit books.',
        '• Regular Customers: Neighborhood buyers purchasing essentials on udhaar.',
        '• Non-Typing Owners: Shopkeepers who find typing on smartphone keyboards inconvenient.'
      ]
    },
    {
      title: 'Real-World Impact',
      badge: 'Practical Value',
      points: [
        '• Easier Recording: Record transactions by speaking during busy counter hours.',
        '• Organised Records: Digital customer-wise accounts replace fragile paper books.',
        '• Reduced Typing: Minimal physical screen contact while handling goods.',
        '• Clearer Balances: Spoken confirmation prevents mutual misunderstandings.'
      ]
    },
    {
      title: 'Feasibility',
      badge: 'Operational Ease',
      points: [
        '• Mobile-Friendly: Can run on standard, affordable Android smartphones.',
        '• Basic Hardware: Uses standard phone mic and 4G / Wi-Fi connection.',
        '• Gnani Speech APIs: Leverages established speech processing infrastructure.',
        '• Future Scope: Expandable to more shops and additional Indian languages.'
      ]
    },
    {
      title: 'Deployment & Costs',
      badge: 'Sensible Approach',
      points: [
        '• Application Hosting: Lightweight mobile web application deployment.',
        '• Backend & DB: Sized to store transaction volume without heavy infrastructure.',
        '• Gnani API Usage: Operating costs depend on actual speech minutes consumed.',
        '• Predictable Scaling: Costs stay proportional to real shopkeeper activity.'
      ]
    }
  ];

  const ipW = 2.76;
  const ipGap = 0.23;

  impactCols.forEach((col, idx) => {
    const ix = 0.8 + (idx * (ipW + ipGap));
    slide6.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: ix, y: 1.58, w: ipW, h: 5.28,
      rectRadius: 0.06,
      fill: { color: C.CARD_LIGHT },
      line: { color: C.BORDER_LIGHT, width: 1.2 }
    });

    slide6.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: ix + 0.15, y: 1.76, w: 1.5, h: 0.24,
      rectRadius: 0.04,
      fill: { color: C.TEAL_BG },
      line: { color: C.TEAL_BORDER, width: 1 }
    });
    slide6.addText(col.badge, {
      x: ix + 0.15, y: 1.76, w: 1.5, h: 0.24,
      fontFace: FONT_HEADING, fontSize: 7, bold: true, color: C.TEAL_DARK, align: 'center', valign: 'middle'
    });

    slide6.addText(col.title, {
      x: ix + 0.15, y: 2.10, w: ipW - 0.3, h: 0.38,
      fontFace: FONT_HEADING, fontSize: 12.5, bold: true, color: C.NAVY_DARK, valign: 'top'
    });

    slide6.addShape(pres.shapes.LINE, {
      x: ix + 0.15, y: 2.54, w: ipW - 0.3, h: 0,
      line: { color: C.BORDER_LIGHT, width: 1 }
    });

    slide6.addText(col.points.join('\n\n'), {
      x: ix + 0.15, y: 2.68, w: ipW - 0.3, h: 4.05,
      fontFace: FONT_BODY, fontSize: 8.5, color: C.SLATE_MUTED, lineSpacingMultiple: 1.24, valign: 'top'
    });
  });

  slide6.addNotes(
    "On Slide 6, we discuss real-world impact and feasibility without relying on invented numbers. Small kirana store owners and their customers are the direct beneficiaries. The real-world impact is practical: easier recording during busy hours, more organized customer records, and clearer balance tracking without manual math. Operationally, Voice Khata is highly feasible. It requires no specialized POS hardware—just the shopkeeper's existing phone and internet. With Gnani's API services, voice processing is offloaded to scalable cloud infrastructure, keeping deployment lightweight and costs aligned with actual usage."
  );

  // =========================================================================
  // SLIDE 7 – DEMO + CONCLUSION
  // =========================================================================
  const slide7 = pres.addSlide();
  slide7.background = { color: C.BG_LIGHT };
  renderSlideHeader(
    slide7,
    '06 · DEMO + CONCLUSION',
    'From Spoken Words to a Digital Khata',
    'Walkthrough of a sample voice transaction and our rationale for selection.',
    7
  );

  // Left Column: Proposed Workflow Demonstration (Clean Mockup Flow)
  const s7LeftW = 6.9;
  slide7.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 1.58, w: s7LeftW, h: 5.28,
    rectRadius: 0.06,
    fill: { color: C.CARD_LIGHT },
    line: { color: C.BORDER_LIGHT, width: 1.2 }
  });

  // Clear Label for Demo Status
  slide7.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 1.05, y: 1.76, w: 3.4, h: 0.24,
    rectRadius: 0.04,
    fill: { color: 'F1F5F9' },
    line: { color: 'CBD5E1', width: 1 }
  });
  slide7.addText('PROPOSED WORKFLOW DEMONSTRATION', {
    x: 1.05, y: 1.76, w: 3.4, h: 0.24,
    fontFace: FONT_HEADING, fontSize: 7, bold: true, color: C.SLATE_DARK, align: 'center', valign: 'middle'
  });

  slide7.addText('Sample Voice Transaction Execution', {
    x: 1.05, y: 2.08, w: 6.4, h: 0.32,
    fontFace: FONT_HEADING, fontSize: 13, bold: true, color: C.NAVY_DARK
  });

  // Box 1: INPUT
  slide7.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 1.05, y: 2.46, w: 6.4, h: 0.86,
    rectRadius: 0.04,
    fill: { color: C.TEAL_BG },
    line: { color: C.TEAL_BORDER, width: 1 }
  });
  slide7.addText([
    { text: 'INPUT (Shopkeeper Speaks into Phone Mic):\n', options: { bold: true, fontSize: 8.5, color: C.TEAL_DARK } },
    { text: '"Ramesh ka 340 rupaye udhaar."', options: { bold: true, fontSize: 12, color: C.NAVY_DARK, italic: true } },
    { text: '\n[Microphone captures speech and streams audio to Prisma v3.0 STT]', options: { fontSize: 7.5, color: C.SLATE_MUTED } }
  ], {
    x: 1.15, y: 2.50, w: 6.2, h: 0.78,
    fontFace: FONT_BODY, valign: 'middle'
  });

  // Box 2: UNDERSTANDING
  slide7.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 1.05, y: 3.42, w: 6.4, h: 0.86,
    rectRadius: 0.04,
    fill: { color: 'F8FAFC' },
    line: { color: C.BORDER_LIGHT, width: 1 }
  });
  slide7.addText([
    { text: 'UNDERSTANDING (Parsed Transaction Entities):\n', options: { bold: true, fontSize: 8.5, color: C.NAVY_DARK } },
    { text: 'Customer: ', options: { bold: true, fontSize: 9.5, color: C.SLATE_DARK } },
    { text: 'Ramesh   |   ', options: { color: C.TEAL_DARK, bold: true, fontSize: 9.5 } },
    { text: 'Transaction: ', options: { bold: true, fontSize: 9.5, color: C.SLATE_DARK } },
    { text: 'Credit (Udhaar)   |   ', options: { color: C.ROSE_TEXT, bold: true, fontSize: 9.5 } },
    { text: 'Amount: ', options: { bold: true, fontSize: 9.5, color: C.SLATE_DARK } },
    { text: '₹340', options: { color: C.NAVY_DARK, bold: true, fontSize: 9.5 } },
    { text: '\n[NLU parser extracts structured JSON for backend ledger validation]', options: { fontSize: 7.5, color: C.SLATE_MUTED } }
  ], {
    x: 1.15, y: 3.46, w: 6.2, h: 0.78,
    fontFace: FONT_BODY, valign: 'middle'
  });

  // Box 3: OUTPUT
  slide7.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 1.05, y: 4.38, w: 6.4, h: 0.94,
    rectRadius: 0.04,
    fill: { color: C.GREEN_BG },
    line: { color: C.GREEN_BORDER, width: 1.2 }
  });
  slide7.addText([
    { text: 'OUTPUT (Ledger Updated & Spoken Voice Confirmation):\n', options: { bold: true, fontSize: 8.5, color: C.GREEN_TEXT } },
    { text: '"Ramesh ke khate mein 340 rupaye udhaar darj kiya gaya."', options: { bold: true, fontSize: 11, color: C.NAVY_DARK, italic: true } },
    { text: '\n[Timbre v3.0 voice playback confirms transaction to shopkeeper and customer]', options: { fontSize: 7.5, color: C.SLATE_MUTED } }
  ], {
    x: 1.15, y: 4.42, w: 6.2, h: 0.86,
    fontFace: FONT_BODY, valign: 'middle'
  });

  // Sample Data Note
  slide7.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 1.05, y: 5.42, w: 6.4, h: 1.05,
    rectRadius: 0.04,
    fill: { color: 'F8FAFC' },
    line: { color: C.BORDER_LIGHT, width: 1 }
  });
  slide7.addText([
    { text: 'Sample Ledger Record (Demonstration Data):\n', options: { bold: true, fontSize: 8, color: C.SLATE_DARK } },
    { text: 'Customer: Ramesh  ·  Previous Balance: ₹780  ·  New Udhaar: +₹340  ·  Updated Balance: ₹1,120\n', options: { fontSize: 8, color: C.SLATE_MUTED } },
    { text: '* Note: Workflow demonstrated above reflects proposed prototype interaction.', options: { italic: true, fontSize: 7.5, color: C.SLATE_LIGHT } }
  ], {
    x: 1.15, y: 5.48, w: 6.2, h: 0.92,
    fontFace: FONT_BODY, valign: 'middle'
  });

  // Right Column: Conclusion & Selection Justification
  const s7RightW = 4.58;
  const s7RightX = 7.95;

  // Top Conclusion Card
  slide7.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: s7RightX, y: 1.58, w: s7RightW, h: 2.10,
    rectRadius: 0.06,
    fill: { color: C.NAVY_DARK },
    line: { color: C.TEAL_PRIMARY, width: 1.4 }
  });

  slide7.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: s7RightX + 0.25, y: 1.76, w: 1.5, h: 0.22,
    rectRadius: 0.03,
    fill: { color: '162B44' },
    line: { color: C.TEAL_PRIMARY, width: 1 }
  });
  slide7.addText('CONCLUSION', {
    x: s7RightX + 0.25, y: 1.76, w: 1.5, h: 0.22,
    fontFace: FONT_HEADING, fontSize: 7, bold: true, color: C.TEAL_VIBRANT, align: 'center', valign: 'middle'
  });

  slide7.addText('"Voice Khata makes everyday ledger management simpler through natural voice interaction."', {
    x: s7RightX + 0.25, y: 2.06, w: s7RightW - 0.5, h: 0.95,
    fontFace: FONT_HEADING, fontSize: 12.5, bold: true, color: C.WHITE, italic: true, lineSpacingMultiple: 1.15
  });

  slide7.addText('Applying conversational voice AI to a daily kirana task removes the typing barrier for local retailers.', {
    x: s7RightX + 0.25, y: 3.05, w: s7RightW - 0.5, h: 0.50,
    fontFace: FONT_BODY, fontSize: 8.5, color: 'CBD5E1', lineSpacingMultiple: 1.15
  });

  // Bottom Box: Why Our Idea Deserves Selection
  slide7.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: s7RightX, y: 3.82, w: s7RightW, h: 3.04,
    rectRadius: 0.06,
    fill: { color: C.CARD_LIGHT },
    line: { color: C.BORDER_LIGHT, width: 1.2 }
  });

  slide7.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: s7RightX + 0.25, y: 3.98, w: 2.5, h: 0.22,
    rectRadius: 0.03,
    fill: { color: C.TEAL_BG },
    line: { color: C.TEAL_BORDER, width: 1 }
  });
  slide7.addText('WHY OUR IDEA DESERVES SELECTION', {
    x: s7RightX + 0.25, y: 3.98, w: 2.5, h: 0.22,
    fontFace: FONT_HEADING, fontSize: 7, bold: true, color: C.TEAL_DARK, align: 'center', valign: 'middle'
  });

  slide7.addText([
    { text: '• Addresses a Real Retail Problem: ', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'Solves the physical inconvenience of typing during busy shop hours.\n\n', options: { color: C.SLATE_MUTED } },
    { text: '• Practical Voice Interaction: ', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'Applies voice technology to a daily, high-frequency task rather than as a novelty.\n\n', options: { color: C.SLATE_MUTED } },
    { text: '• Meaningful Use of Gnani.ai: ', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'Directly leverages Prisma v3.0 STT and Timbre v3.0 TTS for conversational Indic workflows.\n\n', options: { color: C.SLATE_MUTED } },
    { text: '• Clear Scope for Growth: ', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'Ready foundation to expand into more Indian languages and support local shops.', options: { color: C.SLATE_MUTED } }
  ], {
    x: s7RightX + 0.25, y: 4.28, w: s7RightW - 0.5, h: 2.45,
    fontFace: FONT_BODY, fontSize: 8.5, lineSpacingMultiple: 1.18, valign: 'top'
  });

  slide7.addNotes(
    "To wrap up on Slide 7, here is our proposed workflow demonstration. When a shopkeeper says 'Ramesh ka 340 rupaye udhaar', the system extracts Ramesh as the customer, credit as the type, and 340 rupees as the amount. The ledger updates, and the system speaks back: 'Ramesh ke khate mein 340 rupaye udhaar darj kiya gaya.' In conclusion: 'Voice Khata makes everyday ledger management simpler through natural voice interaction.' Our project addresses an authentic problem in local shops, uses Gnani's speech AI meaningfully, and provides a realistic foundation to help kirana store owners across India. Thank you judges and mentors. We are now happy to answer your questions."
  );

  // Write presentation to file
  const finalPath = path.resolve(__dirname, '..', 'Voice_Khata_Final_Hackathon_Presentation.pptx');
  await pres.writeFile({ fileName: finalPath });
  console.log('Final Presentation generated successfully at:', finalPath);
}

buildFinalPresentation().catch(err => {
  console.error('Error during presentation build:', err);
  process.exit(1);
});
