const cheerio = require('cheerio');
fetch('https://goal7.co/', {
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  }
})
  .then(res => res.text())
  .then(text => {
    const $ = cheerio.load(text);
    $('tr').each((i, el) => {
      const liveId = $(el).attr('data-live-id') || $(el).attr('id');
      if (liveId && liveId.length > 5) {
        console.log('Live ID:', liveId, 'Teams:', $(el).find('td.utable_f2').text().trim(), 'vs', $(el).find('td.utable_f4').text().trim());
      }
    });
  });
