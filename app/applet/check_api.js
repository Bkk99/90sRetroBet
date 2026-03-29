import fetch from 'node-fetch';

async function check() {
  try {
    const res = await fetch('http://localhost:3000/api/matches');
    const data = await res.json();
    console.log("Total leagues:", data.length);
    let totalMatches = 0;
    let yesterdayMatches = 0;
    
    // Calculate yesterday's date string
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayDateStr = `${yesterday.getFullYear()}${String(yesterday.getMonth() + 1).padStart(2, '0')}${String(yesterday.getDate()).padStart(2, '0')}`;
    
    data.forEach(l => {
      totalMatches += l.matches.length;
      l.matches.forEach(m => {
        if (m.date === yesterdayDateStr) {
          yesterdayMatches++;
        }
      });
    });
    console.log("Total matches:", totalMatches);
    console.log("Yesterday matches:", yesterdayMatches);
  } catch (e) {
    console.error(e);
  }
}
check();
