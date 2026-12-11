const path = require('path');
const pptxgen = require('pptxgenjs');

async function createPresentation() {
  const pres = new pptxgen();

  // Define 16:9 widescreen layout (13.333 x 7.5 inches)
  pres.defineLayout({ name: 'WIDE_16_9', width: 13.333, height: 7.5 });
  pres.layout = 'WIDE_16_9';

  // Professional Startup Palette (Deep Navy, Slate, Crisp Warm White, Teal Accents)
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
    ROSE_ACCENT: 'E11D48',
    ROSE_BG: 'FFF1F2',
    ROSE_BORDER: 'FDA4AF',
    ROSE_TEXT: '9F1239',
    GREEN_ACCENT: '059669',
    GREEN_BG: 'ECFDF5',
    GREEN_BORDER: 'A7F3D0',
    GREEN_TEXT: '065F46',
    AMBER_ACCENT: 'D97706',
    AMBER_BG: 'FEF3C7',
    AMBER_BORDER: 'FDE68A',
    AMBER_TEXT: '92400E',
    WHITE: 'FFFFFF'
  };

  const FONT_MAIN = 'Segoe UI';

  // Helper: Standard Slide Header for Slides 2-7
  function addSlideHeader(slide, category, title, subtitle, slideNum) {
    // Top category badge
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: 0.8, y: 0.40, w: 3.2, h: 0.28,
      rectRadius: 0.05,
      fill: { color: C.TEAL_BG },
      line: { color: C.TEAL_BORDER, width: 1 }
    });
    slide.addText(category, {
      x: 0.8, y: 0.40, w: 3.2, h: 0.28,
      fontFace: FONT_MAIN, fontSize: 8.5, bold: true, color: C.TEAL_DARK,
      align: 'center', valign: 'middle'
    });

    // Top Right Branding Tag
    slide.addText([
      { text: 'Voice Khata  ', options: { bold: true, color: C.NAVY_DARK } },
      { text: '·  PS2 (Gnani.ai)', options: { color: C.SLATE_LIGHT } }
    ], {
      x: 8.5, y: 0.40, w: 4.033, h: 0.28,
      fontFace: FONT_MAIN, fontSize: 9.5, align: 'right', valign: 'middle'
    });

    // Main Slide Title
    slide.addText(title, {
      x: 0.8, y: 0.72, w: 11.733, h: 0.42,
      fontFace: FONT_MAIN, fontSize: 20, bold: true, color: C.NAVY_DARK,
      valign: 'top'
    });

    // Subtitle / Framing Line
    slide.addText(subtitle, {
      x: 0.8, y: 1.15, w: 11.733, h: 0.26,
      fontFace: FONT_MAIN, fontSize: 10.5, color: C.SLATE_MUTED,
      valign: 'top'
    });

    // Header Divider Line
    slide.addShape(pres.shapes.LINE, {
      x: 0.8, y: 1.44, w: 11.733, h: 0,
      line: { color: C.BORDER_LIGHT, width: 1 }
    });

    // Footer Divider Line
    slide.addShape(pres.shapes.LINE, {
      x: 0.8, y: 7.02, w: 11.733, h: 0,
      line: { color: C.BORDER_LIGHT, width: 1 }
    });

    // Footer Text
    slide.addText('Hackathon Project Submission · PS2: Voice Khata (Gnani.ai) · Official Presentation Guide', {
      x: 0.8, y: 7.08, w: 8.5, h: 0.26,
      fontFace: FONT_MAIN, fontSize: 8.5, color: C.SLATE_LIGHT, valign: 'middle'
    });
    slide.addText(`Slide ${slideNum} of 7`, {
      x: 10.0, y: 7.08, w: 2.533, h: 0.26,
      fontFace: FONT_MAIN, fontSize: 8.5, bold: true, color: C.SLATE_LIGHT, align: 'right', valign: 'middle'
    });
  }

  // ==========================================
  // SLIDE 1 – TITLE
  // ==========================================
  const slide1 = pres.addSlide();
  slide1.background = { color: C.NAVY_DARK };

  // Top Teal Accent Strip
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
  slide1.addText('HACKATHON PRESENTATION · PROBLEM STATEMENT 2', {
    x: 0.8, y: 0.70, w: 4.8, h: 0.34,
    fontFace: FONT_MAIN, fontSize: 9, bold: true, color: C.TEAL_VIBRANT,
    align: 'center', valign: 'middle'
  });

  // Project Title
  slide1.addText('Voice Khata', {
    x: 0.8, y: 1.15, w: 5.6, h: 1.05,
    fontFace: FONT_MAIN, fontSize: 50, bold: true, color: C.WHITE,
    valign: 'middle'
  });

  // Tagline
  slide1.addText('Your Voice. Your Ledger. Your Business.', {
    x: 0.8, y: 2.25, w: 5.6, h: 0.42,
    fontFace: FONT_MAIN, fontSize: 18, bold: true, color: C.TEAL_VIBRANT,
    valign: 'top'
  });

  // Project Description
  slide1.addText(
    'A voice-based digital ledger tailored for Indian Kirana store owners to record credit (udhaar) and payment transactions naturally through Indic speech.',
    {
      x: 0.8, y: 2.75, w: 5.5, h: 0.72,
      fontFace: FONT_MAIN, fontSize: 11.5, color: 'CBD5E1',
      lineSpacingMultiple: 1.2, valign: 'top'
    }
  );

  // Metadata Card (Theme, PS2, Team Name, Team ID, College Name)
  slide1.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 3.65, w: 5.6, h: 3.05,
    rectRadius: 0.08,
    fill: { color: C.NAVY_CARD },
    line: { color: C.NAVY_BORDER, width: 1.2 }
  });

  slide1.addText('PROJECT & SUBMISSION DETAILS', {
    x: 1.05, y: 3.82, w: 5.1, h: 0.28,
    fontFace: FONT_MAIN, fontSize: 9.5, bold: true, color: C.TEAL_VIBRANT,
    valign: 'middle'
  });
  slide1.addShape(pres.shapes.LINE, {
    x: 1.05, y: 4.14, w: 5.1, h: 0,
    line: { color: C.NAVY_BORDER, width: 1 }
  });

  const metadataItems = [
    { label: 'Problem Statement:', val: 'PS2 – Voice Khata (Gnani.ai)' },
    { label: 'Theme:', val: '[Insert official hackathon theme]' },
    { label: 'Team Name:', val: '[Insert team name]' },
    { label: 'Team ID:', val: '[Insert team ID]' },
    { label: 'College Name:', val: '[Insert college name]' }
  ];

  metadataItems.forEach((item, idx) => {
    const yPos = 4.26 + (idx * 0.42);
    slide1.addText(item.label, {
      x: 1.05, y: yPos, w: 2.0, h: 0.34,
      fontFace: FONT_MAIN, fontSize: 9.5, bold: true, color: '94A3B8',
      valign: 'middle'
    });
    slide1.addText(item.val, {
      x: 3.05, y: yPos, w: 3.1, h: 0.34,
      fontFace: FONT_MAIN, fontSize: 9.5, bold: item.val.startsWith('['), color: item.val.startsWith('[') ? 'FDE047' : C.WHITE,
      valign: 'middle'
    });
  });

  slide1.addText('* Note: Bracketed fields are editable in PowerPoint for your team details.', {
    x: 1.05, y: 6.38, w: 5.1, h: 0.22,
    fontFace: FONT_MAIN, fontSize: 7.5, italic: true, color: '64748B', valign: 'middle'
  });

  // Right Side: Realistic Kirana Store Image Frame
  const kiranaImgPath = path.resolve(__dirname, 'kirana_store.jpg');
  slide1.addImage({
    path: kiranaImgPath,
    x: 6.75, y: 0.70, w: 5.78, h: 6.00
  });

  // Border overlay
  slide1.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 6.75, y: 0.70, w: 5.78, h: 6.00,
    rectRadius: 0.08,
    fill: { type: 'none' },
    line: { color: C.NAVY_BORDER, width: 2 }
  });

  // Caption Tag on bottom of image
  slide1.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 7.05, y: 6.05, w: 5.18, h: 0.52,
    rectRadius: 0.06,
    fill: { color: '0B192C', transparency: 10 },
    line: { color: C.TEAL_PRIMARY, width: 1 }
  });
  slide1.addText('Empowering 12M+ Indian Kirana Stores with Natural Voice AI', {
    x: 7.15, y: 6.05, w: 4.98, h: 0.52,
    fontFace: FONT_MAIN, fontSize: 9.5, bold: true, color: C.WHITE,
    align: 'center', valign: 'middle'
  });

  slide1.addNotes(
    "Good morning/afternoon, esteemed judges and mentors. Today we are excited to present our project 'Voice Khata – A Voice-Based Digital Ledger for Kirana Stores' under Problem Statement 2 powered by Gnani.ai.\n\nKirana stores form the economic backbone of Indian neighborhood commerce, yet record keeping remains slow and manual. Our solution harnesses conversational voice AI to make recording credit and payments as simple, hands-free, and natural as speaking to a customer. We look forward to presenting our problem analysis, proposed architecture, and roadmap."
  );

  // ==========================================
  // SLIDE 2 – PROBLEM + EXISTING GAP
  // ==========================================
  const slide2 = pres.addSlide();
  slide2.background = { color: C.BG_LIGHT };
  addSlideHeader(
    slide2,
    '01 · PROBLEM + EXISTING GAP',
    'Traditional Udhaar Bookkeeping & The Kirana Counter Dilemma',
    'Why paper ledgers and manual typing apps fail storekeepers during busy shop hours.',
    2
  );

  // Left Column: Traditional Reality & Who is Affected (w: 5.70)
  slide2.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 1.58, w: 5.7, h: 4.16,
    rectRadius: 0.06,
    fill: { color: C.CARD_LIGHT },
    line: { color: C.BORDER_LIGHT, width: 1.2 }
  });

  slide2.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 1.05, y: 1.76, w: 2.5, h: 0.28,
    rectRadius: 0.04,
    fill: { color: C.TEAL_BG },
    line: { color: C.TEAL_BORDER, width: 1 }
  });
  slide2.addText('THE KIRANA REALITY', {
    x: 1.05, y: 1.76, w: 2.5, h: 0.28,
    fontFace: FONT_MAIN, fontSize: 8.5, bold: true, color: C.TEAL_DARK, align: 'center', valign: 'middle'
  });

  slide2.addText('Informal Credit & Traditional Bahi Khata', {
    x: 1.05, y: 2.12, w: 5.2, h: 0.35,
    fontFace: FONT_MAIN, fontSize: 13.5, bold: true, color: C.NAVY_DARK
  });

  slide2.addText([
    { text: '• Traditional Red Khata Books:\n', options: { bold: true, color: C.NAVY_DARK, fontSize: 10 } },
    { text: 'Over 12M+ micro-retailers in India run largely on informal, trust-based credit ("Udhaar"), accounting for 30–50% of monthly kirana sales.\n\n', options: { color: C.SLATE_MUTED, fontSize: 9 } },
    { text: '• Manual Paper Scribbles:\n', options: { bold: true, color: C.NAVY_DARK, fontSize: 10 } },
    { text: 'Storekeepers manually jot down customer names, amounts, and grocery items in red-bound paper bahi-khatas between sales.\n\n', options: { color: C.SLATE_MUTED, fontSize: 9 } },
    { text: '• Who is Affected – Small Shopkeepers:\n', options: { bold: true, color: C.NAVY_DARK, fontSize: 10 } },
    { text: 'Suffer revenue loss from forgotten entries, mental fatigue during rush hours, and spend 30–45 minutes every evening manually tallying totals.\n\n', options: { color: C.SLATE_MUTED, fontSize: 9 } },
    { text: '• Who is Affected – Neighborhood Customers:\n', options: { bold: true, color: C.NAVY_DARK, fontSize: 10 } },
    { text: 'Lack real-time balance transparency, cannot verify past entries easily, and face awkward disputes over faded or illegible handwritten notes.', options: { color: C.SLATE_MUTED, fontSize: 9 } }
  ], {
    x: 1.05, y: 2.50, w: 5.2, h: 3.12,
    fontFace: FONT_MAIN, lineSpacingMultiple: 1.15, valign: 'top'
  });

  // Right Column: Current Solutions & Gaps (w: 5.73)
  slide2.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 6.8, y: 1.58, w: 5.73, h: 4.16,
    rectRadius: 0.06,
    fill: { color: C.CARD_LIGHT },
    line: { color: C.BORDER_LIGHT, width: 1.2 }
  });

  slide2.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 7.05, y: 1.76, w: 2.6, h: 0.28,
    rectRadius: 0.04,
    fill: { color: C.ROSE_BG },
    line: { color: C.ROSE_BORDER, width: 1 }
  });
  slide2.addText('CURRENT SOLUTIONS & GAPS', {
    x: 7.05, y: 1.76, w: 2.6, h: 0.28,
    fontFace: FONT_MAIN, fontSize: 8.5, bold: true, color: C.ROSE_TEXT, align: 'center', valign: 'middle'
  });

  slide2.addText('Why Existing Alternatives Fall Short', {
    x: 7.05, y: 2.12, w: 5.2, h: 0.35,
    fontFace: FONT_MAIN, fontSize: 13.5, bold: true, color: C.NAVY_DARK
  });

  // Sub-box 1: Paper Ledgers
  slide2.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 7.05, y: 2.52, w: 5.23, h: 1.42,
    rectRadius: 0.04,
    fill: { color: 'F8FAFC' },
    line: { color: C.BORDER_LIGHT, width: 1 }
  });
  slide2.addText([
    { text: '1. Traditional Paper Ledgers (Bahi Khata)\n', options: { bold: true, fontSize: 10, color: C.NAVY_DARK } },
    { text: '• Vulnerable to physical wear, water/oil spills, torn pages, and loss.\n• Human calculation mistakes during busy hours cause systematic deficits.\n• Zero searchability: flipping through 200 pages to check past credit wastes customer time.', options: { fontSize: 8.5, color: C.SLATE_MUTED } }
  ], {
    x: 7.15, y: 2.58, w: 5.0, h: 1.30,
    fontFace: FONT_MAIN, lineSpacingMultiple: 1.15, valign: 'top'
  });

  // Sub-box 2: Digital Typing Apps
  slide2.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 7.05, y: 4.10, w: 5.23, h: 1.50,
    rectRadius: 0.04,
    fill: { color: 'F8FAFC' },
    line: { color: C.BORDER_LIGHT, width: 1 }
  });
  slide2.addText([
    { text: '2. Standard Typing-Based Digital Apps\n', options: { bold: true, fontSize: 10, color: C.NAVY_DARK } },
    { text: '• Manual entry barrier: requires unlocking phone, searching contact, and typing digits.\n• Dusty/busy hands: shopkeepers weighing pulses, sugar, or handling cash cannot type.\n• Language & literacy friction: English UI menus and keyboard layouts alienate traditional and older store owners.', options: { fontSize: 8.5, color: C.SLATE_MUTED } }
  ], {
    x: 7.15, y: 4.16, w: 5.0, h: 1.38,
    fontFace: FONT_MAIN, lineSpacingMultiple: 1.15, valign: 'top'
  });

  // Bottom Callout: Peak Rush Hour Reality
  slide2.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 5.86, w: 11.733, h: 1.02,
    rectRadius: 0.06,
    fill: { color: C.ROSE_BG },
    line: { color: C.ROSE_BORDER, width: 1.2 }
  });
  slide2.addText([
    { text: 'CRITICAL GAP (RUSH HOUR BOTTLENECK): ', options: { bold: true, color: C.ROSE_TEXT, fontSize: 9.5 } },
    { text: 'During peak morning and evening shop hours, 5–10 customers line up simultaneously. If recording credit requires 30–45 seconds of touchscreen tapping or flipping paper pages, shopkeepers skip recording altogether. Transactions go unrecorded or miscalculated, directly eroding razor-thin store margins.', options: { color: C.SLATE_DARK, fontSize: 9 } }
  ], {
    x: 1.05, y: 5.92, w: 11.2, h: 0.88,
    fontFace: FONT_MAIN, lineSpacingMultiple: 1.18, valign: 'middle'
  });

  slide2.addNotes(
    "On Slide 2, we examine the problem and existing gaps. Over 12 million micro-retailers in India operate largely on credit (udhaar), which drives 30–50% of their sales. However, paper bahi-khatas are vulnerable to water damage, tearing, and calculation mistakes. Meanwhile, existing digital ledger apps require manual typing on a smartphone.\n\nIn a busy kirana store, shopkeepers' hands are occupied weighing pulses, bagging items, or handling cash. Pausing for 30–45 seconds to type names and numbers creates a major bottleneck. During morning and evening rush hours, transactions go unrecorded, directly causing financial loss. The gap is not digitisation alone—it is the lack of a frictionless, hands-free interaction."
  );

  // ==========================================
  // SLIDE 3 – PROPOSED SOLUTION
  // ==========================================
  const slide3 = pres.addSlide();
  slide3.background = { color: C.BG_LIGHT };
  addSlideHeader(
    slide3,
    '02 · PROPOSED SOLUTION',
    'Voice Khata: Voice-First Conversational Digital Ledger',
    'A hands-free digital accounting companion that records transactions as naturally as speaking.',
    3
  );

  // Top Banner: Core Value Proposition & Spoken Command Example
  slide3.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 1.58, w: 11.733, h: 0.85,
    rectRadius: 0.06,
    fill: { color: C.TEAL_BG },
    line: { color: C.TEAL_BORDER, width: 1.2 }
  });

  slide3.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 1.05, y: 1.72, w: 2.6, h: 0.28,
    rectRadius: 0.04,
    fill: { color: C.TEAL_PRIMARY },
    line: { color: C.TEAL_PRIMARY }
  });
  slide3.addText('NATURAL SPOKEN INPUT EXAMPLE', {
    x: 1.05, y: 1.72, w: 2.6, h: 0.28,
    fontFace: FONT_MAIN, fontSize: 8.5, bold: true, color: C.WHITE, align: 'center', valign: 'middle'
  });

  slide3.addText([
    { text: 'Shopkeeper Speaks: ', options: { bold: true, color: C.NAVY_DARK, fontSize: 13 } },
    { text: '"Ramesh ka 340 rupaye udhaar."', options: { bold: true, color: C.TEAL_DARK, fontSize: 13.5, italic: true } },
    { text: '   ➔   System Action: ', options: { bold: true, color: C.NAVY_DARK, fontSize: 11.5 } },
    { text: 'Extracts Customer ("Ramesh"), Action ("Credit / Udhaar"), and Amount ("₹340") in real time.', options: { color: C.SLATE_MUTED, fontSize: 10.5 } }
  ], {
    x: 3.8, y: 1.68, w: 8.5, h: 0.65,
    fontFace: FONT_MAIN, valign: 'middle'
  });

  // Central 5-Step Process Flow Cards
  const flowSteps = [
    { num: '1', title: 'Shopkeeper Speaks', desc: 'Shopkeeper taps mic and speaks naturally in Hindi/Hinglish.', tag: 'Audio Input' },
    { num: '2', title: 'Speech-to-Text', desc: 'Real-time WebSocket audio converted to text via Gnani Prisma v3.0.', tag: 'ASR Engine' },
    { num: '3', title: 'Entity Extraction', desc: 'Parser extracts Customer ("Ramesh"), Type ("Udhaar"), Amount ("₹340").', tag: 'NLU Intelligence' },
    { num: '4', title: 'Ledger Updated', desc: 'Database updates Ramesh’s running ledger instantly (e.g. +₹340).', tag: 'ACID Ledger DB' },
    { num: '5', title: 'Voice Confirmation', desc: 'Gnani Timbre v3.0 speaks back: "Ramesh ke khate mein ₹340 darj kiya."', tag: 'TTS Audio Out' }
  ];

  const cardW = 2.15;
  const gapW = 0.245;
  const startX = 0.8;

  flowSteps.forEach((st, i) => {
    const xPos = startX + (i * (cardW + gapW));

    slide3.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: xPos, y: 2.58, w: cardW, h: 2.25,
      rectRadius: 0.06,
      fill: { color: C.CARD_LIGHT },
      line: { color: C.BORDER_LIGHT, width: 1.2 }
    });

    // Step Number Badge
    slide3.addShape(pres.shapes.OVAL, {
      x: xPos + 0.15, y: 2.72, w: 0.36, h: 0.36,
      fill: { color: C.NAVY_DARK }, line: { color: C.NAVY_DARK }
    });
    slide3.addText(st.num, {
      x: xPos + 0.15, y: 2.72, w: 0.36, h: 0.36,
      fontFace: FONT_MAIN, fontSize: 10.5, bold: true, color: C.WHITE, align: 'center', valign: 'middle'
    });

    // Sub-tag
    slide3.addText(st.tag, {
      x: xPos + 0.58, y: 2.75, w: 1.45, h: 0.30,
      fontFace: FONT_MAIN, fontSize: 7.5, bold: true, color: C.TEAL_PRIMARY, valign: 'middle'
    });

    // Step Title
    slide3.addText(st.title, {
      x: xPos + 0.15, y: 3.16, w: 1.85, h: 0.40,
      fontFace: FONT_MAIN, fontSize: 10.5, bold: true, color: C.NAVY_DARK, valign: 'top'
    });

    // Step Description
    slide3.addText(st.desc, {
      x: xPos + 0.15, y: 3.58, w: 1.85, h: 1.15,
      fontFace: FONT_MAIN, fontSize: 8.5, color: C.SLATE_MUTED, lineSpacingMultiple: 1.15, valign: 'top'
    });

    // Connector Arrow between cards
    if (i < flowSteps.length - 1) {
      slide3.addShape(pres.shapes.RIGHT_ARROW, {
        x: xPos + cardW + 0.05, y: 3.58, w: 0.15, h: 0.22,
        fill: { color: C.TEAL_PRIMARY }, line: { color: C.TEAL_PRIMARY }
      });
    }
  });

  // Bottom Comparison Section: How Voice Khata Differs
  slide3.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 4.98, w: 11.733, h: 1.90,
    rectRadius: 0.06,
    fill: { color: C.CARD_LIGHT },
    line: { color: C.BORDER_LIGHT, width: 1 }
  });

  slide3.addText('HOW VOICE KHATA COMPARES (GROUNDED IN REALITY)', {
    x: 1.05, y: 5.10, w: 6.0, h: 0.26,
    fontFace: FONT_MAIN, fontSize: 9, bold: true, color: C.SLATE_DARK
  });

  const compCols = [
    {
      title: 'Traditional Paper Bahi Khata',
      points: '• 30–60s manual search & writing\n• High arithmetic mistake rate\n• Physical damage & no backups\n• Zero searchability during disputes',
      tag: 'Traditional'
    },
    {
      title: 'Typing-Based Digital Apps',
      points: '• 15–30s touchscreen tapping\n• Impossible with dusty/wet hands\n• English UI creates tech barrier\n• Silent screen updates only',
      tag: 'Existing Digital'
    },
    {
      title: 'Voice Khata (Proposed Solution)',
      points: '• Under 3 seconds hands-free voice command\n• 100% automated calculation & logging\n• Spoken audio confirmation for shopkeeper & customer\n• Zero typing or complex menu navigation required',
      tag: 'Our Innovation',
      highlight: true
    }
  ];

  compCols.forEach((col, idx) => {
    const colX = 1.05 + (idx * 3.8);
    slide3.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: colX, y: 5.40, w: 3.6, h: 1.34,
      rectRadius: 0.04,
      fill: { color: col.highlight ? C.TEAL_BG : 'F8FAFC' },
      line: { color: col.highlight ? C.TEAL_BORDER : C.BORDER_LIGHT, width: col.highlight ? 1.2 : 1 }
    });

    slide3.addText(col.title, {
      x: colX + 0.15, y: 5.48, w: 3.3, h: 0.24,
      fontFace: FONT_MAIN, fontSize: 9.5, bold: true, color: col.highlight ? C.TEAL_DARK : C.NAVY_DARK
    });

    slide3.addText(col.points, {
      x: colX + 0.15, y: 5.74, w: 3.3, h: 0.94,
      fontFace: FONT_MAIN, fontSize: 8, color: C.SLATE_MUTED, lineSpacingMultiple: 1.15, valign: 'top'
    });
  });

  slide3.addNotes(
    "Slide 3 introduces our proposed solution: Voice Khata. Instead of manual typing or paper scribbles, the shopkeeper simply speaks one natural sentence: 'Ramesh ka 340 rupaye udhaar.'\n\nThe 5-step flow works seamlessly: the shopkeeper speaks -> speech is converted to text via Gnani Prisma v3.0 -> transaction details (customer name, credit amount, intent) are extracted -> the digital ledger is updated -> and Gnani Timbre v3.0 speaks back an immediate voice confirmation: 'Ramesh ke khate mein ₹340 udhaar darj kiya gaya. Kul baki: ₹1,120.'\n\nThis hands-free process takes under 3 seconds, eliminates typing entirely, and provides audible confirmation so both shopkeeper and customer hear the exact transaction."
  );

  // ==========================================
  // SLIDE 4 – ARCHITECTURE + TECH STACK
  // ==========================================
  const slide4 = pres.addSlide();
  slide4.background = { color: C.BG_LIGHT };
  addSlideHeader(
    slide4,
    '03 · ARCHITECTURE + TECH STACK',
    'System Architecture Flow & Technology Stack',
    'End-to-end data pipeline with WebSocket streaming and the Gnani API Platform.',
    4
  );

  // Top Area: System Architecture Diagram (6 Connected Nodes)
  slide4.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 1.58, w: 11.733, h: 2.42,
    rectRadius: 0.06,
    fill: { color: C.CARD_LIGHT },
    line: { color: C.BORDER_LIGHT, width: 1.2 }
  });

  slide4.addText('END-TO-END ARCHITECTURAL FLOW (REAL-TIME WEBSOCKET PIPELINE)', {
    x: 1.05, y: 1.72, w: 7.0, h: 0.24,
    fontFace: FONT_MAIN, fontSize: 8.5, bold: true, color: C.SLATE_DARK
  });

  const archNodes = [
    { title: '1. Client Mic', sub: 'Mobile PWA\nWeb Audio API', tag: 'Audio Input' },
    { title: '2. Prisma v3.0', sub: 'Gnani STT Engine\nLive Stream ASR', tag: 'Speech-to-Text' },
    { title: '3. NLU Parser', sub: 'LLM / Entity NLU\nStructured JSON', tag: 'Intelligence' },
    { title: '4. Backend & DB', sub: 'Proposed FastAPI\nRelational DB', tag: 'Core Logic' },
    { title: '5. Timbre v3.0', sub: 'Gnani TTS Engine\nIndic Voice Audio', tag: 'Text-to-Speech' },
    { title: '6. Audio Out', sub: 'Speaker Output\nVoice Response', tag: 'Audio Feedback' }
  ];

  const nodeW = 1.72;
  const nodeGap = 0.28;
  const nodeStartX = 1.05;

  archNodes.forEach((node, i) => {
    const nx = nodeStartX + (i * (nodeW + nodeGap));

    slide4.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: nx, y: 2.06, w: nodeW, h: 1.72,
      rectRadius: 0.05,
      fill: { color: node.tag.includes('Speech') || node.tag.includes('Text-to-Speech') ? C.TEAL_BG : 'F8FAFC' },
      line: { color: node.tag.includes('Speech') || node.tag.includes('Text-to-Speech') ? C.TEAL_PRIMARY : C.BORDER_LIGHT, width: node.tag.includes('Speech') ? 1.4 : 1 }
    });

    // Tag
    slide4.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: nx + 0.12, y: 2.18, w: nodeW - 0.24, h: 0.22,
      rectRadius: 0.03,
      fill: { color: node.tag.includes('Speech') || node.tag.includes('Text-to-Speech') ? C.TEAL_PRIMARY : C.NAVY_DARK },
      line: { color: node.tag.includes('Speech') || node.tag.includes('Text-to-Speech') ? C.TEAL_PRIMARY : C.NAVY_DARK }
    });
    slide4.addText(node.tag, {
      x: nx + 0.12, y: 2.18, w: nodeW - 0.24, h: 0.22,
      fontFace: FONT_MAIN, fontSize: 6.8, bold: true, color: C.WHITE, align: 'center', valign: 'middle'
    });

    slide4.addText(node.title, {
      x: nx + 0.08, y: 2.48, w: nodeW - 0.16, h: 0.32,
      fontFace: FONT_MAIN, fontSize: 9.5, bold: true, color: C.NAVY_DARK, align: 'center', valign: 'middle'
    });

    slide4.addText(node.sub, {
      x: nx + 0.08, y: 2.84, w: nodeW - 0.16, h: 0.82,
      fontFace: FONT_MAIN, fontSize: 8, color: C.SLATE_MUTED, align: 'center', valign: 'top'
    });

    // Right Arrow
    if (i < archNodes.length - 1) {
      slide4.addShape(pres.shapes.RIGHT_ARROW, {
        x: nx + nodeW + 0.06, y: 2.82, w: 0.16, h: 0.20,
        fill: { color: C.TEAL_PRIMARY }, line: { color: C.TEAL_PRIMARY }
      });
    }
  });

  // Bottom Area: Detailed Tech Stack Breakdown (4 Structured Cards)
  const stackCards = [
    {
      title: 'Frontend Client (Proposed)',
      tag: 'Proposed Client',
      points: [
        '• Responsive Web App / PWA (React)',
        '• Web Audio API for raw mic streaming',
        '• Low-latency WebSocket client connection',
        '• Mobile-first UX for low-cost Android phones'
      ]
    },
    {
      title: 'Speech AI (Gnani Platform)',
      tag: 'Core Speech Engine',
      points: [
        '• Gnani Prisma v3.0: Multilingual STT streaming',
        '• Robust against kirana noise & Indic accents',
        '• Gnani Timbre v3.0: Natural Indic TTS synthesis',
        '• Instant spoken audio confirmation stream'
      ]
    },
    {
      title: 'Transaction NLU (Proposed)',
      tag: 'Proposed AI Logic',
      points: [
        '• LLM / Prompted Entity Parser',
        '• Extracts Customer, Amount, and Category',
        '• Resolves Indic numerals ("sau", "hazaar")',
        '• Flags ambiguous names for clarification'
      ]
    },
    {
      title: 'Backend & DB (Proposed)',
      tag: 'Proposed Backend',
      points: [
        '• Python (FastAPI / Uvicorn server)',
        '• Async WebSocket & REST endpoints',
        '• Relational DB (PostgreSQL / SQLite)',
        '• ACID-compliant customer ledger accounts'
      ]
    }
  ];

  const stackW = 2.76;
  const stackGap = 0.23;

  stackCards.forEach((sc, idx) => {
    const sx = 0.8 + (idx * (stackW + stackGap));

    slide4.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: sx, y: 4.14, w: stackW, h: 2.74,
      rectRadius: 0.06,
      fill: { color: C.CARD_LIGHT },
      line: { color: C.BORDER_LIGHT, width: 1.2 }
    });

    const isGnani = sc.tag === 'Core Speech Engine';
    slide4.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: sx + 0.15, y: 4.28, w: 1.45, h: 0.22,
      rectRadius: 0.03,
      fill: { color: isGnani ? C.TEAL_BG : 'F1F5F9' },
      line: { color: isGnani ? C.TEAL_BORDER : 'CBD5E1', width: 1 }
    });
    slide4.addText(sc.tag, {
      x: sx + 0.15, y: 4.28, w: 1.45, h: 0.22,
      fontFace: FONT_MAIN, fontSize: 7, bold: true, color: isGnani ? C.TEAL_DARK : C.SLATE_DARK, align: 'center', valign: 'middle'
    });

    slide4.addText(sc.title, {
      x: sx + 0.15, y: 4.56, w: stackW - 0.3, h: 0.35,
      fontFace: FONT_MAIN, fontSize: 10.5, bold: true, color: C.NAVY_DARK, valign: 'top'
    });

    slide4.addText(sc.points.join('\n'), {
      x: sx + 0.15, y: 4.96, w: stackW - 0.3, h: 1.76,
      fontFace: FONT_MAIN, fontSize: 8.5, color: C.SLATE_MUTED, lineSpacingMultiple: 1.22, valign: 'top'
    });
  });

  slide4.addNotes(
    "Slide 4 covers our system architecture and tech stack. The user speaks into a mobile web app. Using the Web Audio API, raw audio is streamed over WebSockets directly to Gnani Prisma v3.0 for real-time speech-to-text. The transcribed text is passed to an NLP/LLM parsing layer that extracts the customer name, amount, and transaction type. Our proposed Python FastAPI backend commits this transaction to the relational database and invokes Gnani Timbre v3.0 to synthesize a spoken audio confirmation that plays through the speaker.\n\nWe explicitly label frontend (React PWA), backend (FastAPI), and database (PostgreSQL/SQLite) as proposed technologies until full production implementation, highlighting Gnani's API platform as the core speech intelligence engine."
  );

  // ==========================================
  // SLIDE 5 – KEY FEATURES
  // ==========================================
  const slide5 = pres.addSlide();
  slide5.background = { color: C.BG_LIGHT };
  addSlideHeader(
    slide5,
    '04 · KEY FEATURES',
    'Core Capabilities & Conversational Intelligence',
    'Hands-free, natural-language ledger management designed around kirana counter constraints.',
    5
  );

  const featCards = [
    {
      num: '1',
      title: 'Voice-Based Credit & Payment Entry',
      status: 'Core Feature (Proposed / In Dev)',
      statusColor: C.GREEN_BG,
      statusBorder: C.GREEN_BORDER,
      statusText: C.GREEN_TEXT,
      desc: 'Hands-free logging of Udhaar (credit) and Jama (payment) in under 3 seconds. Shopkeepers speak naturally without touching the screen while packing groceries.'
    },
    {
      num: '2',
      title: 'Multilingual & Code-Mixed Understanding',
      status: 'Core Feature (Proposed / In Dev)',
      statusColor: C.GREEN_BG,
      statusBorder: C.GREEN_BORDER,
      statusText: C.GREEN_TEXT,
      desc: 'Accurately understands colloquial Hindi, Hinglish, and regional phrasing. Comprehends spoken numerals such as "derh sau" (150), "dhai hazaar" (2,500), and "paanch sau pachas" (550).'
    },
    {
      num: '3',
      title: 'Customer-Wise Ledger & Balance Tracking',
      status: 'Core Feature (Proposed / In Dev)',
      statusColor: C.GREEN_BG,
      statusBorder: C.GREEN_BORDER,
      statusText: C.GREEN_TEXT,
      desc: 'Maintains individual customer khata accounts with automated running balance updates. Prevents math errors and stores a tamper-proof chronological audit trail.'
    },
    {
      num: '4',
      title: 'Voice Queries & Daily Credit Summaries',
      status: 'Core / Extended (Planned)',
      statusColor: C.AMBER_BG,
      statusBorder: C.AMBER_BORDER,
      statusText: C.AMBER_TEXT,
      desc: 'Instant voice queries such as "Suresh ka kitna baki hai?" or "Aaj ka kul udhaar kitna hai?" providing immediate spoken answers and on-screen totals.'
    },
    {
      num: '5',
      title: 'Smart Voice Clarification & Conflict Resolution',
      status: 'Roadmap Enhancement (Planned)',
      statusColor: C.AMBER_BG,
      statusBorder: C.AMBER_BORDER,
      statusText: C.AMBER_TEXT,
      desc: 'When an utterance is ambiguous (e.g. multiple "Ramesh" in customer list, or missing amount), the system proactively prompts with a spoken question before committing.'
    }
  ];

  // Top 3 Features
  const topFeatW = 3.75;
  const topFeatGap = 0.24;

  featCards.slice(0, 3).forEach((fc, idx) => {
    const fx = 0.8 + (idx * (topFeatW + topFeatGap));

    slide5.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: fx, y: 1.58, w: topFeatW, h: 2.45,
      rectRadius: 0.06,
      fill: { color: C.CARD_LIGHT },
      line: { color: C.BORDER_LIGHT, width: 1.2 }
    });

    slide5.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: fx + 0.15, y: 1.74, w: 2.1, h: 0.24,
      rectRadius: 0.04,
      fill: { color: fc.statusColor },
      line: { color: fc.statusBorder, width: 1 }
    });
    slide5.addText(fc.status, {
      x: fx + 0.15, y: 1.74, w: 2.1, h: 0.24,
      fontFace: FONT_MAIN, fontSize: 7, bold: true, color: fc.statusText, align: 'center', valign: 'middle'
    });

    slide5.addText(`${fc.num}. ${fc.title}`, {
      x: fx + 0.15, y: 2.06, w: topFeatW - 0.3, h: 0.45,
      fontFace: FONT_MAIN, fontSize: 11, bold: true, color: C.NAVY_DARK, valign: 'top'
    });

    slide5.addText(fc.desc, {
      x: fx + 0.15, y: 2.56, w: topFeatW - 0.3, h: 1.35,
      fontFace: FONT_MAIN, fontSize: 8.5, color: C.SLATE_MUTED, lineSpacingMultiple: 1.2, valign: 'top'
    });
  });

  // Bottom 2 Features (Left side)
  featCards.slice(3, 5).forEach((fc, idx) => {
    const fx = 0.8 + (idx * (topFeatW + topFeatGap));

    slide5.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: fx, y: 4.18, w: topFeatW, h: 2.68,
      rectRadius: 0.06,
      fill: { color: C.CARD_LIGHT },
      line: { color: C.BORDER_LIGHT, width: 1.2 }
    });

    slide5.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: fx + 0.15, y: 4.34, w: 2.2, h: 0.24,
      rectRadius: 0.04,
      fill: { color: fc.statusColor },
      line: { color: fc.statusBorder, width: 1 }
    });
    slide5.addText(fc.status, {
      x: fx + 0.15, y: 4.34, w: 2.2, h: 0.24,
      fontFace: FONT_MAIN, fontSize: 7, bold: true, color: fc.statusText, align: 'center', valign: 'middle'
    });

    slide5.addText(`${fc.num}. ${fc.title}`, {
      x: fx + 0.15, y: 4.66, w: topFeatW - 0.3, h: 0.45,
      fontFace: FONT_MAIN, fontSize: 11, bold: true, color: C.NAVY_DARK, valign: 'top'
    });

    slide5.addText(fc.desc, {
      x: fx + 0.15, y: 5.16, w: topFeatW - 0.3, h: 1.55,
      fontFace: FONT_MAIN, fontSize: 8.5, color: C.SLATE_MUTED, lineSpacingMultiple: 1.2, valign: 'top'
    });
  });

  // Bottom Right: Role of AI & Innovation Highlight (w: 3.75)
  slide5.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 8.78, y: 4.18, w: 3.75, h: 2.68,
    rectRadius: 0.06,
    fill: { color: C.NAVY_DARK },
    line: { color: C.TEAL_PRIMARY, width: 1.4 }
  });

  slide5.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 8.98, y: 4.34, w: 2.2, h: 0.24,
    rectRadius: 0.04,
    fill: { color: '162B44' },
    line: { color: C.TEAL_PRIMARY, width: 1 }
  });
  slide5.addText('ROLE OF AI & AUTOMATION', {
    x: 8.98, y: 4.34, w: 2.2, h: 0.24,
    fontFace: FONT_MAIN, fontSize: 7, bold: true, color: C.TEAL_VIBRANT, align: 'center', valign: 'middle'
  });

  slide5.addText('Hands-Free Kirana Innovation', {
    x: 8.98, y: 4.66, w: 3.35, h: 0.35,
    fontFace: FONT_MAIN, fontSize: 11.5, bold: true, color: C.WHITE, valign: 'top'
  });

  slide5.addText([
    { text: '• Overcoming the Typing Barrier:\n', options: { bold: true, color: C.TEAL_VIBRANT } },
    { text: 'Traditional digital ledgers demand physical typing, which fails at the counter. Voice AI eliminates manual UI friction entirely.\n\n', options: { color: 'CBD5E1' } },
    { text: '• Ambient Voice Automation:\n', options: { bold: true, color: C.TEAL_VIBRANT } },
    { text: 'Speech recognition replaces keyboard typing; NLU replaces multi-screen navigation; and Indic speech synthesis replaces screen reading.', options: { color: 'CBD5E1' } }
  ], {
    x: 8.98, y: 5.08, w: 3.35, h: 1.65,
    fontFace: FONT_MAIN, fontSize: 8.5, lineSpacingMultiple: 1.2, valign: 'top'
  });

  slide5.addNotes(
    "Slide 5 outlines our five key features. Feature 1 enables hands-free logging of both credit and payments. Feature 2 is our multilingual and code-mixed engine, capable of understanding spoken numerals like 'derh sau' or 'paanch sau'. Feature 3 provides customer-wise accounts with automated running balances. Feature 4 allows spoken queries like 'Suresh ka balance kitna hai?' or 'Aaj ka kul udhaar kitna hai?'. And Feature 5 is our planned smart voice clarification—if two customers share a common name like Ramesh, the system prompts the shopkeeper to clarify before saving.\n\nWe clearly distinguish core baseline features from planned roadmap enhancements and highlight how conversational AI eliminates manual keyboard typing entirely."
  );

  // ==========================================
  // SLIDE 6 – IMPACT + FEASIBILITY
  // ==========================================
  const slide6 = pres.addSlide();
  slide6.background = { color: C.BG_LIGHT };
  addSlideHeader(
    slide6,
    '05 · IMPACT + FEASIBILITY',
    'Real-World Impact, Scalability & Implementation Feasibility',
    'A practical, low-overhead voice solution engineered for grassroots Indian micro-merchants.',
    6
  );

  const impactPillars = [
    {
      title: 'Target Beneficiaries',
      tag: 'Grassroots Reach',
      points: [
        '• Small Kirana Retailers: Over 12M+ micro-store owners, local grocers, and dairy booths.',
        '• Neighborhood Customers: Regular shoppers gain transparent, dispute-free balance tracking.',
        '• Non-Tech-Savvy Owners: Overcomes literacy and typing barriers for older shopkeepers.'
      ]
    },
    {
      title: 'Real-World Impact',
      tag: 'Measurable Value',
      points: [
        '• Zero Unrecorded Sales: Eliminates lost transactions during morning/evening rush hours.',
        '• Error-Free Ledgers: Automated math prevents accidental credit miscalculations.',
        '• Saves 30–45 Mins Daily: Eliminates exhausting late-night manual ledger reconciliation.',
        '• Dual-Party Transparency: Spoken confirmations build customer trust and resolve disputes.'
      ]
    },
    {
      title: 'Technical Feasibility',
      tag: 'Low-Overhead Tech',
      points: [
        '• Zero New Hardware: Runs directly as a lightweight PWA on affordable Android smartphones.',
        '• Standard Connectivity: Compressed audio streams efficiently over 4G mobile data / Wi-Fi.',
        '• Gnani API Platform: Utilizes battle-tested, Indic-specialized speech infrastructure.'
      ]
    },
    {
      title: 'Deployment & Scaling',
      tag: 'Viable Architecture',
      points: [
        '• Pay-As-You-Go Speech APIs: Operational costs scale proportionally with transaction volume.',
        '• Lightweight Hosting: Containerized backend runs cost-effectively on entry-level cloud nodes.',
        '• Indic Language Scaling: Expandable across Kannada, Tamil, Telugu, Marathi via Gnani.ai.'
      ]
    }
  ];

  const pilW = 2.76;
  const pilGap = 0.23;

  impactPillars.forEach((pil, idx) => {
    const px = 0.8 + (idx * (pilW + pilGap));

    slide6.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: px, y: 1.58, w: pilW, h: 5.28,
      rectRadius: 0.06,
      fill: { color: C.CARD_LIGHT },
      line: { color: C.BORDER_LIGHT, width: 1.2 }
    });

    slide6.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: px + 0.15, y: 1.76, w: 1.6, h: 0.24,
      rectRadius: 0.04,
      fill: { color: C.TEAL_BG },
      line: { color: C.TEAL_BORDER, width: 1 }
    });
    slide6.addText(pil.tag, {
      x: px + 0.15, y: 1.76, w: 1.6, h: 0.24,
      fontFace: FONT_MAIN, fontSize: 7, bold: true, color: C.TEAL_DARK, align: 'center', valign: 'middle'
    });

    slide6.addText(pil.title, {
      x: px + 0.15, y: 2.10, w: pilW - 0.3, h: 0.40,
      fontFace: FONT_MAIN, fontSize: 12.5, bold: true, color: C.NAVY_DARK, valign: 'top'
    });

    slide6.addShape(pres.shapes.LINE, {
      x: px + 0.15, y: 2.54, w: pilW - 0.3, h: 0,
      line: { color: C.BORDER_LIGHT, width: 1 }
    });

    slide6.addText(pil.points.join('\n\n'), {
      x: px + 0.15, y: 2.68, w: pilW - 0.3, h: 4.05,
      fontFace: FONT_MAIN, fontSize: 8.5, color: C.SLATE_MUTED, lineSpacingMultiple: 1.22, valign: 'top'
    });
  });

  slide6.addNotes(
    "On Slide 6, we address real-world impact and feasibility without claiming inflated or unverified numbers. Small kirana store owners and their customers are the primary beneficiaries. Real-world impact comes from eliminating unrecorded transactions during rush hours, preventing arithmetic mistakes, and saving 30 to 45 minutes of manual bookkeeping every evening.\n\nFrom a feasibility standpoint, shopkeepers do not need to buy barcode scanners or dedicated POS hardware—they simply use their existing mobile phone browser over standard 4G or Wi-Fi. By utilizing Gnani.ai's pay-per-use speech APIs and a lightweight backend, operating costs remain strictly proportional to actual usage, providing an accessible pathway to scale across multiple Indian languages."
  );

  // ==========================================
  // SLIDE 7 – DEMO + CONCLUSION (PROTOTYPE WORKFLOW)
  // ==========================================
  const slide7 = pres.addSlide();
  slide7.background = { color: C.BG_LIGHT };
  addSlideHeader(
    slide7,
    '06 · DEMO SIMULATION + CONCLUSION',
    'Proposed Interactive Workflow & Hackathon Conclusion',
    'A complete voice transaction cycle and why Voice Khata deserves selection.',
    7
  );

  // Left Side: Proposed Prototype Interaction Simulation (w: 6.9)
  slide7.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.8, y: 1.58, w: 6.9, h: 5.28,
    rectRadius: 0.06,
    fill: { color: C.CARD_LIGHT },
    line: { color: C.BORDER_LIGHT, width: 1.2 }
  });

  slide7.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 1.05, y: 1.76, w: 3.3, h: 0.24,
    rectRadius: 0.04,
    fill: { color: 'F1F5F9' },
    line: { color: 'CBD5E1', width: 1 }
  });
  slide7.addText('PROPOSED INTERACTIVE PROTOTYPE WORKFLOW', {
    x: 1.05, y: 1.76, w: 3.3, h: 0.24,
    fontFace: FONT_MAIN, fontSize: 7, bold: true, color: C.SLATE_DARK, align: 'center', valign: 'middle'
  });

  slide7.addText('Transaction Simulation: Voice to Verified Ledger', {
    x: 1.05, y: 2.08, w: 6.4, h: 0.32,
    fontFace: FONT_MAIN, fontSize: 13, bold: true, color: C.NAVY_DARK
  });

  // Step 1: Voice Input Box
  slide7.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 1.05, y: 2.46, w: 6.4, h: 0.82,
    rectRadius: 0.04,
    fill: { color: C.TEAL_BG },
    line: { color: C.TEAL_BORDER, width: 1 }
  });
  slide7.addText([
    { text: 'Step 1: Spoken Command (Input Audio)\n', options: { bold: true, fontSize: 8.5, color: C.TEAL_DARK } },
    { text: '"Ramesh ka 340 rupaye udhaar."', options: { bold: true, fontSize: 11, color: C.NAVY_DARK, italic: true } },
    { text: '  [Microphone streams raw audio via WebSockets to Gnani Prisma v3.0]', options: { fontSize: 7.5, color: C.SLATE_MUTED } }
  ], {
    x: 1.15, y: 2.50, w: 6.2, h: 0.74,
    fontFace: FONT_MAIN, valign: 'middle'
  });

  // Step 2: Extracted Data Chips
  slide7.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 1.05, y: 3.38, w: 6.4, h: 0.82,
    rectRadius: 0.04,
    fill: { color: 'F8FAFC' },
    line: { color: C.BORDER_LIGHT, width: 1 }
  });
  slide7.addText([
    { text: 'Step 2: Prisma v3.0 STT & Parsing (Structured Transaction)\n', options: { bold: true, fontSize: 8.5, color: C.NAVY_DARK } },
    { text: 'Customer: ', options: { bold: true, fontSize: 9, color: C.SLATE_DARK } },
    { text: 'Ramesh Sharma   |   ', options: { color: C.TEAL_DARK, bold: true, fontSize: 9 } },
    { text: 'Type: ', options: { bold: true, fontSize: 9, color: C.SLATE_DARK } },
    { text: 'Udhaar (Credit)   |   ', options: { color: C.ROSE_TEXT, bold: true, fontSize: 9 } },
    { text: 'Amount: ', options: { bold: true, fontSize: 9, color: C.SLATE_DARK } },
    { text: '₹340.00', options: { color: C.NAVY_DARK, bold: true, fontSize: 9 } }
  ], {
    x: 1.15, y: 3.42, w: 6.2, h: 0.74,
    fontFace: FONT_MAIN, valign: 'middle'
  });

  // Step 3: Ledger State Update
  slide7.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 1.05, y: 4.30, w: 6.4, h: 0.82,
    rectRadius: 0.04,
    fill: { color: 'F8FAFC' },
    line: { color: C.BORDER_LIGHT, width: 1 }
  });
  slide7.addText([
    { text: 'Step 3: Ledger Commitment & Balance Update\n', options: { bold: true, fontSize: 8.5, color: C.NAVY_DARK } },
    { text: 'Previous Balance: ₹780.00  ➔  ', options: { fontSize: 9, color: C.SLATE_MUTED } },
    { text: 'New Total Udhaar: ₹1,120.00', options: { bold: true, fontSize: 10, color: C.GREEN_TEXT } },
    { text: '  [ACID DB commit with audit timestamp]', options: { fontSize: 7.5, color: C.SLATE_MUTED } }
  ], {
    x: 1.15, y: 4.34, w: 6.2, h: 0.74,
    fontFace: FONT_MAIN, valign: 'middle'
  });

  // Step 4: Spoken Confirmation
  slide7.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 1.05, y: 5.22, w: 6.4, h: 0.92,
    rectRadius: 0.04,
    fill: { color: C.GREEN_BG },
    line: { color: C.GREEN_BORDER, width: 1.2 }
  });
  slide7.addText([
    { text: 'Step 4: Gnani Timbre v3.0 Audio Feedback (Spoken Confirmation)\n', options: { bold: true, fontSize: 8.5, color: C.GREEN_TEXT } },
    { text: '"Ramesh ke khate mein ₹340 udhaar darj kiya gaya. Kul baki: ₹1,120."', options: { bold: true, fontSize: 10.5, color: C.NAVY_DARK, italic: true } },
    { text: '\n[Spoken feedback audible to both shopkeeper and customer for instant trust]', options: { fontSize: 7.5, color: C.SLATE_MUTED } }
  ], {
    x: 1.15, y: 5.26, w: 6.2, h: 0.84,
    fontFace: FONT_MAIN, valign: 'middle'
  });

  slide7.addText('* Label: Proposed interactive workflow and prototype interface simulation.', {
    x: 1.05, y: 6.55, w: 6.4, h: 0.22,
    fontFace: FONT_MAIN, fontSize: 7.5, italic: true, color: C.SLATE_LIGHT
  });

  // Right Side: Conclusion & Why Voice Khata Deserves Selection (w: 4.6)
  // Top Conclusion Box
  slide7.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 7.95, y: 1.58, w: 4.58, h: 2.15,
    rectRadius: 0.06,
    fill: { color: C.NAVY_DARK },
    line: { color: C.TEAL_PRIMARY, width: 1.4 }
  });

  slide7.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 8.2, y: 1.76, w: 1.5, h: 0.22,
    rectRadius: 0.03,
    fill: { color: '162B44' },
    line: { color: C.TEAL_PRIMARY, width: 1 }
  });
  slide7.addText('CORE CONCLUSION', {
    x: 8.2, y: 1.76, w: 1.5, h: 0.22,
    fontFace: FONT_MAIN, fontSize: 7, bold: true, color: C.TEAL_VIBRANT, align: 'center', valign: 'middle'
  });

  slide7.addText('"Voice Khata makes everyday ledger management simpler through natural voice interaction."', {
    x: 8.2, y: 2.08, w: 4.1, h: 0.95,
    fontFace: FONT_MAIN, fontSize: 12.5, bold: true, color: C.WHITE, italic: true, lineSpacingMultiple: 1.15
  });

  slide7.addText('Conversational AI transforms micro-retail by meeting store owners where they are—without imposing foreign UI complexities or typing burdens.', {
    x: 8.2, y: 3.08, w: 4.1, h: 0.55,
    fontFace: FONT_MAIN, fontSize: 8.5, color: 'CBD5E1', lineSpacingMultiple: 1.15
  });

  // Bottom Why Deserves Selection Box
  slide7.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 7.95, y: 3.88, w: 4.58, h: 2.98,
    rectRadius: 0.06,
    fill: { color: C.CARD_LIGHT },
    line: { color: C.BORDER_LIGHT, width: 1.2 }
  });

  slide7.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 8.2, y: 4.06, w: 2.4, h: 0.22,
    rectRadius: 0.03,
    fill: { color: C.TEAL_BG },
    line: { color: C.TEAL_BORDER, width: 1 }
  });
  slide7.addText('WHY VOICE KHATA DESERVES SELECTION', {
    x: 8.2, y: 4.06, w: 2.4, h: 0.22,
    fontFace: FONT_MAIN, fontSize: 7, bold: true, color: C.TEAL_DARK, align: 'center', valign: 'middle'
  });

  slide7.addText([
    { text: '1. Solves a Genuine Retail Bottleneck: ', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'Directly addresses the high-pressure rush-hour friction where traditional paper bahi-khata and typing apps fail.\n\n', options: { color: C.SLATE_MUTED } },
    { text: '2. Deep Integration of Gnani.ai Platform: ', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'Meaningfully leverages Gnani Prisma v3.0 STT and Timbre v3.0 TTS for accurate Indic speech recognition and synthesis.\n\n', options: { color: C.SLATE_MUTED } },
    { text: '3. Pragmatic & Scalable: ', options: { bold: true, color: C.NAVY_DARK } },
    { text: 'Zero hardware barrier, low operational overhead, and ready to scale across millions of stores in 10+ Indian languages.', options: { color: C.SLATE_MUTED } }
  ], {
    x: 8.2, y: 4.38, w: 4.1, h: 2.36,
    fontFace: FONT_MAIN, fontSize: 8.5, lineSpacingMultiple: 1.2, valign: 'top'
  });

  slide7.addNotes(
    "To conclude on Slide 7: Voice Khata shows that conversational speech AI can solve everyday operational problems for India's micro-merchants. In our proposed workflow, a single 3-second spoken sentence replaces 5 manual touchscreen interactions. As shown in the simulation, saying 'Ramesh ka 340 rupaye udhaar' immediately transcribes, logs, and confirms the updated balance: 'Ramesh ke khate mein ₹340 udhaar darj kiya gaya. Kul baki: ₹1,120.'\n\nVoice Khata deserves selection because it addresses an urgent problem for 12 million kirana stores using Gnani.ai's speech intelligence, without demanding new hardware or complex training. In conclusion: 'Voice Khata makes everyday ledger management simpler through natural voice interaction.' Thank you judges and mentors for your time. We are now open for questions."
  );

  // Save the presentation
  const outPath = path.resolve(__dirname, '..', 'Voice_Khata_Hackathon_Presentation.pptx');
  await pres.writeFile({ fileName: outPath });
  console.log('Presentation generated successfully at:', outPath);
}

createPresentation().catch(err => {
  console.error('Error generating presentation:', err);
  process.exit(1);
});
