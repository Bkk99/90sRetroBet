import * as cheerio from 'cheerio';

async function fetchMatches() {
  const res = await fetch('https://goal7.co/%E0%B9%82%E0%B8%84%E0%B9%8A%E0%B8%94%E0%B8%95%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%A7%E0%B8%B1%E0%B8%99%E0%B8%99%E0%B8%B5%E0%B9%89/');
  const html = await res.text();
  const $ = cheerio.load(html);
  
  const matches = [];
  $('tr').each((i, el) => {
    const text = $(el).text().trim().replace(/\s+/g, ' ');
    if (text) matches.push(text);
  });
  
  console.log(matches.slice(0, 20));
}

fetchMatches();
