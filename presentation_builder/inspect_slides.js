const fs = require('fs');
const path = require('path');

for (let i = 1; i <= 7; i++) {
  const filePath = path.resolve('extracted_pptx', 'ppt', 'slides', `slide${i}.xml`);
  const content = fs.readFileSync(filePath, 'utf8');
  console.log(`\n=================== SLIDE ${i} ===================`);
  // Match text and font sizes
  // In OpenXML: <a:rPr ... sz="1800" ...><a:t>text</a:t>
  const rMatches = content.matchAll(/<a:rPr([^>]*)>[\s\S]*?<a:t>([^<]+)<\/a:t>/g);
  for (const m of rMatches) {
    const props = m[1];
    const text = m[2];
    const szMatch = props.match(/sz="(\d+)"/);
    const sz = szMatch ? parseInt(szMatch[1]) / 100 : 'default';
    const bold = props.includes('b="1"') ? ' [BOLD]' : '';
    console.log(`[sz: ${sz}pt${bold}] ${text}`);
  }
}
