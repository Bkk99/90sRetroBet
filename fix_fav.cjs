const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf-8');

const newFunc = `const calculateOddsWithAdvantage = (isFavA = false) => {
                let probA = 0.50 + (Math.random() * 0.04); // Random between 0.50 and 0.54
                if (!isFavA) {
                  probA = 0.50 - (Math.random() * 0.04); // Random between 0.46 and 0.50
                }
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

code = code.replace(/const calculateOddsWithAdvantage = \(\s*isFavA.*?\)\s*=>\s*\{[\s\S]*?return \{\n\s*home:[^\n]*,\n\s*away:[^\n]*\n\s*\};\n\s*\};/, newFunc);

fs.writeFileSync('server.ts', code);
console.log("Fixed fav");
