const fs = require('fs');

const xml = fs.readFileSync('extracted_pptx/ppt/slides/slide2.xml', 'utf8');
const shapes = xml.split('<p:sp>');
console.log('Total shapes in slide 2:', shapes.length - 1);
shapes.slice(1).forEach((s, idx) => {
  const nameMatch = s.match(/name="([^"]+)"/);
  const name = nameMatch ? nameMatch[1] : 'unnamed';
  const xMatch = s.match(/<a:off x="(\d+)"/);
  const yMatch = s.match(/y="(\d+)"/);
  const cxMatch = s.match(/cx="(\d+)"/);
  const cyMatch = s.match(/cy="(\d+)"/);
  const x = xMatch ? parseInt(xMatch[1]) : 0;
  const y = yMatch ? parseInt(yMatch[1]) : 0;
  const cx = cxMatch ? parseInt(cxMatch[1]) : 0;
  const cy = cyMatch ? parseInt(cyMatch[1]) : 0;
  const texts = [];
  const tMatches = s.matchAll(/<a:t>([^<]+)<\/a:t>/g);
  for (const t of tMatches) texts.push(t[1]);
  if (texts.length > 0) {
    console.log(`Shape ${idx} [${name}] pos=(${(x/914400).toFixed(2)}in, ${(y/914400).toFixed(2)}in, w=${(cx/914400).toFixed(2)}in, h=${(cy/914400).toFixed(2)}in): ${texts.join(' | ').substring(0, 100)}`);
  }
});
