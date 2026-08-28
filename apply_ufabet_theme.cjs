const fs = require('fs');

let code = fs.readFileSync('src/App.tsx', 'utf-8');

// Header replacement (already done manually, but let's just make sure others match)
// Color replacements
code = code.replace(/bg-red-600/g, 'bg-emerald-600');
code = code.replace(/bg-red-500/g, 'bg-emerald-500');
code = code.replace(/text-red-500/g, 'text-emerald-400');
code = code.replace(/text-red-400/g, 'text-emerald-300');
code = code.replace(/border-red-500/g, 'border-emerald-500');
code = code.replace(/shadow-red-500/g, 'shadow-emerald-500');
code = code.replace(/hover:bg-red-600/g, 'hover:bg-emerald-600');
code = code.replace(/hover:text-red-400/g, 'hover:text-emerald-300');

// Card replacements
code = code.replace(/bg-slate-800/g, 'bg-slate-800/40 backdrop-blur-md');
code = code.replace(/bg-slate-900/g, 'bg-slate-900/60 backdrop-blur-lg');
code = code.replace(/border-slate-800/g, 'border-white/5');
code = code.replace(/border-slate-700/g, 'border-white/10');

// Specific text gradients
code = code.replace(/from-red-500 to-yellow-500/g, 'from-emerald-400 to-cyan-400');
code = code.replace(/from-yellow-600 to-red-600/g, 'from-emerald-500 to-teal-500');
code = code.replace(/hover:from-yellow-500 hover:to-red-500/g, 'hover:from-emerald-400 hover:to-teal-400');

fs.writeFileSync('src/App.tsx', code, 'utf-8');
console.log('Theme replaced.');
