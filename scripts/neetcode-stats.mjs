import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

function render(paths) {
  const groups = new Map();
  let submissions = 0;
  for (const path of paths) {
    const match = /^([^/]+)\/([^/]+)\/submission-\d+\.[a-zA-Z0-9]+$/.exec(path);
    if (!match) continue;
    const [, course, problem] = match;
    if (!groups.has(course)) groups.set(course, new Set());
    groups.get(course).add(problem);
    submissions++;
  }
  const rows = [...groups].sort(([a], [b]) => a.localeCompare(b, 'en'));
  const total = rows.reduce((sum, [, problems]) => sum + problems.size, 0);
  const height = 142 + 32 * rows.length;
  const escape = value => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const breakdown = rows.map(([course, problems], i) => {
    const y = 135 + i * 32;
    const width = Math.round(100 * problems.size / total);
    return `<text x="24" y="${y}">${escape(course)}</text><rect x="304" y="${y-9}" width="100" height="7" rx="3" fill="#30454b"/><rect x="304" y="${y-9}" width="${width}" height="7" rx="3" fill="#78cfb2"/><text x="450" y="${y}" text-anchor="end">${problems.size}</text>`;
  }).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="${height}" viewBox="0 0 480 ${height}" role="img" aria-labelledby="title">
<title id="title">NeetCode: ${total} distinct synced problems, ${submissions} submissions</title>
<rect width="480" height="${height}" rx="12" fill="#101e26"/>
<g font-family="system-ui,sans-serif" fill="#e1eeeb">
<text x="24" y="36" font-size="22" font-weight="700">NeetCode</text><text x="450" y="35" text-anchor="end" font-size="15" fill="#92cdbd">BlazingHokage945</text>
<text x="24" y="79" font-size="18">${total} distinct problems</text><text x="268" y="79" font-size="18">${submissions} submissions</text>
<path d="M24 98H456" stroke="#30454b"/><g font-size="14">${breakdown}</g></g></svg>\n`;
}

const paths = execFileSync('git', ['ls-files', '-z'], {encoding: 'utf8'}).split('\0');
writeFileSync('neetcode-stats.svg', render(paths));
