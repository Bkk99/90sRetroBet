import fetch from 'node-fetch';
async function test() {
  // Try to get more details using getMatchDetails
  const res = await fetch('http://localhost:3000/api/soccer/match/eng.1/740908');
  const data = await res.json();
  console.log(JSON.stringify(data, null, 2).substring(0, 2000));
}
test();
