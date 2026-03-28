import https from 'https';

const options = {
  hostname: 'free-api-live-football-data.p.rapidapi.com',
  path: '/football-get-matches-by-date?date=20241107',
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
    'x-rapidapi-host': 'free-api-live-football-data.p.rapidapi.com',
    'x-rapidapi-key': '1ef18ff5a2msh3a9b764a2fd256ep15eb14jsne2f63f761998'
  }
};

const req = https.request(options, res => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const parsed = JSON.parse(data);
    console.log(`Number of matches: ${parsed.response.matches.length}`);
  });
});

req.on('error', error => console.error(error));
req.end();
