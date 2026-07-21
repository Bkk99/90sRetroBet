const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf-8');

// Replace the calculateOddsWithAdvantage function
const newFunc = `const calculateOddsWithAdvantage = (isFavA = false) => {
                let probA = 0.50 + (Math.random() * 0.08 - 0.04); 
                const probB = 1 - probA;
                const houseEdge = 0.035; 
                const probAWithMargin = probA + houseEdge;
                const probBWithMargin = probB + houseEdge;
                const decimalA = 1 / probAWithMargin;
                const decimalB = 1 / probBWithMargin;
                const toMalay = (decimal) => {
                  let malay = decimal < 2.0 ? (decimal - 1) : (-1 / (decimal - 1));
                  if (malay > 0.99) malay = 0.99;
                  if (malay < -0.99) malay = -0.99;
                  return parseFloat(malay.toFixed(2));
                };
                
                return {
                  home: toMalay(decimalA),
                  away: toMalay(decimalB)
                };
              };`;

code = code.replace(/const calculateOddsWithAdvantage = \(\) => \{[\s\S]*?return \{\n\s*home:[^\n]*,\n\s*away:[^\n]*\n\s*\};\n\s*\};/, newFunc);

// Then replace the calls
code = code.replace(/const hdpOdds = calculateOddsWithAdvantage\(\);/g, 'const hdpOdds = calculateOddsWithAdvantage(isHomeFavorite);');
code = code.replace(/const ouOdds = calculateOddsWithAdvantage\(\);/g, 'const ouOdds = calculateOddsWithAdvantage(false);');

fs.writeFileSync('server.ts', code);
console.log("Patched server odds");
