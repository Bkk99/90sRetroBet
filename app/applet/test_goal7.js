const cheerio = require('cheerio');
fetch('https://goal7.co/%E0%B8%9C%E0%B8%A5%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%AA%E0%B8%94/')
  .then(res => res.text())
  .then(text => {
    const $ = cheerio.load(text);
    const html = $('tr').eq(1).html();
    console.log(html);
  });
