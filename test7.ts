import * as cheerio from 'cheerio';

async function fetchGoal7Matches(url: string, dateLabel: string) {
  try {
    const res = await fetch(url);
    const data = await res.text();
    const $ = cheerio.load(data);
    const leagues: any[] = [];
    let currentLeague: any = null;
    let matchIdCounter = 1;

    $('tr').each((i, el) => {
      const isLeague = $(el).find('td.utable_league').length > 0;
      if (isLeague) {
        const leagueName = $(el).text().trim();
        currentLeague = {
          id: `goal7-${dateLabel}-${i}`,
          name: leagueName,
          country: "🌍",
          matches: []
        };
        leagues.push(currentLeague);
        return;
      }

      const timeTd = $(el).find('td.utable_f1').eq(0);
      const time = timeTd.text().trim();
      
      if (time && time.includes(':') && currentLeague) {
        const home = $(el).find('td.utable_f2').text().trim();
        const oddsHtml = $(el).find('td.utable_f3').html() || '';
        const oddsParts = oddsHtml.split('<br>').map(p => p.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim()).filter(p => p);
        const hdp = oddsParts[0] || '';
        const ou = oddsParts[1] || '';
        const away = $(el).find('td.utable_f4').text().trim();
        const score = $(el).find('td.utable_f5.classmore').text().trim();
        const prediction = $(el).find('td.utable_f6').text().trim();
        
        const isLive = score !== '? - ?' && score !== '';
        const isFinished = false;

        currentLeague.matches.push({
          id: `g7-${dateLabel}-${matchIdCounter++}`,
          date: dateLabel,
          time: time,
          home: home,
          away: away,
          hdp: hdp,
          homeOdds: 1.90,
          awayOdds: 1.90,
          ou: ou,
          overOdds: 1.90,
          underOdds: 1.90,
          isLive: isLive,
          isFinished: isFinished,
          score: score,
          minute: isLive ? "Live" : "0",
          prediction: prediction
        });
      }
    });
    
    return leagues.filter(l => l.matches.length > 0);
  } catch (e) {
    console.error("Error parsing Goal7", e);
    return [];
  }
}

fetchGoal7Matches('https://goal7.co/%E0%B9%82%E0%B8%84%E0%B9%8A%E0%B8%94%E0%B8%95%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%A7%E0%B8%B1%E0%B8%99%E0%B8%99%E0%B8%B5%E0%B9%89/', 'today').then(res => console.log(JSON.stringify(res.slice(0, 2), null, 2)));
