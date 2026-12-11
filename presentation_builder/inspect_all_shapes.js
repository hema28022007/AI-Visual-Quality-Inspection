const fs = require('fs');

for (let i = 2; i <= 7; i++) {
  const xml = fs.readFileSync(`extracted_pptx/ppt/slides/slide${i}.xml`, 'utf8');
  const shapes = xml.split('<p:sp>');
  console.log(`\n=================== SLIDE ${i} (${shapes.length - 1} shapes) ===================`);
  shapes.slice(1).forEach((s, idx) => {
    const nameMatch = s.match(/name="([^"]+)"/);
    const name = nameMatch ? nameMatch[1] : 'unnamed';
    const xMatch = s.match(/<a:off x="(\d+)"/);
    const yMatch = s.match(/y="(\d+)"/);
    const cxMatch = s.match(/cx="(\d+)"/);
    const cyMatch = s.match(/cy="(\d+)"/);
    const x = xMatch ? (parseInt(xMatch[1])/914400).toFixed(2) : '0';
    const y = yMatch ? (parseInt(yMatch[1])/914400).toFixed(2) : '0';
    const w = cxMatch ? (parseInt(cxMatch[1])/914400).toFixed(2) : '0';
    const h = cyMatch ? (parseInt(cyMatch[1])/914400).toFixed(2) : '0';
    const texts = [];
    const tMatches = s.matchAll(/<a:t>([^<]+)<\/a:t>/g);
    for (const t of tMatches) texts.push(t[1]);
    if (texts.length > 0) {
      console.log(`  Shape ${idx} [${name}] (${x}, ${y}, w=${w}, h=${h}): ${texts.join(' | ').substring(0, 90)}`);
    }
  });
}
