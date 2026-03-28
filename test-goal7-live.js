import * as cheerio from 'cheerio';
import https from 'https';

async function fetchGoal7Live() {
  const url = 'https://goal7.co/%E0%B8%9C%E0%B8%A5%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%AA%E0%B8%94/';
  return new Promise((resolve) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const $ = cheerio.load(data);
        console.log('Total tr:', $('tr').length);
        $('tr').each((i, el) => {
          const isLeague = $(el).find('td.utable_league').length > 0;
          if (isLeague) {
            console.log('League:', $(el).text().trim());
            return;
          }
          const time = $(el).find('td.utable_f1').eq(0).text().trim();
          const score = $(el).find('td.utable_f5.classmore').text().trim();
          if (time && score) {
            console.log(`Match: ${time} | ${score}`);
          }
        });
        resolve();
      });
    });
  });
}

fetchGoal7Live();
