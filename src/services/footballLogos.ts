// Football Logos Mapping & Resolver using luukhopman/football-logos repo & CDN fallbacks
// Repository: https://github.com/luukhopman/football-logos

const RAW_GITHUB_BASE = 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos';

// Direct mappings for major European and International clubs and national teams
export const FOOTBALL_LOGOS_MAP: Record<string, string> = {
  // Premier League (England)
  "Arsenal": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Arsenal%20FC.png`,
  "Aston Villa": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Aston%20Villa%20FC.png`,
  "Bournemouth": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/AFC%20Bournemouth.png`,
  "Brentford": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Brentford%20FC.png`,
  "Brighton": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Brighton%20%26%20Hove%20Albion.png`,
  "Chelsea": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Chelsea%20FC.png`,
  "Crystal Palace": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Crystal%20Palace%20FC.png`,
  "Everton": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Everton%20FC.png`,
  "Fulham": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Fulham%20FC.png`,
  "Ipswich": `${RAW_GITHUB_BASE}/England%20-%20Championship/Ipswich%20Town.png`,
  "Ipswich Town": `${RAW_GITHUB_BASE}/England%20-%20Championship/Ipswich%20Town.png`,
  "Leeds": `${RAW_GITHUB_BASE}/England%20-%20Championship/Leeds%20United.png`,
  "Leeds United": `${RAW_GITHUB_BASE}/England%20-%20Championship/Leeds%20United.png`,
  "Leicester": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Leicester%20City.png`,
  "Leicester City": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Leicester%20City.png`,
  "Liverpool": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Liverpool%20FC.png`,
  "Man City": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Manchester%20City.png`,
  "Manchester City": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Manchester%20City.png`,
  "Man United": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Manchester%20United.png`,
  "Manchester United": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Manchester%20United.png`,
  "Newcastle": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Newcastle%20United.png`,
  "Newcastle United": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Newcastle%20United.png`,
  "Nottingham Forest": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Nottingham%20Forest.png`,
  "Southampton": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Southampton%20FC.png`,
  "Tottenham": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Tottenham%20Hotspur.png`,
  "Tottenham Hotspur": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Tottenham%20Hotspur.png`,
  "Spurs": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Tottenham%20Hotspur.png`,
  "West Ham": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/West%20Ham%20United.png`,
  "West Ham United": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/West%20Ham%20United.png`,
  "Wolves": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Wolverhampton%20Wanderers.png`,
  "Wolverhampton": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Wolverhampton%20Wanderers.png`,
  "Wolverhampton Wanderers": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Wolverhampton%20Wanderers.png`,

  // Championship & Other English
  "Burnley": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Burnley%20FC.png`,
  "Sheffield United": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Sheffield%20United.png`,
  "Luton Town": `${RAW_GITHUB_BASE}/England%20-%20Premier%20League/Luton%20Town.png`,
  "Sunderland": `${RAW_GITHUB_BASE}/England%20-%20Championship/Sunderland%20AFC.png`,
  "Middlesbrough": `${RAW_GITHUB_BASE}/England%20-%20Championship/Middlesbrough%20FC.png`,
  "West Brom": `${RAW_GITHUB_BASE}/England%20-%20Championship/West%20Bromwich%20Albion.png`,
  "Watford": `${RAW_GITHUB_BASE}/England%20-%20Championship/Watford%20FC.png`,
  "Norwich": `${RAW_GITHUB_BASE}/England%20-%20Championship/Norwich%20City.png`,
  "Coventry": `${RAW_GITHUB_BASE}/England%20-%20Championship/Coventry%20City.png`,
  "Bristol City": `${RAW_GITHUB_BASE}/England%20-%20Championship/Bristol%20City.png`,
  "Blackburn": `${RAW_GITHUB_BASE}/England%20-%20Championship/Blackburn%20Rovers.png`,
  "Stoke City": `${RAW_GITHUB_BASE}/England%20-%20Championship/Stoke%20City.png`,
  "Hull City": `${RAW_GITHUB_BASE}/England%20-%20Championship/Hull%20City.png`,
  "QPR": `${RAW_GITHUB_BASE}/England%20-%20Championship/Queens%20Park%20Rangers.png`,
  "Derby County": `${RAW_GITHUB_BASE}/England%20-%20Championship/Derby%20County.png`,
  "Portsmouth": `${RAW_GITHUB_BASE}/England%20-%20Championship/Portsmouth%20FC.png`,
  "Swansea": `${RAW_GITHUB_BASE}/England%20-%20Championship/Swansea%20City.png`,

  // La Liga (Spain)
  "Real Madrid": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/Real%20Madrid.png`,
  "Barcelona": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/FC%20Barcelona.png`,
  "FC Barcelona": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/FC%20Barcelona.png`,
  "Atletico Madrid": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/Atl%C3%A9tico%20Madrid.png`,
  "Athletic Bilbao": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/Athletic%20Bilbao.png`,
  "Real Sociedad": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/Real%20Sociedad.png`,
  "Real Betis": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/Real%20Betis.png`,
  "Sevilla": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/Sevilla%20FC.png`,
  "Villarreal": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/Villarreal%20CF.png`,
  "Valencia": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/Valencia%20CF.png`,
  "Espanyol": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/RCD%20Espanyol.png`,
  "Mallorca": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/RCD%20Mallorca.png`,
  "Girona": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/Girona%20FC.png`,
  "Osasuna": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/CA%20Osasuna.png`,
  "Celta Vigo": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/Celta%20de%20Vigo.png`,
  "Getafe": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/Getafe%20CF.png`,
  "Rayo Vallecano": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/Rayo%20Vallecano.png`,
  "Las Palmas": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/UD%20Las%20Palmas.png`,
  "Alaves": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/Deportivo%20Alav%C3%A9s.png`,
  "Malaga": `${RAW_GITHUB_BASE}/Spain%20-%20Segunda%20Divisi%C3%B3n/M%C3%A1laga%20CF.png`,
  "Leganes": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/CD%20Legan%C3%A9s.png`,
  "Valladolid": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/Real%20Valladolid.png`,
  "Cadiz": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/C%C3%A1diz%20CF.png`,
  "Almeria": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/UD%20Almer%C3%ADa.png`,
  "Granada": `${RAW_GITHUB_BASE}/Spain%20-%20La%20Liga/Granada%20CF.png`,
  "Levante": `${RAW_GITHUB_BASE}/Spain%20-%20Segunda%20Divisi%C3%B3n/Levante%20UD.png`,

  // Serie A (Italy)
  "Inter": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/Inter%20Milan.png`,
  "Inter Milan": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/Inter%20Milan.png`,
  "Milan": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/AC%20Milan.png`,
  "AC Milan": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/AC%20Milan.png`,
  "Juventus": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/Juventus%20FC.png`,
  "Napoli": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/SSC%20Napoli.png`,
  "Atalanta": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/Atalanta%20BC.png`,
  "Roma": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/AS%20Roma.png`,
  "Lazio": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/SS%20Lazio.png`,
  "Fiorentina": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/ACF%20Fiorentina.png`,
  "Bologna": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/Bologna%20FC%201909.png`,
  "Torino": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/Torino%20FC.png`,
  "Parma": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20B/Parma%20Calcio%201913.png`,
  "Como": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20B/Como%201907.png`,
  "Genoa": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/Genoa%20CFC.png`,
  "Monza": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/AC%20Monza.png`,
  "Udinese": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/Udinese%20Calcio.png`,
  "Empoli": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/Empoli%20FC.png`,
  "Cagliari": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/Cagliari%20Calcio.png`,
  "Verona": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/Hellas%20Verona%20FC.png`,
  "Hellas Verona": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/Hellas%20Verona%20FC.png`,
  "Venezia": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20B/Venezia%20FC.png`,
  "Sassuolo": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/US%20Sassuolo%20Calcio.png`,
  "Salernitana": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/US%20Salernitana%201919.png`,
  "Lecce": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/US%20Lecce.png`,
  "Frosinone": `${RAW_GITHUB_BASE}/Italy%20-%20Serie%20A/Frosinone%20Calcio.png`,

  // Bundesliga (Germany)
  "Bayern Munich": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/FC%20Bayern%20M%C3%BCnchen.png`,
  "Bayern": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/FC%20Bayern%20M%C3%BCnchen.png`,
  "Borussia Dortmund": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/Borussia%20Dortmund.png`,
  "Dortmund": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/Borussia%20Dortmund.png`,
  "Bayer Leverkusen": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/Bayer%2004%20Leverkusen.png`,
  "Leverkusen": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/Bayer%2004%20Leverkusen.png`,
  "RB Leipzig": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/RB%20Leipzig.png`,
  "Leipzig": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/RB%20Leipzig.png`,
  "Eintracht Frankfurt": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/Eintracht%20Frankfurt.png`,
  "Frankfurt": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/Eintracht%20Frankfurt.png`,
  "VfB Stuttgart": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/VfB%20Stuttgart.png`,
  "Stuttgart": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/VfB%20Stuttgart.png`,
  "Wolfsburg": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/VfL%20Wolfsburg.png`,
  "VfL Wolfsburg": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/VfL%20Wolfsburg.png`,
  "Borussia Monchengladbach": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/Borussia%20M%C3%B6nchengladbach.png`,
  "Monchengladbach": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/Borussia%20M%C3%B6nchengladbach.png`,
  "Freiburg": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/SC%20Freiburg.png`,
  "SC Freiburg": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/SC%20Freiburg.png`,
  "Union Berlin": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/1.%20FC%20Union%20Berlin.png`,
  "Werder Bremen": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/SV%20Werder%20Bremen.png`,
  "Hoffenheim": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/TSG%201899%20Hoffenheim.png`,
  "Mainz": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/1.%20FSV%20Mainz%2005.png`,
  "Mainz 05": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/1.%20FSV%20Mainz%2005.png`,
  "Augsburg": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/FC%20Augsburg.png`,
  "Heidenheim": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/1.%20FC%20Heidenheim%201846.png`,
  "St. Pauli": `${RAW_GITHUB_BASE}/Germany%20-%202.%20Bundesliga/FC%20St.%20Pauli.png`,
  "Holstein Kiel": `${RAW_GITHUB_BASE}/Germany%20-%202.%20Bundesliga/Holstein%20Kiel.png`,
  "Bochum": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/VfL%20Bochum.png`,
  "Koln": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/1.%20FC%20K%C3%B6ln.png`,
  "FC Koln": `${RAW_GITHUB_BASE}/Germany%20-%20Bundesliga/1.%20FC%20K%C3%B6ln.png`,
  "Schalke": `${RAW_GITHUB_BASE}/Germany%20-%202.%20Bundesliga/FC%20Schalke%2004.png`,
  "Hamburg": `${RAW_GITHUB_BASE}/Germany%20-%202.%20Bundesliga/Hamburger%20SV.png`,
  "Hertha Berlin": `${RAW_GITHUB_BASE}/Germany%20-%202.%20Bundesliga/Hertha%20BSC.png`,

  // Ligue 1 (France)
  "Paris Saint-Germain": `${RAW_GITHUB_BASE}/France%20-%20Ligue%201/Paris%20Saint-Germain.png`,
  "PSG": `${RAW_GITHUB_BASE}/France%20-%20Ligue%201/Paris%20Saint-Germain.png`,
  "Monaco": `${RAW_GITHUB_BASE}/France%20-%20Ligue%201/AS%20Monaco.png`,
  "AS Monaco": `${RAW_GITHUB_BASE}/France%20-%20Ligue%201/AS%20Monaco.png`,
  "Marseille": `${RAW_GITHUB_BASE}/France%20-%20Ligue%201/Olympique%20de%20Marseille.png`,
  "Olympique Marseille": `${RAW_GITHUB_BASE}/France%20-%20Ligue%201/Olympique%20de%20Marseille.png`,
  "Lyon": `${RAW_GITHUB_BASE}/France%20-%20Ligue%201/Olympique%20Lyonnais.png`,
  "Olympique Lyon": `${RAW_GITHUB_BASE}/France%20-%20Ligue%201/Olympique%20Lyonnais.png`,
  "Lille": `${RAW_GITHUB_BASE}/France%20-%20Ligue%201/LOSC%20Lille.png`,
  "Nice": `${RAW_GITHUB_BASE}/France%20-%20Ligue%201/OGC%20Nice.png`,
  "Lens": `${RAW_GITHUB_BASE}/France%20-%20Ligue%201/RC%20Lens.png`,
  "Rennes": `${RAW_GITHUB_BASE}/France%20-%20Ligue%201/Stade%20Rennais%20FC.png`,
  "Toulouse": `${RAW_GITHUB_BASE}/France%20-%20Ligue%201/Toulouse%20FC.png`,
  "Strasbourg": `${RAW_GITHUB_BASE}/France%20-%20Ligue%201/RC%20Strasbourg%20Alsace.png`,
  "Brest": `${RAW_GITHUB_BASE}/France%20-%20Ligue%201/Stade%20Brestois%2029.png`,
  "Reims": `${RAW_GITHUB_BASE}/France%20-%20Ligue%201/Stade%20de%20Reims.png`,
  "Montpellier": `${RAW_GITHUB_BASE}/France%20-%20Ligue%201/Montpellier%20HSC.png`,
  "Nantes": `${RAW_GITHUB_BASE}/France%20-%20Ligue%201/FC%20Nantes.png`,
  "Auxerre": `${RAW_GITHUB_BASE}/France%20-%20Ligue%202/AJ%20Auxerre.png`,
  "Angers": `${RAW_GITHUB_BASE}/France%20-%20Ligue%202/Angers%20SCO.png`,
  "Saint-Etienne": `${RAW_GITHUB_BASE}/France%20-%20Ligue%202/AS%20Saint-%C3%89tienne.png`,
  "Le Havre": `${RAW_GITHUB_BASE}/France%20-%20Ligue%201/Le%20Havre%20AC.png`,

  // Other European Giants & International
  "Ajax": `${RAW_GITHUB_BASE}/Netherlands%20-%20Eredivisie/AFC%20Ajax.png`,
  "PSV": `${RAW_GITHUB_BASE}/Netherlands%20-%20Eredivisie/PSV%20Eindhoven.png`,
  "PSV Eindhoven": `${RAW_GITHUB_BASE}/Netherlands%20-%20Eredivisie/PSV%20Eindhoven.png`,
  "Feyenoord": `${RAW_GITHUB_BASE}/Netherlands%20-%20Eredivisie/Feyenoord%20Rotterdam.png`,
  "AZ Alkmaar": `${RAW_GITHUB_BASE}/Netherlands%20-%20Eredivisie/AZ%20Alkmaar.png`,
  "Twente": `${RAW_GITHUB_BASE}/Netherlands%20-%20Eredivisie/FC%20Twente.png`,
  "Benfica": `${RAW_GITHUB_BASE}/Portugal%20-%20Primeira%20Liga/SL%20Benfica.png`,
  "Porto": `${RAW_GITHUB_BASE}/Portugal%20-%20Primeira%20Liga/FC%20Porto.png`,
  "Sporting CP": `${RAW_GITHUB_BASE}/Portugal%20-%20Primeira%20Liga/Sporting%20CP.png`,
  "Sporting": `${RAW_GITHUB_BASE}/Portugal%20-%20Primeira%20Liga/Sporting%20CP.png`,
  "Sporting Lisbon": `${RAW_GITHUB_BASE}/Portugal%20-%20Primeira%20Liga/Sporting%20CP.png`,
  "Braga": `${RAW_GITHUB_BASE}/Portugal%20-%20Primeira%20Liga/SC%20Braga.png`,
  "Galatasaray": `${RAW_GITHUB_BASE}/Turkey%20-%20S%C3%BCper%20Lig/Galatasaray%20SK.png`,
  "Fenerbahce": `${RAW_GITHUB_BASE}/Turkey%20-%20S%C3%BCper%20Lig/Fenerbah%C3%A7e%20SK.png`,
  "Besiktas": `${RAW_GITHUB_BASE}/Turkey%20-%20S%C3%BCper%20Lig/Be%C5%9Fikta%C5%9F%20JK.png`,
  "Trabzonspor": `${RAW_GITHUB_BASE}/Turkey%20-%20S%C3%BCper%20Lig/Trabzonspor.png`,
  "Celtic": `${RAW_GITHUB_BASE}/Scotland%20-%20Scottish%20Premiership/Celtic%20FC.png`,
  "Rangers": `${RAW_GITHUB_BASE}/Scotland%20-%20Scottish%20Premiership/Rangers%20FC.png`,
  "Club Brugge": `${RAW_GITHUB_BASE}/Belgium%20-%20Pro%20League/Club%20Brugge%20KV.png`,
  "Anderlecht": `${RAW_GITHUB_BASE}/Belgium%20-%20Pro%20League/RSC%20Anderlecht.png`,
  "Genk": `${RAW_GITHUB_BASE}/Belgium%20-%20Pro%20League/KRC%20Genk.png`,
  "Union SG": `${RAW_GITHUB_BASE}/Belgium%20-%20Pro%20League/Royale%20Union%20Saint-Gilloise.png`,
  "Salzburg": `${RAW_GITHUB_BASE}/Austria%20-%20Bundesliga/FC%20Red%20Bull%20Salzburg.png`,
  "Red Bull Salzburg": `${RAW_GITHUB_BASE}/Austria%20-%20Bundesliga/FC%20Red%20Bull%20Salzburg.png`,
  "Shakhtar Donetsk": `${RAW_GITHUB_BASE}/Ukraine%20-%20Premier%20League/FC%20Shakhtar%20Donetsk.png`,
  "Dynamo Kyiv": `${RAW_GITHUB_BASE}/Ukraine%20-%20Premier%20League/FC%20Dynamo%20Kyiv.png`,
  "Olympiacos": `${RAW_GITHUB_BASE}/Greece%20-%20Super%20League/Olympiacos%20FC.png`,
  "Panathinaikos": `${RAW_GITHUB_BASE}/Greece%20-%20Super%20League/Panathinaikos%20FC.png`,
  "PAOK": `${RAW_GITHUB_BASE}/Greece%20-%20Super%20League/PAOK%20FC.png`,
  "AEK Athens": `${RAW_GITHUB_BASE}/Greece%20-%20Super%20League/AEK%20Athens%20FC.png`,
  "Al Hilal": "https://media.api-sports.io/football/teams/2939.png",
  "Al Nassr": "https://media.api-sports.io/football/teams/2934.png",
  "Al Ittihad": "https://media.api-sports.io/football/teams/2933.png",
  "Al Ahli": "https://media.api-sports.io/football/teams/2938.png",
  "Inter Miami": "https://media.api-sports.io/football/teams/9568.png",
  "LA Galaxy": "https://media.api-sports.io/football/teams/1605.png",
  "Flamengo": "https://media.api-sports.io/football/teams/127.png",
  "Palmeiras": "https://media.api-sports.io/football/teams/121.png",
  "River Plate": "https://media.api-sports.io/football/teams/435.png",
  "Boca Juniors": "https://media.api-sports.io/football/teams/451.png",
};

// Thai name translation map to normalize lookup
export const THAI_TO_EN_TEAM: Record<string, string> = {
  // Premier League
  "แมนฯ ยูไนเต็ด": "Man United",
  "แมนเชสเตอร์ ยูไนเต็ด": "Man United",
  "แมนฯ ยู": "Man United",
  "แมนยู": "Man United",
  "แมนฯ ซิตี้": "Man City",
  "แมนเชสเตอร์ ซิตี้": "Man City",
  "แมนซิตี้": "Man City",
  "ลิเวอร์พูล": "Liverpool",
  "เชลซี": "Chelsea",
  "อาร์เซน่อล": "Arsenal",
  "อาร์เซนอล": "Arsenal",
  "สเปอร์ส": "Tottenham",
  "ท็อตแน่ม ฮ็อทสเปอร์": "Tottenham",
  "ท็อตแนม ฮ็อตสเปอร์": "Tottenham",
  "สเปอร์": "Tottenham",
  "นิวคาสเซิ่ล": "Newcastle United",
  "นิวคาสเซิล": "Newcastle United",
  "นิวคาสเซิ่ล ยูไนเต็ด": "Newcastle United",
  "แอสตัน วิลล่า": "Aston Villa",
  "วิลล่า": "Aston Villa",
  "ไบรท์ตัน": "Brighton",
  "ไบรท์ตัน แอนด์ โฮฟ อัลเบี้ยน": "Brighton",
  "เบรนท์ฟอร์ด": "Brentford",
  "ฟูแล่ม": "Fulham",
  "คริสตัล พาเลซ": "Crystal Palace",
  "พาเลซ": "Crystal Palace",
  "วูล์ฟแฮมป์ตัน": "Wolves",
  "วูล์ฟแฮมป์ตัน วันเดอเรอร์ส": "Wolves",
  "วูล์ฟส์": "Wolves",
  "หมาป่า": "Wolves",
  "เอฟเวอร์ตัน": "Everton",
  "เวสต์แฮม": "West Ham",
  "เวสต์แฮม ยูไนเต็ด": "West Ham",
  "ขุนค้อน": "West Ham",
  "เลสเตอร์": "Leicester",
  "เลสเตอร์ ซิตี้": "Leicester",
  "จิ้งจอกสยาม": "Leicester",
  "ลีดส์": "Leeds",
  "ลีดส์ ยูไนเต็ด": "Leeds",
  "อิปสวิช": "Ipswich",
  "อิปสวิช ทาวน์": "Ipswich",
  "เซาแธมป์ตัน": "Southampton",
  "นักบุญ": "Southampton",
  "ฟอเรสต์": "Nottingham Forest",
  "น็อตติ้งแฮม ฟอเรสต์": "Nottingham Forest",
  "เบิร์นลีย์": "Burnley",
  "เชฟฟิลด์ ยูไนเต็ด": "Sheffield United",
  "ลูตัน ทาวน์": "Luton Town",
  "ซันเดอร์แลนด์": "Sunderland",
  "มิดเดิลสโบรห์": "Middlesbrough",
  "เวสต์บรอมวิช": "West Brom",
  "วัตฟอร์ด": "Watford",
  "นอริช": "Norwich",

  // La Liga
  "เรอัล มาดริด": "Real Madrid",
  "ราชชุดขาว": "Real Madrid",
  "บาร์เซโลน่า": "Barcelona",
  "บาร์ซ่า": "Barcelona",
  "แอตฯ มาดริด": "Atletico Madrid",
  "แอตเลติโก มาดริด": "Atletico Madrid",
  "ตราหมี": "Atletico Madrid",
  "แอธเลติก บิลเบา": "Athletic Bilbao",
  "บิลเบา": "Athletic Bilbao",
  "เรอัล โซเซียดาด": "Real Sociedad",
  "โซเซียดาด": "Real Sociedad",
  "เรอัล เบติส": "Real Betis",
  "เบติส": "Real Betis",
  "เซบีย่า": "Sevilla",
  "บียาร์เรอัล": "Villarreal",
  "เรือดำน้ำสีเหลือง": "Villarreal",
  "บาเลนเซีย": "Valencia",
  "ค้างคาว": "Valencia",
  "เอสปันญ่อล": "Espanyol",
  "คิโรน่า": "Girona",
  "กิโรน่า": "Girona",
  "มาลาก้า": "Malaga",
  "โอซาซูน่า": "Osasuna",
  "เซลต้า บีโก้": "Celta Vigo",
  "เคตาเฟ่": "Getafe",
  "ราโย บาเยกาโน่": "Rayo Vallecano",
  "ลาส พัลมาส": "Las Palmas",
  "อลาเบส": "Alaves",
  "มายอร์ก้า": "Mallorca",
  "เรอัล บายาโดลิด": "Valladolid",
  "เลกาเนส": "Leganes",

  // Serie A
  "ยูเวนตุส": "Juventus",
  "ม้าลาย": "Juventus",
  "อินเตอร์ มิลาน": "Inter",
  "อินเตอร์": "Inter",
  "งูใหญ่": "Inter",
  "เอซี มิลาน": "AC Milan",
  "มิลาน": "AC Milan",
  "ปีศาจแดงดำ": "AC Milan",
  "นาโปลี": "Napoli",
  "อตาลันต้า": "Atalanta",
  "โรม่า": "Roma",
  "หมาป่ากรุงโรม": "Roma",
  "ลาซิโอ": "Lazio",
  "อินทรีฟ้าขาว": "Lazio",
  "ฟิออเรนติน่า": "Fiorentina",
  "ม่วงมหากาฬ": "Fiorentina",
  "โบโลญญ่า": "Bologna",
  "โตริโน่": "Torino",
  "ปาร์ม่า": "Parma",
  "โคโม่": "Como",
  "เจนัว": "Genoa",
  "มอนซ่า": "Monza",
  "อูดิเนเซ่": "Udinese",
  "เอ็มโปลี": "Empoli",
  "กายารี่": "Cagliari",
  "เวโรน่า": "Verona",
  "เฮลลาส เวโรน่า": "Verona",
  "เวเนเซีย": "Venezia",
  "เลชเช่": "Lecce",

  // Bundesliga
  "บาเยิร์น": "Bayern Munich",
  "บาเยิร์น มิวนิค": "Bayern Munich",
  "เสือใต้": "Bayern Munich",
  "ดอร์ทมุนด์": "Borussia Dortmund",
  "โบรุสเซีย ดอร์ทมุนด์": "Borussia Dortmund",
  "เสือเหลือง": "Borussia Dortmund",
  "เลเวอร์คูเซ่น": "Bayer Leverkusen",
  "ไบเออร์ เลเวอร์คูเซ่น": "Bayer Leverkusen",
  "ห้างขายยา": "Bayer Leverkusen",
  "ไลป์ซิก": "RB Leipzig",
  "แอร์เบ ไลป์ซิก": "RB Leipzig",
  "แฟรงค์เฟิร์ต": "Eintracht Frankfurt",
  "ไอน์ทรัค แฟรงค์เฟิร์ต": "Eintracht Frankfurt",
  "สตุ๊ตการ์ท": "VfB Stuttgart",
  "ม้าขาว": "VfB Stuttgart",
  "โวล์ฟสบวร์ก": "Wolfsburg",
  "มึนเช่นกลัดบัค": "Borussia Monchengladbach",
  "กลัดบัค": "Borussia Monchengladbach",
  "ไฟร์บวร์ก": "Freiburg",
  "อูนิโอน เบอร์ลิน": "Union Berlin",
  "แวร์เดอร์ เบรเมน": "Werder Bremen",
  "นกนางนวล": "Werder Bremen",
  "ฮอฟเฟ่นไฮม์": "Hoffenheim",
  "ไมนซ์": "Mainz",
  "เอาก์สบวร์ก": "Augsburg",
  "ฮัมบูร์ก": "Hamburg",
  "ชาลเก้": "Schalke",
  "แฮร์ธ่า เบอร์ลิน": "Hertha Berlin",

  // Ligue 1
  "เปแอสเช": "Paris Saint-Germain",
  "ปารีส แซงต์ แชร์กแมง": "Paris Saint-Germain",
  "ปารีส แซงต์-แชร์กแมง": "Paris Saint-Germain",
  "โมนาโก": "Monaco",
  "มาร์กเซย": "Marseille",
  "โอลิมปิก มาร์กเซย": "Marseille",
  "ลียง": "Lyon",
  "โอลิมปิก ลียง": "Lyon",
  "ลีลล์": "Lille",
  "นีซ": "Nice",
  "แรนส์": "Rennes",
  "ล็องส์": "Lens",
  "ตูลูส": "Toulouse",
  "สตราส์บูร์ก": "Strasbourg",
  "แบรสต์": "Brest",
  "แร็งส์": "Reims",
  "มงต์เปลลิเยร์": "Montpellier",
  "น็องต์": "Nantes",
  "โอแซร์": "Auxerre",
  "แซงต์ เอเตียน": "Saint-Etienne",

  // Others & International
  "อาแจ็กซ์": "Ajax",
  "พีเอสวี": "PSV",
  "เฟเยนูร์ด": "Feyenoord",
  "เบนฟิก้า": "Benfica",
  "ปอร์โต้": "Porto",
  "สปอร์ติ้ง ลิสบอน": "Sporting CP",
  "สปอร์ติ้ง": "Sporting CP",
  "บราก้า": "Braga",
  "กาลาตาซาราย": "Galatasaray",
  "เฟเนร์บาห์เช่": "Fenerbahce",
  "เบซิคตัส": "Besiktas",
  "เซลติก": "Celtic",
  "เรนเจอร์ส": "Rangers",
  "คลับ บรูช": "Club Brugge",
  "อันเดอร์เลชท์": "Anderlecht",
  "ซัลซ์บวร์ก": "Salzburg",
  "ชัคตาร์ โดเน็ตส์ค": "Shakhtar Donetsk",
  "ดินาโม เคียฟ": "Dynamo Kyiv",
  "อัล ฮิลาล": "Al Hilal",
  "อัล นาสเซอร์": "Al Nassr",
  "อัล อิตติฮัด": "Al Ittihad",
  "อินเตอร์ ไมอามี่": "Inter Miami",
  "ฟลาเมงโก": "Flamengo",
  "พัลไมรัส": "Palmeiras",
  "ริเวอร์เพลท": "River Plate",
  "โบคา จูเนียร์ส": "Boca Juniors",

  // Thai League 1 & Asian Clubs
  "บุรีรัมย์ ยูไนเต็ด": "Buriram United",
  "บุรีรัมย์": "Buriram United",
  "กรุงเทพ ยูไนเต็ด": "Bangkok United",
  "ทรู แบงค็อก ยูไนเต็ด": "Bangkok United",
  "แบงค็อก ยูไนเต็ด": "Bangkok United",
  "ประจวบ เอฟซี": "PT Prachuap",
  "พีที ประจวบ": "PT Prachuap",
  "ประจวบ": "PT Prachuap",
  "การท่าเรือ เอฟซี": "Port FC",
  "การท่าเรือ": "Port FC",
  "ราชบุรี เอฟซี": "Ratchaburi FC",
  "ราชบุรี": "Ratchaburi FC",
  "บีจี ปทุม ยูไนเต็ด": "BG Pathum United",
  "บีจี ปทุม": "BG Pathum United",
  "เมืองทอง ยูไนเต็ด": "Muangthong United",
  "เมืองทอง": "Muangthong United",
  "เชียงราย ยูไนเต็ด": "Chiangrai United",
  "สิงห์ เชียงราย": "Chiangrai United",
  "อยุธยา เอฟซี": "Ayutthaya FC",
  "อยุธยา": "Ayutthaya FC",
  "ลำพูน วอริเออร์": "Lamphun Warriors",
  "อุทัยธานี เอฟซี": "Uthai Thani",
  "สุโขทัย เอฟซี": "Sukhothai",
  "ชลบุรี เอฟซี": "Chonburi FC",
  "ระยอง เอฟซี": "Rayong FC",
  "นครราชสีมา มาสด้า": "Nakhon Ratchasima",
  "คาชิว่า เรย์โซล": "Kashiwa Reysol",
  "วิสเซล โกเบ": "Vissel Kobe",
  "โยโกฮาม่า เอฟ มารินอส": "Yokohama F. Marinos",
  "อุราวะ เรดส์": "Urawa Red Diamonds",
  "โพฮัง สตีลเลอร์ส": "Pohang Steelers",
  "โคเวนทรี่": "Coventry City",
};

export function matchesTeamKeyword(text: string, query: string): boolean {
  if (!query || !query.trim()) return true;
  if (!text) return false;
  const q = query.toLowerCase().trim();
  const t = text.toLowerCase();
  if (t.includes(q)) return true;

  for (const [thaiName, engName] of Object.entries(THAI_TO_EN_TEAM)) {
    const thLower = thaiName.toLowerCase();
    const enLower = engName.toLowerCase();
    if (thLower.includes(q) && (t.includes(enLower) || t.includes(thLower))) return true;
    if (enLower.includes(q) && (t.includes(thLower) || t.includes(enLower))) return true;
  }
  return false;
}

// API-Sports fallback IDs for additional coverage
const API_SPORTS_IDS: Record<string, number> = {
  "Chelsea": 49,
  "Brighton": 51,
  "Leeds": 63,
  "Brentford": 55,
  "Real Madrid": 541,
  "Malaga": 538,
  "Man United": 33,
  "Ipswich": 57,
  "Napoli": 492,
  "Como": 895,
  "Real Sociedad": 548,
  "Espanyol": 540,
  "Juventus": 496,
  "Parma": 502,
  "Lyon": 80,
  "Monaco": 91,
  "Liverpool": 40,
  "Man City": 50,
  "Arsenal": 42,
  "Tottenham": 47,
  "Barcelona": 529,
  "Atletico Madrid": 530,
  "Bayern Munich": 157,
  "Borussia Dortmund": 165,
  "Paris Saint-Germain": 85,
  "Inter": 505,
  "AC Milan": 489,
  "Aston Villa": 66,
  "Newcastle United": 34,
  "West Ham": 48,
  "Fulham": 36,
  "Everton": 45,
  "Crystal Palace": 52,
  "Wolves": 39,
  "Nottingham Forest": 65,
  "Leicester": 46,
  "Southampton": 41,
  "Bournemouth": 35,
  "Sevilla": 536,
  "Villarreal": 533,
  "Real Betis": 543,
  "Valencia": 532,
  "Athletic Bilbao": 531,
  "Girona": 547,
  "Mallorca": 798,
  "Osasuna": 727,
  "Celta Vigo": 538,
  "Getafe": 546,
  "Rayo Vallecano": 728,
  "Las Palmas": 534,
  "Alaves": 797,
  "Atalanta": 499,
  "Roma": 497,
  "Lazio": 487,
  "Fiorentina": 502,
  "Bologna": 500,
  "Torino": 503,
  "Genoa": 495,
  "Monza": 1579,
  "Udinese": 494,
  "Empoli": 511,
  "Cagliari": 490,
  "Verona": 504,
  "Bayer Leverkusen": 168,
  "RB Leipzig": 173,
  "Eintracht Frankfurt": 169,
  "VfB Stuttgart": 172,
  "Wolfsburg": 161,
  "Borussia Monchengladbach": 163,
  "Freiburg": 160,
  "Union Berlin": 182,
  "Werder Bremen": 162,
  "Hoffenheim": 167,
  "Mainz": 164,
  "Augsburg": 170,
  "Marseille": 81,
  "Lille": 79,
  "Nice": 84,
  "Lens": 116,
  "Rennes": 94,
  "Toulouse": 96,
  "Strasbourg": 95,
  "Brest": 106,
  "Reims": 93,
  "Montpellier": 82,
  "Nantes": 83,
  "Ajax": 194,
  "PSV": 197,
  "Feyenoord": 209,
  "Benfica": 211,
  "Porto": 212,
  "Sporting CP": 228,
  "Braga": 217,
  "Galatasaray": 645,
  "Fenerbahce": 611,
  "Besiktas": 558,
  "Celtic": 247,
  "Rangers": 257,
  "Al Hilal": 2939,
  "Al Nassr": 2934,
  "Al Ittihad": 2933,
  "Inter Miami": 9568,
  "LA Galaxy": 1605,
  "Flamengo": 127,
  "Palmeiras": 121,
  "River Plate": 435,
  "Boca Juniors": 451,
  // Thai League 1 (API-Sports CDN IDs)
  "Buriram United": 3695,
  "Bangkok United": 3694,
  "Port FC": 3696,
  "BG Pathum United": 3697,
  "Muangthong United": 3698,
  "Ratchaburi FC": 3699,
  "PT Prachuap": 3702,
  "Chiangrai United": 3700,
  "Chonburi FC": 3701,
  "Sukhothai": 3704,
  "Lamphun Warriors": 15993,
  "Uthai Thani": 15994,
  "Nakhon Ratchasima": 3703,
  // J-League 1
  "Vissel Kobe": 289,
  "Yokohama F. Marinos": 296,
  "Urawa Red Diamonds": 287,
  "Kashiwa Reysol": 281,
  "Kawasaki Frontale": 294,
  "Sanfrecce Hiroshima": 282,
  "FC Tokyo": 292,
  "Kashima Antlers": 290
};

/**
 * Returns a high-res logo URL from luukhopman/football-logos, Leo4815162342/football-logos, or API-Sports CDN
 */
import { levenshteinEditDistance } from 'levenshtein-edit-distance';

export const LEAGUE_LOGOS_MAP: Record<string, string> = {
  "premier league": "https://media.api-sports.io/football/leagues/39.png",
  "พรีเมียร์ลีก": "https://media.api-sports.io/football/leagues/39.png",
  "championship": "https://media.api-sports.io/football/leagues/40.png",
  "แชมเปี้ยนชิพ": "https://media.api-sports.io/football/leagues/40.png",
  "fa cup": "https://media.api-sports.io/football/leagues/45.png",
  "efl cup": "https://media.api-sports.io/football/leagues/48.png",
  "carabao": "https://media.api-sports.io/football/leagues/48.png",
  "la liga": "https://media.api-sports.io/football/leagues/140.png",
  "ลาลีกา": "https://media.api-sports.io/football/leagues/140.png",
  "serie a": "https://media.api-sports.io/football/leagues/135.png",
  "กัลโช่": "https://media.api-sports.io/football/leagues/135.png",
  "เซเรียอา": "https://media.api-sports.io/football/leagues/135.png",
  "เซเรีย อา": "https://media.api-sports.io/football/leagues/135.png",
  "bundesliga": "https://media.api-sports.io/football/leagues/78.png",
  "บุนเดสลีกา": "https://media.api-sports.io/football/leagues/78.png",
  "ligue 1": "https://media.api-sports.io/football/leagues/61.png",
  "ลีกเอิง": "https://media.api-sports.io/football/leagues/61.png",
  "champions league": "https://media.api-sports.io/football/leagues/2.png",
  "แชมเปี้ยนส์ลีก": "https://media.api-sports.io/football/leagues/2.png",
  "แชมเปียนส์ลีก": "https://media.api-sports.io/football/leagues/2.png",
  "ucl": "https://media.api-sports.io/football/leagues/2.png",
  "europa league": "https://media.api-sports.io/football/leagues/3.png",
  "ยูโรปา": "https://media.api-sports.io/football/leagues/3.png",
  "conference league": "https://media.api-sports.io/football/leagues/848.png",
  "thai league": "https://media.api-sports.io/football/leagues/296.png",
  "ไทยลีก": "https://media.api-sports.io/football/leagues/296.png",
  "j1 league": "https://media.api-sports.io/football/leagues/98.png",
  "j-league": "https://media.api-sports.io/football/leagues/98.png",
  "เจลีก": "https://media.api-sports.io/football/leagues/98.png",
  "k league": "https://media.api-sports.io/football/leagues/292.png",
  "เคลีก": "https://media.api-sports.io/football/leagues/292.png",
  "eredivisie": "https://media.api-sports.io/football/leagues/88.png",
  "พรีเมียร่า": "https://media.api-sports.io/football/leagues/94.png",
  "primeira liga": "https://media.api-sports.io/football/leagues/94.png",
  "saudi": "https://media.api-sports.io/football/leagues/307.png",
  "mls": "https://media.api-sports.io/football/leagues/253.png",
  "world cup": "https://media.api-sports.io/football/leagues/1.png",
  "บอลโลก": "https://media.api-sports.io/football/leagues/1.png",
  "nations league": "https://media.api-sports.io/football/leagues/5.png",
  "euro": "https://media.api-sports.io/football/leagues/4.png",
};

export function getLeagueLogoUrl(leagueName: string, directUrl?: string): string | null {
  if (directUrl && (directUrl.startsWith('http://') || directUrl.startsWith('https://') || directUrl.startsWith('/') || directUrl.startsWith('data:'))) {
    return directUrl;
  }
  const lower = (leagueName || '').toLowerCase();
  for (const [key, url] of Object.entries(LEAGUE_LOGOS_MAP)) {
    if (lower.includes(key)) return url;
  }
  return null;
}

export function stripClubAffixes(name: string): string {
  return name
    .replace(/\((w|women|f|res|reserves|u21|u23|u19|n)\)/gi, ' ')
    .replace(/\b(fc|cf|sc|ac|afc|fk|sk|nk|sv|vfl|vfb|tsg|rcd|ca|ud|sd|cd|rc|as|ss|ssc|acf|us|calcio|1909|1913|1907|1899|1846|u23|u21|u19|women|reserves)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function resolveNormalizedTeamName(teamName: string): string {
  const cleanName = teamName.trim();
  if (THAI_TO_EN_TEAM[cleanName]) return THAI_TO_EN_TEAM[cleanName];

  const stripped = stripClubAffixes(cleanName);
  if (stripped && THAI_TO_EN_TEAM[stripped]) return THAI_TO_EN_TEAM[stripped];

  let bestMatch = cleanName;
  let bestDistance = Infinity;
  for (const [thaiName, engName] of Object.entries(THAI_TO_EN_TEAM)) {
    const distance = levenshteinEditDistance(cleanName, thaiName);
    const threshold = Math.max(1, Math.floor(thaiName.length * 0.3));
    if (distance <= threshold && distance < bestDistance) {
      bestDistance = distance;
      bestMatch = engName;
    }
  }
  return bestMatch;
}

export function getLogoCandidateUrls(teamName: string, directLogoUrl?: string): string[] {
  if (!teamName) return directLogoUrl ? [directLogoUrl] : [];

  const urls: string[] = [];
  const push = (u?: string | null) => {
    if (u && typeof u === 'string' && !u.includes('undefined') && !u.includes('placeholder') && !urls.includes(u)) {
      urls.push(u);
    }
  };

  if (directLogoUrl && (directLogoUrl.startsWith('http') || directLogoUrl.startsWith('/') || directLogoUrl.startsWith('data:'))) {
    push(directLogoUrl);
  }

  const cleanName = teamName.trim();
  const normalizedEn = resolveNormalizedTeamName(cleanName);
  const strippedEn = stripClubAffixes(normalizedEn);
  const strippedClean = stripClubAffixes(cleanName);

  const candidatesToCheck = Array.from(new Set([
    normalizedEn.toLowerCase(),
    cleanName.toLowerCase(),
    strippedEn.toLowerCase(),
    strippedClean.toLowerCase(),
  ].filter(Boolean)));

  // 1. API-Sports CDN lookup
  for (const [key, id] of Object.entries(API_SPORTS_IDS)) {
    const kl = key.toLowerCase();
    if (candidatesToCheck.includes(kl)) {
      push(`https://media.api-sports.io/football/teams/${id}.png`);
    }
  }

  // 2. luukhopman/football-logos GitHub repository map
  for (const [key, url] of Object.entries(FOOTBALL_LOGOS_MAP)) {
    const kl = key.toLowerCase();
    if (candidatesToCheck.includes(kl)) {
      push(url);
    }
  }

  // 3. National teams (Leo4815162342/football-logos local + GitHub raw fallback)
  const nationalSlug = normalizedEn.toLowerCase().replace(/\s+/g, '-').replace('team', '').replace('national', '').trim();
  if (nationalSlug) {
    const knownNationals = ['thailand', 'england', 'argentina', 'brazil', 'france', 'germany', 'spain', 'italy', 'portugal', 'netherlands', 'japan', 'south-korea', 'usa'];
    for (const nation of knownNationals) {
      if (nationalSlug.includes(nation) || cleanName.toLowerCase().includes(nation)) {
        push(`/logos/national/${nation}-1200x630.png`);
        push(`https://raw.githubusercontent.com/Leo4815162342/football-logos/master/logos/${nation}/${nation}-1200x630.png`);
      }
    }
  }

  // 4. Fuzzy Match against API_SPORTS_IDS & FOOTBALL_LOGOS_MAP
  let bestApiMatchId: number | null = null;
  let bestApiDistance = Infinity;
  const matchTarget = strippedEn.toLowerCase() || normalizedEn.toLowerCase();
  for (const [key, id] of Object.entries(API_SPORTS_IDS)) {
    const keyLower = key.toLowerCase();
    const distance1 = levenshteinEditDistance(keyLower, matchTarget);
    const distance2 = levenshteinEditDistance(keyLower, cleanName.toLowerCase());
    const minDistance = Math.min(distance1, distance2);

    const threshold = Math.max(2, Math.floor(Math.min(keyLower.length, matchTarget.length || cleanName.length) * 0.3));
    if (minDistance <= threshold && minDistance < bestApiDistance) {
      bestApiDistance = minDistance;
      bestApiMatchId = id;
    }
  }

  if (bestApiMatchId) {
    push(`https://media.api-sports.io/football/teams/${bestApiMatchId}.png`);
  }

  return urls;
}

export function getFootballLogoUrl(teamName: string, directLogoUrl?: string): string | null {
  const candidates = getLogoCandidateUrls(teamName, directLogoUrl);
  return candidates[0] || null;
}
