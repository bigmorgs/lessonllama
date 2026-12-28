// Checks one blog post before it is published: node scripts/check-post.mjs <slug>
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const slug = process.argv[2];
if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  console.error('Usage: node scripts/check-post.mjs <slug>  (lowercase words joined by hyphens)');
  process.exit(2);
}
const file = `src/content/blog/${slug}.md`;
if (!existsSync(file)) {
  console.error(`Missing ${file}`);
  process.exit(1);
}

const problems = [];
const match = readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
const [front, body] = match ? [match[1], match[2]] : ['', ''];
if (!match) problems.push('Frontmatter is missing or malformed.');

const field = (name) =>
  front.match(new RegExp(`^${name}:\\s*(.*)$`, 'm'))?.[1].trim().replace(/^(['"])(.*)\1$/, '$2') ?? '';

for (const name of ['title', 'description', 'pubDate', 'tags', 'cover']) {
  if (!field(name)) problems.push(`Frontmatter has no ${name}.`);
}
if (field('description').length > 160) problems.push(`Description is ${field('description').length} characters (limit 160).`);

const cover = field('cover');
if (cover) {
  const image = `public${cover}`;
  if (cover !== `/blog-images/${slug}.jpg`) problems.push(`Cover should be /blog-images/${slug}.jpg.`);
  if (!existsSync(image)) problems.push(`Cover file ${image} does not exist.`);
  else {
    const hash = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');
    const own = hash(image);
    for (const name of readdirSync('public/blog-images')) {
      const other = `public/blog-images/${name}`;
      if (other !== image && hash(other) === own) problems.push(`Cover is the same photo as ${name}.`);
    }
  }
  if (!/Photo by \[.+?\]\(.+?\) on \[Unsplash\]/.test(body)) problems.push('Photo credit is missing.');
}

const words = body.split(/\s+/).filter(Boolean).length;
if (words < 750 || words > 1300) problems.push(`Post is ${words} words (aim for 800 to 1,200).`);
if (/^# /m.test(body)) problems.push('Remove the # heading. The page already shows the title.');
if (/^(SUGGESTED TITLE|TAGS|META DESCRIPTION|UNSPLASH QUERY|COVER|TARGET KEYWORD):/im.test(body)) problems.push('Drafting notes were left in the post.');
if (/waitlist/i.test(body)) problems.push('Remove the waitlist mention. The page already adds one.');
if (/\b(surveys?|studies|research) (consistently )?(shows?|says?|suggests?|finds?)\b/i.test(body)) {
  console.warn('Check by hand: the post cites surveys or research. Make sure each one is linked.');
}

if (problems.length) {
  console.error(`${slug}: ${problems.length} problem(s)\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`${slug}: OK (${words} words)`);
