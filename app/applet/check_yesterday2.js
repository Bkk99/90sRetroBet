import https from 'https';
import * as cheerio from 'cheerio';

https.get('https://goal7.co/%E0%B8%9C%E0%B8%A5%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B9%80%E0%B8%A1%E0%B8%B7%E0%B9%88%E0%B8%AD%E0%B8%84%E0%B8%B7%E0%B8%99/', {
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
  }
}, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const $ = cheerio.load(data);
    let count = 0;
    $('tr').each((i, el) => {
      const isLeague = $(el).find('td.utable_league').length > 0;
      if (isLeague) return;
      
      const score = $(el).find('td.utable_f5.classmore').text().trim();
      const state = $(el).find('td.utable_f1 .state').text().trim();
      const home = $(el).find('td.utable_f4').text().trim();
      const away = $(el).find('td.utable_f6').text().trim();
      
      if (count < 5) {
        console.log(`Match: ${home} vs ${away} | Score: ${score} | State: ${state}`);
        count++;
      }
    });
  });
});
