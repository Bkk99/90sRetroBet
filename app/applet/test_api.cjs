const https = require('https');
const options = {
  method: 'GET',
  hostname: 'sportapi7.p.rapidapi.com',
  path: '/api/v1/player/817181/unique-tournament/132/season/65360/ratings',
  headers: {
    'x-rapidapi-key': 'ca97c4101cmsh750d096b4c5c3fbp116c68jsn75ce86b835b7',
    'x-rapidapi-host': 'sportapi7.p.rapidapi.com',
    'Content-Type': 'application/json'
  }
};
const req = https.request(options, function (res) {
  const chunks = [];
  res.on('data', function (chunk) { chunks.push(chunk); });
  res.on('end', function () {
    const body = Buffer.concat(chunks);
    console.log(body.toString());
  });
});
req.end();
