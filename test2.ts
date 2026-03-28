import * as cheerio from 'cheerio';

async function fetchMatches() {
  const res = await fetch('https://goal7.co/%E0%B9%82%E0%B8%84%E0%B9%8A%E0%B8%94%E0%B8%95%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%A7%E0%B8%B1%E0%B8%99%E0%B8%99%E0%B8%B5%E0%B9%89/');
  const html = await res.text();
  const $ = cheerio.load(html);
  
  const matches = [];
  let currentLeague = '';
  
  $('tr').each((i, el) => {
    const isLeague = $(el).find('td.leaguename').length > 0;
    if (isLeague) {
      currentLeague = $(el).text().trim();
      return;
    }
    
    const time = $(el).find('td').eq(0).text().trim();
    if (time && time.includes(':')) {
      const home = $(el).find('td').eq(2).text().trim();
      const hdp = $(el).find('td').eq(3).text().trim();
      const away = $(el).find('td').eq(4).text().trim();
      const ou = $(el).find('td').eq(5).text().trim();
      
      matches.push({
        league: currentLeague,
        time,
        home,
        away,
        hdp,
        ou
      });
    }
  });
  
  console.log(JSON.stringify(matches.slice(0, 5), null, 2));
}

fetchMatches();
