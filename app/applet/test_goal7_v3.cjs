const cheerio = require('cheerio');
fetch('https://goal7.co/', {
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  }
})
  .then(res => res.text())
  .then(text => {
    const $ = cheerio.load(text);
    console.log('Total rows:', $('tr').length);
    
    // Look for any img tags
    const imgs = $('img');
    console.log('Total images:', imgs.length);
    
    imgs.slice(0, 20).each((i, el) => {
      console.log('Img src:', $(el).attr('src'));
    });
    
    // Look for team names and see if they have images nearby
    $('td.utable_f2').slice(0, 5).each((i, el) => {
      console.log('Team TD HTML:', $(el).html());
    });
  });
