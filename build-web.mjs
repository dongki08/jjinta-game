import fs from 'node:fs';
import './build.mjs';

const page = fs.readFileSync('www/index.html','utf8');
const version = page.match(/<title>.* (\d+\.\d+\.\d+)<\/title>/)[1];
const soundTag = '<script src="sounds.js"></script>';
if (!page.includes(soundTag)) throw Error('Missing audio bundle tag');
const output = page.replace(/^<link .*fonts.googleapis.*$/gm,'')
  .replace(soundTag, () => '<script>\n'+fs.readFileSync('www/sounds.js','utf8')+'\n</script>');
fs.writeFileSync('jjinta-web-'+version+'.html',output);
fs.writeFileSync('jjinta-latest.html',output);
