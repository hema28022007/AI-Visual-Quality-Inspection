const fs = require('fs');
const path = require('path');
const JSZip = require('./node_modules/jszip');

async function updatePresentation() {
  const inputBuffer = fs.readFileSync(path.resolve('..', 'attached_input.pptx'));
  const zip = await JSZip.loadAsync(inputBuffer);

  console.log('Loaded attached_input.pptx successfully.');

  // Check Slide 1
  const slide1Xml = await zip.file('ppt/slides/slide1.xml').async('string');
  console.log('Slide 1 verified. Length:', slide1Xml.length);
  // We do NOT modify slide 1 at all!

  // Team header shape to inject on Slides 2-7
  // Position: centered at x=5.10 in (4663440 EMUs), y=0.38 in (347472 EMUs), w=3.13 in (2865120 EMUs), h=0.28 in (256032 EMUs)
  // Matching the category badge style with Teal BG F0FDFA, line 99F6E4, text 0B192C in 13pt bold Segoe UI
  function createTeamHeaderShape(newId) {
    return `<p:sp>
  <p:nvSpPr>
    <p:cNvPr id="${newId}" name="TeamHeaderBadge"/>
    <p:cNvSpPr/>
    <p:nvPr/>
  </p:nvSpPr>
  <p:spPr>
    <a:xfrm>
      <a:off x="4663440" y="347472"/>
      <a:ext cx="2865120" cy="256032"/>
    </a:xfrm>
    <a:prstGeom prst="roundRect">
      <a:avLst>
        <a:gd name="adj" fmla="val 14706"/>
      </a:avLst>
    </a:prstGeom>
    <a:solidFill>
      <a:srgbClr val="F0FDFA"/>
    </a:solidFill>
    <a:ln w="12700">
      <a:solidFill>
        <a:srgbClr val="99F6E4"/>
      </a:solidFill>
      <a:prstDash val="solid"/>
    </a:ln>
  </p:spPr>
  <p:txBody>
    <a:bodyPr wrap="square" rtlCol="0" anchor="ctr"/>
    <a:lstStyle/>
    <a:p>
      <a:pPr algn="ctr" indent="0" marL="0"><a:buNone/></a:pPr>
      <a:r>
        <a:rPr lang="en-US" sz="1300" b="1" dirty="0">
          <a:solidFill><a:srgbClr val="0B192C"/></a:solidFill>
          <a:latin typeface="Segoe UI" pitchFamily="34" charset="0"/>
          <a:ea typeface="Segoe UI" pitchFamily="34" charset="-122"/>
          <a:cs typeface="Segoe UI" pitchFamily="34" charset="-120"/>
        </a:rPr>
        <a:t>ALPHA INNOVATORS</a:t>
      </a:r>
      <a:endParaRPr lang="en-US" sz="1300" dirty="0"/>
    </a:p>
  </p:txBody>
</p:sp>`;
  }

  // Process Slides 2 to 7
  for (let s = 2; s <= 7; s++) {
    const slidePath = `ppt/slides/slide${s}.xml`;
    let xml = await zip.file(slidePath).async('string');

    // Find the highest id in the slide
    const ids = [...xml.matchAll(/id="(\d+)"/g)].map(m => parseInt(m[1]));
    const maxId = ids.length > 0 ? Math.max(...ids) : 50;
    const teamShape = createTeamHeaderShape(maxId + 1);

    // Insert the team header shape before </p:spTree>
    xml = xml.replace('</p:spTree>', `${teamShape}</p:spTree>`);

    // Now update font sizes specifically on this slide!
    // Let's use clean pattern-based replacements for each category of text:

    // 1. Top Category Badge (e.g. "01 · PROBLEM + EXISTING GAP")
    // Change from sz="850" to sz="1000"
    xml = xml.replace(/(<a:t>0[1-6] · [^<]+<\/a:t>)/g, (match) => match); // keep text
    // Replace rPr for category badge
    xml = xml.replace(/(<a:rPr[^>]*sz=")850("[^>]*><a:solidFill><a:srgbClr val="0F766E"\/>)/g, '$11000$2');

    // 2. Top Right branding "Voice Khata" & "· PS2 (Gnani.ai)"
    // Change from sz="950" to sz="1050"
    xml = xml.replace(/(<a:rPr[^>]*sz=")950("[^>]*><a:solidFill><a:srgbClr val="0B192C"\/>[\s\S]*?<a:t>Voice Khata  <\/a:t>)/g,
      (m, p1, p2) => `${p1}1050${p2}`);
    xml = xml.replace(/(<a:rPr[^>]*sz=")950("[^>]*><a:solidFill><a:srgbClr val="64748B"\/>[\s\S]*?<a:t>·  PS2 \(Gnani\.ai\)<\/a:t>)/g,
      (m, p1, p2) => `${p1}1050${p2}`);

    // 3. Main Slide Title:
    // Change from sz="2000" to sz="3000" (or 3200 for slide 4)
    if (s === 4) {
      xml = xml.replace(/(<a:rPr[^>]*sz=")2000("[^>]*>[\s\S]*?<a:t>How Voice Khata Works<\/a:t>)/g, '$13200$2');
    } else {
      xml = xml.replace(/(<a:rPr[^>]*sz=")2000("[^>]*b="1"[^>]*><a:solidFill><a:srgbClr val="0B192C"\/>[\s\S]*?<a:t>[^<]+<\/a:t>)/g,
        (m, p1, p2) => `${p1}3000${p2}`);
    }

    // Also increase height of title text box from 402336 (0.44in) to 530352 (0.58in) so 30-32pt title has plenty of room
    // The title shape has y="658368"
    xml = xml.replace(/(<a:off x="731520" y="658368"\/>\s*<a:ext cx="10728960" cy=")402336("\/>)/g, '$1530352$2');

    // 4. Subtitle:
    // Change from sz="1050" to sz="1550"
    xml = xml.replace(/(<a:rPr[^>]*sz=")1050("[^>]*><a:solidFill><a:srgbClr val="475569"\/>[\s\S]*?<a:t>[^<]+<\/a:t>)/g,
      (m, p1, p2) => `${p1}1550${p2}`);

    // 5. Footers:
    // Change from sz="850" to sz="1050"
    xml = xml.replace(/(<a:rPr[^>]*sz=")850("[^>]*><a:solidFill><a:srgbClr val="64748B"\/>[\s\S]*?<a:t>[^<]*(?:Voice|Khata|Slide \d of 7)[^<]*<\/a:t>)/g,
      (m, p1, p2) => `${p1}1050${p2}`);

    // Slide-specific fine-tuning:
    if (s === 2) {
      // Tags: "TRADITIONAL METHOD", "EXISTING DIGITAL APPS", "WHO IS AFFECTED"
      xml = xml.replace(/(<a:rPr[^>]*sz=")750("[^>]*>[\s\S]*?<a:t>(?:TRADITIONAL METHOD|EXISTING DIGITAL APPS|WHO IS AFFECTED)<\/a:t>)/g, '$11000$2');
      // Headings: "Paper Khata Books", "Typing-Based Ledger Apps", "The Counter Reality"
      xml = xml.replace(/(<a:rPr[^>]*sz=")1300("[^>]*>[\s\S]*?<a:t>(?:Paper Khata Books|Typing-Based Ledger Apps|The Counter Reality)<\/a:t>)/g, '$11900$2');
      // Bullet headings: "• Everyday Practice:", etc.
      xml = xml.replace(/(<a:rPr[^>]*sz=")850("[^>]*b="1"[^>]*><a:solidFill><a:srgbClr val="0B192C"\/>[\s\S]*?<a:t>• [^<]+<\/a:t>)/g, '$11300$2');
      // Bullet body text
      xml = xml.replace(/(<a:rPr[^>]*sz=")850("[^>]*><a:solidFill><a:srgbClr val="475569"\/>[\s\S]*?<a:t>(?:Small kirana|Shopkeepers must|Paper records|Modern ledger|Searching contact|During rush|Customers buying|Fast mental)[^<]*<\/a:t>)/g, '$11150$2');
      // Bottom card tag & quote
      xml = xml.replace(/(<a:rPr[^>]*sz=")950("[^>]*>[\s\S]*?<a:t>THE CORE GAP WE ARE SOLVING:[\s\S]*?<\/a:t>)/g, '$11250$2');
      xml = xml.replace(/(<a:rPr[^>]*sz=")1200("[^>]*>[\s\S]*?<a:t>"Digital records are available[^<]*"<\/a:t>)/g, '$11800$2');
    }

    if (s === 3) {
      // Core Concept banner
      xml = xml.replace(/(<a:rPr[^>]*sz=")1100("[^>]*>[\s\S]*?<a:t>CORE CONCEPT:[\s\S]*?<\/a:t>)/g, '$11500$2');
      // Badges: BEFORE, AFTER
      xml = xml.replace(/(<a:rPr[^>]*sz=")750("[^>]*>[\s\S]*?<a:t>(?:BEFORE: MANUAL WRITING \/ TYPING|AFTER: VOICE-BASED ENTRY)<\/a:t>)/g, '$11050$2');
      // Step headings
      xml = xml.replace(/(<a:rPr[^>]*sz=")850("[^>]*b="1"[^>]*><a:solidFill><a:srgbClr val="0B192C"\/>[\s\S]*?<a:t>\d\. [^<]+<\/a:t>)/g, '$11250$2');
      // Step body text
      xml = xml.replace(/(<a:rPr[^>]*sz=")850("[^>]*><a:solidFill><a:srgbClr val="475569"\/>[\s\S]*?<a:t>(?:Stop packing|Search for|Manually write|No verbal|Hands remain|Shopkeeper simply|System identifies|System speaks)[^<]*<\/a:t>)/g, '$11150$2');
      // Quotes in Before/After
      xml = xml.replace(/(<a:rPr[^>]*sz=")850("[^>]*b="1"[^>]*><a:solidFill><a:srgbClr val="0F766E"\/>[\s\S]*?<a:t>"Ramesh ka 340 rupaye udhaar\."<\/a:t>)/g, '$11350$2');
      xml = xml.replace(/(<a:rPr[^>]*sz=")850("[^>]*b="1"[^>]*><a:solidFill><a:srgbClr val="065F46"\/>[\s\S]*?<a:t>"Ramesh ke khate mein 340 rupaye udhaar darj kiya gaya\."<\/a:t>)/g, '$11350$2');
      // Bottom 4 cards headings & body
      xml = xml.replace(/(<a:rPr[^>]*sz=")1000("[^>]*>[\s\S]*?<a:t>(?:Zero Entire Typing|Natural Speech|Customer-Wise Ledger|Smart Clarification)<\/a:t>)/g, '$11500$2');
      xml = xml.replace(/(<a:rPr[^>]*sz=")850("[^>]*><a:solidFill><a:srgbClr val="475569"\/>[\s\S]*?<a:t>(?:No need to type|Shopkeepers speak|Automatically maintains|System can ask)[^<]*<\/a:t>)/g, '$11200$2');
    }

    if (s === 4) {
      // Pipeline banner
      xml = xml.replace(/(<a:rPr[^>]*sz=")850("[^>]*>[\s\S]*?<a:t>END-TO-END SYSTEM PIPELINE[^<]*<\/a:t>)/g, '$11150$2');
      // 9 Flow nodes titles
      xml = xml.replace(/(<a:rPr[^>]*sz=")950("[^>]*b="1"[^>]*>[\s\S]*?<a:t>\d\. [^<]+<\/a:t>)/g, '$11350$2');
      // 9 Flow nodes subtitles
      xml = xml.replace(/(<a:rPr[^>]*sz=")800("[^>]*><a:solidFill><a:srgbClr val="475569"\/>[\s\S]*?<a:t>(?:Speaks Command|Audio Capture|Audio Streaming|Gnani STT Engine|Intent &amp; Entity|Validation &amp; Ledger|Customer Records|Gnani TTS Engine|To Shopkeeper)<\/a:t>)/g, '$11150$2');
      // Bottom cards tags
      xml = xml.replace(/(<a:rPr[^>]*sz=")700("[^>]*>[\s\S]*?<a:t>(?:Proposed Stack|Gnani API Platform|Proposed AI Logic|Proposed Backend)<\/a:t>)/g, '$11050$2');
      // Bottom cards headings
      xml = xml.replace(/(<a:rPr[^>]*sz=")1050("[^>]*b="1"[^>]*><a:solidFill><a:srgbClr val="0B192C"\/>[\s\S]*?<a:t>(?:Mobile-Friendly Web App|Prisma v3\.0 &amp; Timbre v3\.0|LLM \/ Entity Understanding|Python FastAPI &amp; Database)<\/a:t>)/g, '$11550$2');
      // Bottom cards bullet points
      xml = xml.replace(/(<a:rPr[^>]*sz=")850("[^>]*><a:solidFill><a:srgbClr val="475569"\/>[\s\S]*?<a:t>• [^<]+<\/a:t>)/g, '$11200$2');
    }

    if (s === 5) {
      // Innovation banner
      xml = xml.replace(/(<a:rPr[^>]*sz=")1050("[^>]*>[\s\S]*?<a:t>CORE INNOVATION:[\s\S]*?<\/a:t>)/g, '$11500$2');
      // Status badges
      xml = xml.replace(/(<a:rPr[^>]*sz=")700("[^>]*>[\s\S]*?<a:t>(?:Partially Implemented[^<]*|Implemented Baseline|Planned Roadmap Feature)<\/a:t>)/g, '$11000$2');
      // Feature titles
      xml = xml.replace(/(<a:rPr[^>]*sz=")1100("[^>]*b="1"[^>]*><a:solidFill><a:srgbClr val="0B192C"\/>[\s\S]*?<a:t>\d\. [^<]+<\/a:t>)/g, '$11550$2');
      // Feature descriptions
      xml = xml.replace(/(<a:rPr[^>]*sz=")850("[^>]*><a:solidFill><a:srgbClr val="475569"\/>[\s\S]*?<a:t>(?:Record credit|Handles supported|Maintains individual|Shopkeepers can ask|Prompts the shopkeeper)[^<]*<\/a:t>)/g, '$11200$2');
      // Status Summary card
      xml = xml.replace(/(<a:rPr[^>]*sz=")900("[^>]*>[\s\S]*?<a:t>IMPLEMENTATION STATUS SUMMARY<\/a:t>)/g, '$11250$2');
      xml = xml.replace(/(<a:rPr[^>]*sz=")850("[^>]*b="1"[^>]*>[\s\S]*?<a:t>• (?:Implemented|In Development|Planned): <\/a:t>)/g, '$11200$2');
      xml = xml.replace(/(<a:rPr[^>]*sz=")850("[^>]*><a:solidFill><a:srgbClr val="CBD5E1"\/>[\s\S]*?<a:t>(?:Core customer-wise|Voice transaction|Spoken queries)[^<]*<\/a:t>)/g, '$11150$2');
    }

    if (s === 6) {
      // Column Badges
      xml = xml.replace(/(<a:rPr[^>]*sz=")700("[^>]*>[\s\S]*?<a:t>(?:Target Users|Practical Value|Operational Ease|Sensible Approach)<\/a:t>)/g, '$11000$2');
      // Column Headings
      xml = xml.replace(/(<a:rPr[^>]*sz=")1250("[^>]*b="1"[^>]*><a:solidFill><a:srgbClr val="0B192C"\/>[\s\S]*?<a:t>(?:Beneficiaries|Real-World Impact|Feasibility|Deployment &amp; Costs)<\/a:t>)/g, '$11850$2');
      // Bullet points
      xml = xml.replace(/(<a:rPr[^>]*sz=")850("[^>]*><a:solidFill><a:srgbClr val="475569"\/>[\s\S]*?<a:t>• [^<]+<\/a:t>)/g, '$11200$2');
    }

    if (s === 7) {
      // Demo Badge
      xml = xml.replace(/(<a:rPr[^>]*sz=")700("[^>]*>[\s\S]*?<a:t>PROPOSED WORKFLOW DEMONSTRATION<\/a:t>)/g, '$11050$2');
      // Demo Title
      xml = xml.replace(/(<a:rPr[^>]*sz=")1300("[^>]*b="1"[^>]*><a:solidFill><a:srgbClr val="0B192C"\/>[\s\S]*?<a:t>Sample Voice Transaction Execution<\/a:t>)/g, '$11650$2');
      // Step Labels
      xml = xml.replace(/(<a:rPr[^>]*sz=")850("[^>]*b="1"[^>]*><a:solidFill><a:srgbClr val="(?:0F766E|0B192C|065F46)"\/>[\s\S]*?<a:t>(?:INPUT|UNDERSTANDING|OUTPUT)[^<]*<\/a:t>)/g, '$11150$2');
      // Spoken Input Quote
      xml = xml.replace(/(<a:rPr[^>]*sz=")1200("[^>]*b="1"[^>]*><a:solidFill><a:srgbClr val="0B192C"\/>[\s\S]*?<a:t>"Ramesh ka 340 rupaye udhaar\."<\/a:t>)/g, '$11750$2');
      // Explanatory notes
      xml = xml.replace(/(<a:rPr[^>]*sz=")750("[^>]*><a:solidFill><a:srgbClr val="475569"\/>[\s\S]*?<a:t>\[[^<]+\]<\/a:t>)/g, '$1950$2');
      // Understanding chips
      xml = xml.replace(/(<a:rPr[^>]*sz=")950("[^>]*b="1"[^>]*><a:solidFill><a:srgbClr val="(?:1E293B|0F766E|9F1239|0B192C)"\/>[\s\S]*?<a:t>[^<]+<\/a:t>)/g, '$11350$2');
      // Spoken Output Quote
      xml = xml.replace(/(<a:rPr[^>]*sz=")1100("[^>]*b="1"[^>]*><a:solidFill><a:srgbClr val="0B192C"\/>[\s\S]*?<a:t>"Ramesh ke khate mein 340 rupaye udhaar darj kiya gaya\."<\/a:t>)/g, '$11600$2');
      // Sample Ledger Record
      xml = xml.replace(/(<a:rPr[^>]*sz=")800("[^>]*><a:solidFill><a:srgbClr val="1E293B"\/>[\s\S]*?<a:t>Sample Ledger Record[^<]*<\/a:t>)/g, '$11050$2');
      xml = xml.replace(/(<a:rPr[^>]*sz=")800("[^>]*><a:solidFill><a:srgbClr val="475569"\/>[\s\S]*?<a:t>Customer: Ramesh[^<]*<\/a:t>)/g, '$11050$2');
      // Conclusion Tag & Quote
      xml = xml.replace(/(<a:rPr[^>]*sz=")700("[^>]*>[\s\S]*?<a:t>CONCLUSION<\/a:t>)/g, '$11050$2');
      xml = xml.replace(/(<a:rPr[^>]*sz=")1250("[^>]*b="1"[^>]*><a:solidFill><a:srgbClr val="FFFFFF"\/>[\s\S]*?<a:t>"Voice Khata makes everyday ledger management simpler through natural voice interaction\."<\/a:t>)/g, '$11750$2');
      xml = xml.replace(/(<a:rPr[^>]*sz=")850("[^>]*><a:solidFill><a:srgbClr val="CBD5E1"\/>[\s\S]*?<a:t>Applying conversational voice AI[^<]*<\/a:t>)/g, '$11200$2');
      // Selection Tag & Bullets
      xml = xml.replace(/(<a:rPr[^>]*sz=")700("[^>]*>[\s\S]*?<a:t>WHY OUR IDEA DESERVES SELECTION<\/a:t>)/g, '$11050$2');
      xml = xml.replace(/(<a:rPr[^>]*sz=")850("[^>]*b="1"[^>]*><a:solidFill><a:srgbClr val="0B192C"\/>[\s\S]*?<a:t>• [^<]+<\/a:t>)/g, '$11300$2');
      xml = xml.replace(/(<a:rPr[^>]*sz=")850("[^>]*><a:solidFill><a:srgbClr val="475569"\/>[\s\S]*?<a:t>(?:Solves the physical|Applies voice technology|Directly leverages|Ready foundation)[^<]*<\/a:t>)/g, '$11150$2');
    }

    // Save modified slide XML back to zip
    zip.file(slidePath, xml);
    console.log(`Slide ${s} updated with ALPHA INNOVATORS and enhanced font sizes.`);
  }

  // Generate output PPTX
  const outPath = path.resolve('..', 'Voice_Khata_Final_Presentation_Updated.pptx');
  const buffer = await zip.generateAsync({ type: 'nodebuffer' });
  fs.writeFileSync(outPath, buffer);
  console.log('Successfully saved to:', outPath);
}

updatePresentation().catch(err => {
  console.error('Error updating presentation:', err);
  process.exit(1);
});
