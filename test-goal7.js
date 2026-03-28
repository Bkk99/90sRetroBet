import * as cheerio from 'cheerio';

async function run() {
  const res = await fetch('https://goal7.co/%E0%B9%82%E0%B8%84%E0%B9%8A%E0%B8%94%E0%B8%95%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%A7%E0%B8%B1%E0%B8%99%E0%B8%99%E0%B8%B5%E0%B9%89/', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
  });
  const data = await res.text();
  const $ = cheerio.load(data);
  console.log('Total tr:', $('tr').length);
  $('tr').each((i, el) => {
    const isLeague = $(el).find('td.utable_league').length > 0;
    if (isLeague) return;

    const timeTd = $(el).find('td.utable_f1').eq(0);
    const time = timeTd.text().trim();
    
    if (time) {
      const homeSpan = $(el).find('td.utable_f2 span');
      const awaySpan = $(el).find('td.utable_f4 span');
      
      let home = homeSpan.text().trim() || $(el).find('td.utable_f2').text().trim();
      let away = awaySpan.text().trim() || $(el).find('td.utable_f4').text().trim();
      
      if (home.includes('เจ้าบ้าน') || away.includes('ทีมเยือน')) {
        console.log(`Found placeholder match: ${home} vs ${away}, class: ${$(el).attr('class')}`);
      }
    }
  });
}
run();
