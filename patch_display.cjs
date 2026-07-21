const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// Replace bet.odds display in slip with calculated EU odds if parlay
code = code.replace(
  /<span className=\{`font-bold \$\{bet\.odds < 0 \? 'text-red-600' : ''\}`\}>\{bet\.odds\.toFixed\(2\)\}<\/span>/g,
  `<span className={\`font-bold \${!isParlay && bet.odds < 0 ? 'text-red-600' : 'text-green-600'}\}>
    {isParlay ? calculateEuroOdds(bet.odds).toFixed(2) : bet.odds.toFixed(2)}
  </span>`
);

// Replace the other occurrence in single bet layout inside slip
code = code.replace(
  /<div className=\{`font-bold text-lg \$\{bet\.odds < 0 \? 'text-red-600' : ''\}`\}>\{bet\.odds\.toFixed\(2\)\}<\/div>/g,
  `<div className={\`font-bold text-lg \${!isParlay && bet.odds < 0 ? 'text-red-600' : 'text-green-600'}\}>
    {isParlay ? calculateEuroOdds(bet.odds).toFixed(2) : bet.odds.toFixed(2)}
  </div>`
);

fs.writeFileSync('src/App.tsx', code);
console.log("Patched display");
