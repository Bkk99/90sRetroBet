const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// For HOME button
code = code.replace(
  /<span className="text-\[10px\] font-bold text-yellow-500\/80">\{match\.hdp\}<\/span>\s*<OddsDisplay value=\{match\.homeOdds\} \/>/g,
  `{(match.isHomeFavorite || match.hdp === 'เสมอ') && <span className="text-[10px] font-bold text-yellow-500/80">{match.hdp}</span>}
  <OddsDisplay value={match.homeOdds} />`
);

// For AWAY button
code = code.replace(
  /<span className="text-\[10px\] font-bold text-yellow-500\/80">\{match\.hdp\}<\/span>\s*<OddsDisplay value=\{match\.awayOdds\} \/>/g,
  `{match.isAwayFavorite && <span className="text-[10px] font-bold text-yellow-500/80">{match.hdp}</span>}
  <OddsDisplay value={match.awayOdds} />`
);

fs.writeFileSync('src/App.tsx', code);
console.log("Patched HDP display");
