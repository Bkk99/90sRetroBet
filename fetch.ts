import * as cheerio from "cheerio";
import https from "https";

https.get("https://goal7.co/%E0%B9%82%E0%B8%84%E0%B9%8A%E0%B8%94%E0%B8%95%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%A7%E0%B8%B1%E0%B8%99%E0%B8%99%E0%B8%B5%E0%B9%89/", (res) => {
  console.log("Response status:", res.statusCode);
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const $ = cheerio.load(data);
    const rows = $('tr.utable_tr').slice(0, 5);
    rows.each((i, el) => {
      const oddsTd = $(el).find('td.classodds');
      const oddsHtml = oddsTd.html();
      const oddsText = oddsTd.text().replace(/\u00a0/g, ' ').trim();
      const oddsParts = oddsText.split(/\s+/);
      const odds = oddsParts[0] || '';
      const odds2 = oddsParts[1] || '';
      
      let home = $(el).find('td.utable_f2 span').text().replace(/\[\d+\]/g, '').trim();
      let away = $(el).find('td.utable_f4 span').text().replace(/\[\d+\]/g, '').trim();
      
      console.log(`\nROW ${i}: ${home} vs ${away}`);
      console.log(`oddsParts:`, oddsParts);
      console.log(`odds:`, odds);
      console.log(`odds2:`, odds2);
    });
  });
}).on('error', e => console.error(e));
