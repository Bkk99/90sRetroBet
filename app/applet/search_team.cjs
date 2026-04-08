const http = require('https');

const searchTeam = (query) => {
  return new Promise((resolve, reject) => {
    const options = {
      method: 'GET',
      hostname: 'sportapi7.p.rapidapi.com',
      port: null,
      path: `/api/v1/search/all?q=${encodeURIComponent(query)}`,
      headers: {
        'x-rapidapi-key': 'ca97c4101cmsh750d096b4c5c3fbp116c68jsn75ce86b835b7',
        'x-rapidapi-host': 'sportapi7.p.rapidapi.com',
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, function (res) {
      const chunks = [];
      res.on('data', function (chunk) {
        chunks.push(chunk);
      });
      res.on('end', function () {
        const body = Buffer.concat(chunks);
        resolve(JSON.parse(body.toString()));
      });
    });

    req.on('error', reject);
    req.end();
  });
};

searchTeam('Lakers')
  .then(data => {
    console.log(JSON.stringify(data, null, 2));
  })
  .catch(err => console.error(err));
