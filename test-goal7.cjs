const cheerio = require('cheerio');
const https = require('https');

https.get('https://goal7.co/%E0%B9%82%E0%B8%84%E0%B9%8A%E0%B8%94%E0%B8%95%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%A7%E0%B8%B1%E0%B8%99%E0%B8%99%E0%B8%B5%E0%B9%89/', (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    const $ = cheerio.load(data);
    const rows = $('tr.utable_tr_1, tr.utable_tr_2').slice(0, 5);
    rows.each((i, el) => {
      const time = $(el).find('td.utable_f2').text().trim();
      const score = $(el).find('td.utable_f5.classmore').text().trim();
      const home = $(el).find('td.utable_f3').text().trim();
      const away = $(el).find('td.utable_f4').text().trim();
      console.log(`Match: ${home} vs ${away}`);
      console.log(`Time: ${time}`);
      console.log(`Score: ${score}`);
      console.log('---');
    });
  });
});
