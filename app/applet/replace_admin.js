const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');
const newAdminPanel = fs.readFileSync('AdminPanelCode.tsx', 'utf8');

let startIdx = code.indexOf('function AdminPanel({ onBack, currentUser }');
if (startIdx === -1) {
  console.error('Could not find AdminPanel function');
  process.exit(1);
}

let endIdx = -1;
let openBraces = 0;
let started = false;

for (let i = startIdx; i < code.length; i++) {
  if (code[i] === '{') {
    openBraces++;
    started = true;
  } else if (code[i] === '}') {
    openBraces--;
  }

  if (started && openBraces === 0) {
    endIdx = i + 1;
    break;
  }
}

if (endIdx !== -1) {
  code = code.substring(0, startIdx) + newAdminPanel + code.substring(endIdx);
  fs.writeFileSync('src/App.tsx', code);
  console.log('AdminPanel replaced successfully');
} else {
  console.error('Could not find end of AdminPanel function');
}
