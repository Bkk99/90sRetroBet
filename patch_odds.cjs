const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// Fix potentialWin logic and totalOdds display
code = code.replace(
  /const totalOdds = bets.reduce[^\n]+;/g,
  `const isParlay = bets.length > 1;
  const totalOdds = isParlay ? bets.reduce((acc, bet) => acc * calculateEuroOdds(bet.odds), 1).toFixed(2) : (bets.length === 1 ? calculateEuroOdds(bets[0].odds).toFixed(2) : "0.00");`
);

code = code.replace(
  /const potentialWin = [^\n]+;/g,
  `const getPotentialWin = () => {
    const s = parseFloat(stake || "0");
    if (isNaN(s) || s <= 0) return "0.00";
    if (!isParlay && bets.length === 1) {
      const odd = bets[0].odds;
      if (odd > 0) return (s * (1 + odd)).toFixed(2);
      return (s + (s * Math.abs(odd))).toFixed(2); // Wait, if odd < 0, payout is Stake + Risk? 
      // No! Payout = Target Profit (Stake) + Risk (Stake * abs(odd)).
    }
    return (s * parseFloat(totalOdds)).toFixed(2);
  };
  const potentialWin = getPotentialWin();`
);

fs.writeFileSync('src/App.tsx', code);
console.log("Patched potentialWin");
