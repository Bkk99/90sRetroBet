const cheerio = require('cheerio');
fetch('https://goal7.co/%E0%B8%9C%E0%B8%A5%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%AA%E0%B8%94/', {
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  }
})
  .then(res => res.text())
  .then(text => {
    const $ = cheerio.load(text);
    console.log('Total rows:', $('tr').length);
    
    const utableF2 = $('td.utable_f2');
    console.log('utable_f2 count:', utableF2.length);
    
    if (utableF2.length > 0) {
      const first = utableF2.first();
      console.log('First utable_f2 HTML:', first.html());
      console.log('Img in first:', first.find('img').attr('src'));
    }
  });
