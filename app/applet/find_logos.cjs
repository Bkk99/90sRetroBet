const cheerio = require('cheerio');
fetch('https://goal7.co/%E0%B9%82%E0%B8%84%E0%B9%8A%E0%B8%94%E0%B8%95%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%A7%E0%B8%B1%E0%B8%99%E0%B8%99%E0%B8%B5%E0%B9%89/', {
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  }
})
  .then(res => res.text())
  .then(text => {
    const $ = cheerio.load(text);
    $('tr').each((i, el) => {
      const homeTd = $(el).find('td.utable_f2');
      if (homeTd.length > 0) {
        const homeName = homeTd.text().trim();
        const imgs = $(el).find('img');
        if (imgs.length > 0) {
          console.log('Row with team:', homeName);
          imgs.each((j, img) => {
            console.log('  Img:', $(img).attr('src'), 'Alt:', $(img).attr('alt'));
          });
        }
      }
    });
  });
