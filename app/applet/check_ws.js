import WebSocket from 'ws';

const ws = new WebSocket('ws://localhost:3000');

ws.on('open', () => {
  console.log('Connected to WebSocket');
});

ws.on('message', (data) => {
  const message = JSON.parse(data.toString());
  if (message.type === 'API_LEAGUES') {
    const leagues = message.data;
    console.log("Total leagues:", leagues.length);
    let totalMatches = 0;
    let yesterdayMatches = 0;
    
    // Calculate yesterday's date string
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayDateStr = `${yesterday.getFullYear()}${String(yesterday.getMonth() + 1).padStart(2, '0')}${String(yesterday.getDate()).padStart(2, '0')}`;
    
    leagues.forEach(l => {
      totalMatches += l.matches.length;
      l.matches.forEach(m => {
        if (m.date === yesterdayDateStr) {
          yesterdayMatches++;
        }
      });
    });
    console.log("Total matches:", totalMatches);
    console.log("Yesterday matches:", yesterdayMatches);
    process.exit(0);
  }
});

ws.on('error', (err) => {
  console.error(err);
  process.exit(1);
});
