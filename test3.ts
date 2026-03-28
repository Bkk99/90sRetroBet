import * as cheerio from 'cheerio';

async function fetchMatches() {
  const res = await fetch('https://goal7.co/%E0%B9%82%E0%B8%84%E0%B9%8A%E0%B8%94%E0%B8%95%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%A7%E0%B8%B1%E0%B8%99%E0%B8%99%E0%B8%B5%E0%B9%89/');
  const html = await res.text();
  const $ = cheerio.load(html);
  
  let found = false;
  $('tr').each((i, el) => {
    const time = $(el).find('td').eq(0).text().trim();
    if (time && time.includes(':') && !found) {
      console.log($(el).html());
      found = true;
    }
  });
}

fetchMatches();
