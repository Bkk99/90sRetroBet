const cheerio = require('cheerio');
fetch('https://goal7.co/%E0%B8%9C%E0%B8%A5%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%AA%E0%B8%94/')
  .then(res => res.text())
  .then(text => {
    const $ = cheerio.load(text);
    // Find a match row
    const matchRow = $('tr').filter((i, el) => {
      return $(el).find('td.utable_f2').length > 0 && $(el).find('td.utable_f1').length > 0;
    }).first();
    
    if (matchRow.length > 0) {
      console.log('Match Row HTML:');
      console.log(matchRow.html());
      
      const homeTd = matchRow.find('td.utable_f2');
      const awayTd = matchRow.find('td.utable_f4');
      
      console.log('Home TD HTML:', homeTd.html());
      console.log('Away TD HTML:', awayTd.html());
      
      const homeImg = homeTd.find('img').attr('src');
      const awayImg = awayTd.find('img').attr('src');
      
      console.log('Home Img:', homeImg);
      console.log('Away Img:', awayImg);
    } else {
      console.log('No match row found');
    }
  });
