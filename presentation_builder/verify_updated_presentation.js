const fs = require('fs');
const path = require('path');
const JSZip = require('./node_modules/jszip');

async function verify() {
  const origBuffer = fs.readFileSync(path.resolve(__dirname, '..', 'attached_input.pptx'));
  const updatedBuffer = fs.readFileSync(path.resolve(__dirname, '..', 'Voice_Khata_Final_Presentation_Updated.pptx'));

  const origZip = await JSZip.loadAsync(origBuffer);
  const updatedZip = await JSZip.loadAsync(updatedBuffer);

  console.log('=== VERIFICATION OF UPDATED PRESENTATION ===');

  // 1. Verify Slide 1
  const origS1 = await origZip.file('ppt/slides/slide1.xml').async('string');
  const updatedS1 = await updatedZip.file('ppt/slides/slide1.xml').async('string');
  const s1Identical = (origS1 === updatedS1);
  console.log(`\n1. Slide 1 identical bit-for-bit: ${s1Identical}`);
  if (!s1Identical) {
    console.error('ERROR: Slide 1 was modified!');
  } else {
    console.log('   Slide 1 length:', updatedS1.length);
    console.log('   Slide 1 contains "AI Powered Voice Technology":', updatedS1.includes('AI Powered Voice Technology'));
    console.log('   Slide 1 contains "Jyothy":', updatedS1.includes('Jyothy'));
    console.log('   Slide 1 contains "E668B95FF02C":', updatedS1.includes('E668B95FF02C'));
  }

  // 2. Verify Slide Count
  const slideFiles = Object.keys(updatedZip.files).filter(f => f.match(/^ppt\/slides\/slide\d+\.xml$/));
  console.log(`\n2. Total slide files count: ${slideFiles.length} (Expected: 7)`);

  // 3. Verify Slides 2 to 7 for "ALPHA INNOVATORS" and Font Sizes
  console.log('\n3. Verifying Slides 2 to 7:');
  for (let s = 2; s <= 7; s++) {
    const xml = await updatedZip.file(`ppt/slides/slide${s}.xml`).async('string');
    const hasAlpha = xml.includes('ALPHA INNOVATORS');
    console.log(`\n--- SLIDE ${s} ---`);
    console.log(`   Has "ALPHA INNOVATORS": ${hasAlpha}`);

    // Check title font size
    const titleMatch = xml.match(/<a:rPr[^>]*sz="(\d+)"[^>]*>[\s\S]*?<a:t>([^<]+)<\/a:t>/);
    // Find all titles, headings, and font sizes
    const rMatches = [...xml.matchAll(/<a:rPr([^>]*)>[\s\S]*?<a:t>([^<]+)<\/a:t>/g)];
    const sizes = rMatches.map(m => {
      const sz = m[1].match(/sz="(\d+)"/)?.[1] || 'def';
      return { sz: parseInt(sz) / 100, text: m[2].trim() };
    }).filter(x => x.text.length > 0);

    const titleItem = sizes.find(x => x.sz >= 28);
    const subItem = sizes.find(x => x.sz >= 15 && x.sz <= 18);
    const bodyItems = sizes.filter(x => x.sz >= 11 && x.sz <= 14);
    const footerItems = sizes.filter(x => x.sz === 10.5);

    console.log(`   Main Title: [${titleItem ? titleItem.sz + 'pt' : 'NOT FOUND'}] "${titleItem ? titleItem.text : ''}"`);
    console.log(`   Subtitle: [${subItem ? subItem.sz + 'pt' : 'NOT FOUND'}] "${subItem ? subItem.text.substring(0, 50) + '...' : ''}"`);
    console.log(`   Body sample sizes: ${[...new Set(bodyItems.map(b => b.sz + 'pt'))].join(', ')}`);
    console.log(`   Footer size: ${footerItems.length > 0 ? footerItems[0].sz + 'pt' : 'def'}`);
  }

  console.log('\n=== ALL VERIFICATION CHECKS COMPLETED ===');
}

verify().catch(console.error);
