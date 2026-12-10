// Rebuilds bookings.html, profile.html and cashless.html from index.html (the only place the page markup is edited).
// Scripts, styles and the sidebar are shared, so ordinary changes show up everywhere by themselves; run this after
// editing index.html itself (new script or style tags, sidebar markup):   node sync-pages.cjs
const fs = require('fs');
const src = fs.readFileSync(__dirname + '/index.html', 'utf8');
const PAGES = [['bookings.html', 'upgrade', 'Bookings'], ['profile.html', 'wallet', 'Profile'], ['cashless.html', 'cashless', 'Cashless']];
const T = '<title>WBK · Upcoming features</title>', I = '<link rel="icon"';
if (src.split(T).length !== 2 || src.split(I).length !== 2) throw new Error('index.html no longer has the title or icon tag this script looks for');
PAGES.forEach(([file, flow, name]) => {
  const h = src.replace(T, () => '<title>WBK · ' + name + '</title>')
    .replace(I, () => '<script src="js/lock.js" data-flow="' + flow + '" data-title="' + name + '"></script>\n' + I);
  fs.writeFileSync(__dirname + '/' + file, h);
  console.log('wrote', file);
});
