const fs = require('fs');

for (let s = 2; s <= 7; s++) {
  const xml = fs.readFileSync(`extracted_pptx/ppt/slides/slide${s}.xml`, 'utf8');
  console.log(`\n============================ SLIDE ${s} DETAILED ============================`);
  const shapes = xml.match(/<p:sp>[\s\S]*?<\/p:sp>/g) || [];
  shapes.forEach((sp, idx) => {
    const id = sp.match(/id="(\d+)"/)?.[1] || '';
    const name = sp.match(/name="([^"]+)"/)?.[1] || '';
    const off = sp.match(/<a:off x="(\d+)" y="(\d+)"\/>/);
    const ext = sp.match(/<a:ext cx="(\d+)" cy="(\d+)"\/>/);
    const x = off ? (parseInt(off[1])/914400).toFixed(2) : '?';
    const y = off ? (parseInt(off[2])/914400).toFixed(2) : '?';
    const cx = ext ? (parseInt(ext[1])/914400).toFixed(2) : '?';
    const cy = ext ? (parseInt(ext[2])/914400).toFixed(2) : '?';
    
    const runs = [];
    const rMatches = sp.matchAll(/<a:r>[\s\S]*?<a:rPr([^>]*)>[\s\S]*?<a:t>([\s\S]*?)<\/a:t>[\s\S]*?<\/a:r>/g);
    for (const rm of rMatches) {
      const sz = rm[1].match(/sz="(\d+)"/)?.[1] || 'def';
      const b = rm[1].includes('b="1"') ? 'B' : '';
      runs.push(`[${sz} ${b}] "${rm[2]}"`);
    }
    if (runs.length > 0) {
      console.log(`Sp #${id} [${name}] at (${x}, ${y}, w=${cx}, h=${cy}):\n   ${runs.join('\n   ')}`);
    }
  });
}
