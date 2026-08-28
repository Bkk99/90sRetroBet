const fs = require('fs');

let code = fs.readFileSync('src/App.tsx', 'utf-8');

// Add import
const importAssistant = `import { UFABETAssistant } from './components/UFABETAssistant';\n`;
if (!code.includes('UFABETAssistant')) {
  code = code.replace(/import { GoogleMeetModal } from '\.\/components\/GoogleMeetModal';/, 
    `import { GoogleMeetModal } from './components/GoogleMeetModal';\n${importAssistant}`);
}

// Inject into render, before the closing </div> of min-h-screen
if (!code.includes('<UFABETAssistant />')) {
  code = code.replace(/<\/div>\n\s*<\/div>\n\s*\);/, `  <UFABETAssistant />\n      </div>\n    </div>\n  );`);
}

fs.writeFileSync('src/App.tsx', code, 'utf-8');
console.log('Injected UFABETAssistant');
