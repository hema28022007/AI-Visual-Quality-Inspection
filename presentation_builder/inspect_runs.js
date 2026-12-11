const fs = require('fs');

for (let s = 2; s <= 7; s++) {
  const xml = fs.readFileSync(`extracted_pptx/ppt/slides/slide${s}.xml`, 'utf8');
  console.log(`\n============================ SLIDE ${s} ============================`);
  const spList = xml.split('<p:sp>');
  spList.slice(1).forEach((sp, spIdx) => {
    const textMatches = [...sp.matchAll(/<a:rPr([^>]*)>[\s\S]*?<a:t>([\s\S]*?)<\/a:t>/g)];
    if (textMatches.length > 0) {
      const spName = sp.match(/name="([^"]+)"/)?.[1] || '';
      const x = sp.match(/<a:off x="(\d+)"/)?.[1];
      const y = sp.match(/y="(\d+)"/)?.[1];
      const cx = sp.match(/cx="(\d+)"/)?.[1];
      const cy = sp.match(/cy="(\d+)"/)?.[1];
      console.log(`\n--- Shape ${spIdx} [${spName}] (x=${(x/914400).toFixed(2)}, y=${(y/914400).toFixed(2)}, w=${(cx/914400).toFixed(2)}, h=${(cy/914400).toFixed(2)}) ---`);
      textMatches.forEach(tm => {
        const sz = tm[1].match(/sz="(\d+)"/)?.[1];
        const bold = tm[1].includes('b="1"') ? 'B' : '';
        const color = tm[1].match(/val="([A-Fa-f0-9]{6})"/)?.[1] || '';
        console.log(`   [${sz ? (sz/100) : 'def'}pt ${bold} #${color}] ${tm[2].replace(/\n/g, '\\n')}`);
      });
    }
  });
}
