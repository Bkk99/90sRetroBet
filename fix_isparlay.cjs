const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// 1. Move calculateEuroOdds outside App component
code = code.replace(/  const calculateEuroOdds = \(malayOdds: number\) => \{\n    if \(malayOdds === 0\) return 1;\n    return malayOdds > 0 \? 1 \+ malayOdds : 1 \+ \(1 \/ Math\.abs\(malayOdds\)\);\n  \};\n\n/, '');

// Find where to insert it at the top
code = code.replace(/export default function App\(\) \{/, 
`export const calculateEuroOdds = (malayOdds: number) => {
  if (malayOdds === 0) return 1;
  return malayOdds > 0 ? 1 + malayOdds : 1 + (1 / Math.abs(malayOdds));
};

export default function App() {`);

// 2. Define isParlay dynamically inside BetSlip
// Replace references in BetSlip with appropriate values
code = code.replace(/!isParlay/g, '!(bets.length > 1)');
code = code.replace(/isParlay \?/g, '(bets.length > 1) ?');

// But wait! Around 3949 it's inside `selectedHistory.bets.map`
// For selectedHistory, let's just make sure it uses `selectedHistory.bets.length > 1`
code = code.replace(
  /\{!\(bets\.length > 1\) \&\& bet\.odds < 0 \? 'text-red-600' : 'text-green-600'\}/g,
  "{!(selectedHistory ? selectedHistory.bets.length > 1 : bets.length > 1) && bet.odds < 0 ? 'text-red-600' : 'text-green-600'}"
);
code = code.replace(
  /\{\(bets\.length > 1\) \? calculateEuroOdds\(bet\.odds\)\.toFixed\(2\) : bet\.odds\.toFixed\(2\)\}/g,
  "{(selectedHistory ? selectedHistory.bets.length > 1 : bets.length > 1) ? calculateEuroOdds(bet.odds).toFixed(2) : bet.odds.toFixed(2)}"
);

// We need to be careful with the first replacements. Let's do it cleanly by checking the file
fs.writeFileSync('src/App.tsx', code);
console.log("Fixed isParlay reference");
