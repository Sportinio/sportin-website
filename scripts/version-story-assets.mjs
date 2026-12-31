// Run node scripts/version-story-assets.mjs after updating homepage assets.
// Use --check to detect stale references without writing files.
import {createHash} from 'node:crypto';
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const check = process.argv.includes('--check');
const hash = data => createHash('sha256').update(data).digest('hex').slice(0, 12);
const versions = new Map();
const version = path => versions.get(path) ?? hash(readFileSync(join(root, path)));

function update(path, edit) {
  const full = join(root, path);
  const before = readFileSync(full, 'utf8');
  const after = edit(before);
  versions.set(path, hash(after));
  if (before === after) return;
  if (check) {
    console.error('Stale asset references in ' + path);
    process.exitCode = 1;
  } else {
    writeFileSync(full, after);
  }
}

// Resolve nested dependencies first, including the preload shared with CSS.
update('assets/story/story.css', css => css.replace(
  /\.\/fonts\/([\w-]+\.woff2)(?:\?v=[\w.-]+)?/g,
  (_, name) => './fonts/' + name + '?v=' + version('assets/story/fonts/' + name)
));
update('cookie-consent.js', js => js.replace(
  /\/(assets\/consent\/[\w-]+\.woff2)(?:\?v=[\w.-]+)?/g,
  (_, path) => '/' + path + '?v=' + version(path)
));
const audio = readdirSync(join(root, 'assets/story/audio'))
  .filter(name => /\.(wav|mp3)$/.test(name)).sort()
  .map(name => "    '" + name + "':'" + version('assets/story/audio/' + name) + "'")
  .join(',\n');
update('assets/story/story.js', js => js.replace(
  /const audioVersions=\{[^}]*\};/,
  'const audioVersions={\n' + audio + '\n  };'
));
// Images are immutable by filename. Never overwrite bytes under an old name.
for (const name of readdirSync(join(root, 'assets/story/optimized'))) {
  if (!name.endsWith('.webp')) continue;
  const digest = version('assets/story/optimized/' + name);
  if (!name.endsWith('.' + digest + '.webp')) {
    throw new Error('Replace stale WebP filename and references for ' + name);
  }
}
const versionUrls = source => source.replace(
  /\/(cookie-consent\.js|touch\/[\w.-]+\.(?:js|css)|mobile-preview\/atlas\.webp|assets\/story\/(?:[\w.-]+\.(?:css|js|svg)|atlas\.webp|fonts\/[\w-]+\.woff2))(?:\?v=[\w.-]+)?(?=['"])/g,
  (_, path) => '/' + path + '?v=' + version(path)
);
update('touch/audio.js', source=>source.replace(
  /\['([\w-]+\.(?:mp3|wav))', '[a-f0-9]+'/g,
  (_,name)=>"['"+name+"', '"+version('assets/story/audio/'+name)+"'"
));
update('assets/story/start.js', versionUrls);
update('touch/index.html', source=>versionUrls(source).replace(
  /(href|src)="([\w.-]+\.(?:js|css))(?:\?v=[\w.-]+)?"/g,
  (_,attr,name)=>attr+'="'+name+'?v='+version('touch/'+name)+'"'
));
const phone=readFileSync(join(root,'touch/index.html'),'utf8').match(/<img id="sheet"[\s\S]*?<\/main>/)[0];
update('index.html', source=>versionUrls(source.replace(
  /(?:<template id="phone-story">[\s\S]*?<\/template>\s*)?<div id="desktop-story">/,
  '<template id="phone-story">\n  '+phone+'\n</template>\n<div id="desktop-story">'
)));
