const fs = require('fs');
const path = require('path');

const walk = function(dir, done) {
  let results = [];
  fs.readdir(dir, function(err, list) {
    if (err) return done(err);
    let i = 0;
    (function next() {
      let file = list[i++];
      if (!file) return done(null, results);
      file = path.resolve(dir, file);
      fs.stat(file, function(err, stat) {
        if (stat && stat.isDirectory()) {
          walk(file, function(err, res) {
            results = results.concat(res);
            next();
          });
        } else {
          if (file.endsWith('.js')) {
            results.push(file);
          }
          next();
        }
      });
    })();
  });
};

const replacements = {
  "'#0f172a'": "'var(--text-primary)'",
  "'#475569'": "'var(--text-secondary)'",
  "'#64748b'": "'var(--text-muted)'",
  "'#f1f5f9'": "'var(--glass-highlight)'",
  "'#e2e8f0'": "'var(--glass-border)'",
  "'#cbd5e1'": "'var(--glass-border)'",
  "'#1e3a8a'": "'var(--primary-indigo)'",
  "'#16a34a'": "'var(--success)'",
  "'#ea580c'": "'var(--danger)'"
};

walk(path.join(__dirname, 'app/dashboards/sme'), function(err, results) {
  if (err) throw err;
  results.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let changed = false;
    for (const [key, value] of Object.entries(replacements)) {
      if (content.includes(key)) {
        content = content.split(key).join(value);
        changed = true;
      }
    }
    if (changed) {
      fs.writeFileSync(file, content);
      console.log(`Updated ${file}`);
    }
  });
});
