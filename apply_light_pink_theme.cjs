const fs = require('fs');

let code = fs.readFileSync('src/App.tsx', 'utf-8');

// Replace dark mode backgrounds with light mode equivalents + glassmorphism
code = code.replace(/bg-slate-900\/60/g, 'bg-white/70 backdrop-blur-xl shadow-lg shadow-pink-500/5 border-white/20');
code = code.replace(/bg-slate-900/g, 'bg-white');
code = code.replace(/bg-slate-800\/40/g, 'bg-white/60 backdrop-blur-lg shadow-sm border-white/40');
code = code.replace(/bg-slate-800/g, 'bg-slate-50');
code = code.replace(/bg-slate-700/g, 'bg-slate-100');

// Replace text colors
code = code.replace(/text-white/g, 'text-slate-800');
code = code.replace(/text-slate-100/g, 'text-slate-700');
code = code.replace(/text-slate-200/g, 'text-slate-600');
code = code.replace(/text-slate-300/g, 'text-slate-500');
code = code.replace(/text-slate-400/g, 'text-slate-500');
code = code.replace(/text-slate-500/g, 'text-slate-400');

// Replace border colors
code = code.replace(/border-slate-800/g, 'border-slate-200');
code = code.replace(/border-slate-700/g, 'border-slate-200');
code = code.replace(/border-white\/5/g, 'border-pink-500/10');
code = code.replace(/border-white\/10/g, 'border-pink-500/20');
code = code.replace(/border-white\/20/g, 'border-pink-500/30');

// Replace green/teal (UFABET 2027 Theme) with Pink/Rose (Luxury Theme)
// Backgrounds
code = code.replace(/bg-emerald-600/g, 'bg-pink-500');
code = code.replace(/bg-emerald-500/g, 'bg-pink-400');
code = code.replace(/hover:bg-emerald-600/g, 'hover:bg-pink-500');
code = code.replace(/hover:bg-emerald-500/g, 'hover:bg-pink-400');

// Gradients
code = code.replace(/from-emerald-400 to-emerald-600/g, 'from-pink-400 to-rose-500');
code = code.replace(/from-emerald-400 to-cyan-400/g, 'from-pink-400 to-rose-400');
code = code.replace(/from-emerald-500 to-teal-500/g, 'from-pink-500 to-rose-500');
code = code.replace(/hover:from-emerald-400 hover:to-teal-400/g, 'hover:from-pink-400 hover:to-rose-400');
code = code.replace(/from-emerald-600 to-teal-700/g, 'from-pink-500 to-rose-600');
code = code.replace(/from-blue-600 to-emerald-600/g, 'from-purple-500 to-pink-500');
code = code.replace(/hover:from-blue-500 hover:to-emerald-500/g, 'hover:from-purple-400 hover:to-pink-400');
code = code.replace(/from-emerald-400 to-teal-600/g, 'from-pink-400 to-rose-500');


// Text colors
code = code.replace(/text-emerald-400/g, 'text-pink-500');
code = code.replace(/text-emerald-300/g, 'text-pink-400');
code = code.replace(/text-emerald-500/g, 'text-pink-500');
code = code.replace(/text-emerald-200/g, 'text-pink-300');
code = code.replace(/hover:text-emerald-300/g, 'hover:text-pink-400');

// Borders
code = code.replace(/border-emerald-500/g, 'border-pink-400');
code = code.replace(/border-emerald-400\/30/g, 'border-pink-400/30');

// Shadows
code = code.replace(/shadow-emerald-500/g, 'shadow-pink-400');

// Specific header fixes for the new theme
code = code.replace(/<span className="font-bold text-xl text-slate-800">UFA<\/span>/g, '<span className="font-bold text-xl text-white">UFA</span>');
// Fix text-white inside colored buttons (it got replaced to text-slate-800 earlier)
// Actually it's hard to distinguish. Let's fix the header logo manually.

fs.writeFileSync('src/App.tsx', code, 'utf-8');
console.log('Light Pink Luxury theme applied.');
