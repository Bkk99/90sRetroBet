const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

code = code.replace(
  /className=\{\`font-bold \$\{\!isParlay \&\& bet\.odds < 0 \? 'text-red-600' : 'text-green-600'\}\}>\n/g,
  "className={`font-bold ${!isParlay && bet.odds < 0 ? 'text-red-600' : 'text-green-600'}`}>\n"
);
code = code.replace(
  /className=\{\`font-bold text-lg \$\{\!isParlay \&\& bet\.odds < 0 \? 'text-red-600' : 'text-green-600'\}\}>\n/g,
  "className={`font-bold text-lg ${!isParlay && bet.odds < 0 ? 'text-red-600' : 'text-green-600'}`}>\n"
);

fs.writeFileSync('src/App.tsx', code);
console.log("Fixed syntax");
