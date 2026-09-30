import fs from 'fs';
import path from 'path';

export interface LogoEntry {
  slug: string;
  nameEn: string;
  nameTh?: string;
  aliases?: string[];
  file: string;
  url: string;
  source: string;
}

const GITHUB_RAW_BASE = 'https://raw.githubusercontent.com/Leo4815162342/football-logos/master/logos';

export const THAI_COUNTRY_NAMES: Record<string, string> = {
  "thailand": "ไทย",
  "argentina": "อาร์เจนตินา",
  "brazil": "บราซิล",
  "england": "อังกฤษ",
  "france": "ฝรั่งเศส",
  "germany": "เยอรมนี",
  "spain": "สเปน",
  "italy": "อิตาลี",
  "portugal": "โปรตุเกส",
  "netherlands": "เนเธอร์แลนด์",
  "belgium": "เบลเยียม",
  "croatia": "โครเอเชีย",
  "japan": "ญี่ปุ่น",
  "south-korea": "เกาหลีใต้",
  "saudi-arabia": "ซาอุดีอาระเบีย",
  "australia": "ออสเตรเลีย",
  "usa": "สหรัฐอเมริกา",
  "mexico": "เม็กซิโก",
  "uruguay": "อุรุกวัย",
  "colombia": "โคลอมเบีย",
  "chile": "ชิลี",
  "denmark": "เดนมาร์ก",
  "sweden": "สวีเดน",
  "norway": "นอร์เวย์",
  "switzerland": "สวิตเซอร์แลนด์",
  "austria": "ออสเตรีย",
  "poland": "โปแลนด์",
  "turkey": "ตุรกี",
  "scotland": "สกอตแลนด์",
  "wales": "เวลส์",
  "morocco": "โมร็อกโก",
  "senegal": "เซเนกัล",
  "nigeria": "ไนจีเรีย",
  "egypt": "อียิปต์",
  "ghana": "กานา",
  "cameroon": "แคเมอรูน",
  "algeria": "แอลจีเรีย",
  "tunisia": "ตูนิเซีย",
  "south-africa": "แอฟริกาใต้",
  "canada": "แคนาดา",
  "costa-rica": "คอสตาริกา",
  "ecuador": "เอกวาดอร์",
  "peru": "เปรู",
  "paraguay": "ปารากวัย",
  "venezuela": "เวเนซุเอลา",
  "serbia": "เซอร์เบีย",
  "ukraine": "ยูเครน",
  "czech-republic": "เช็ก",
  "slovakia": "สโลวาเกีย",
  "hungary": "ฮังการี",
  "romania": "โรมาเนีย",
  "greece": "กรีซ",
  "republic-of-ireland": "ไอร์แลนด์",
  "northern-ireland": "ไอร์แลนด์เหนือ",
  "finland": "ฟินแลนด์",
  "iceland": "ไอซ์แลนด์",
  "georgia": "จอร์เจีย",
  "albania": "แอลเบเนีย",
  "slovenia": "สโลวีเนีย",
  "bosnia-and-herzegovina": "บอสเนีย",
  "montenegro": "มอนเตเนโกร",
  "north-macedonia": "มาซิโดเนียเหนือ",
  "bulgaria": "บัลแกเรีย",
  "israel": "อิสราเอล",
  "china": "จีน",
  "vietnam": "เวียดนาม",
  "indonesia": "อินโดนีเซีย",
  "malaysia": "มาเลเซีย",
  "singapore": "สิงคโปร์",
  "myanmar": "พม่า",
  "cambodia": "กัมพูชา",
  "laos": "ลาว",
  "philippines": "ฟิลิปปินส์",
  "india": "อินเดีย",
  "iran": "อิหร่าน",
  "iraq": "อิรัก",
  "qatar": "กาตาร์",
  "uae": "สหรัฐอาหรับเอมิเรตส์",
  "uzbekistan": "อุซเบกิสถาน",
  "new-zealand": "นิวซีแลนด์",
  "tournaments": "ฟุตบอลโลก"
};

/**
 * Seeds all logos from Leo4815162342/football-logos into the SQLite database.
 */
export function seedLeoLogosToDatabase(db: any): { seededCount: number; totalCount: number } {
  try {
    // 1. Ensure table exists
    db.exec(`
      CREATE TABLE IF NOT EXISTS team_logos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        team_name TEXT UNIQUE NOT NULL,
        logo_url TEXT NOT NULL,
        source TEXT DEFAULT 'Leo4815162342/football-logos',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_team_logos_name ON team_logos(team_name);
    `);

    const localLogosDir = path.join(process.cwd(), 'public', 'logos', 'national');
    let files: string[] = [];

    if (fs.existsSync(localLogosDir)) {
      files = fs.readdirSync(localLogosDir).filter(f => f.endsWith('.png'));
    } else {
      // Fallback list of common files from repository
      files = [
        'argentina-1200x630.png', 'brazil-1200x630.png', 'england-1200x630.png',
        'france-1200x630.png', 'germany-1200x630.png', 'spain-1200x630.png',
        'italy-1200x630.png', 'portugal-1200x630.png', 'netherlands-1200x630.png',
        'thailand-1200x630.png', 'japan-1200x630.png', 'south-korea-1200x630.png',
        'tournaments-1200x630.png'
      ];
    }

    const insertStmt = db.prepare(`
      INSERT OR REPLACE INTO team_logos (team_name, logo_url, source)
      VALUES (?, ?, 'Leo4815162342/football-logos')
    `);

    let seededCount = 0;
    const insertTransaction = db.transaction(() => {
      for (const file of files) {
        const slug = file.replace('-1200x630.png', '').replace('.png', '');
        const enName = slug
          .split('-')
          .map(w => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
        
        // Serve locally via Vite/Express public asset, with fallback to Leo repository
        const logoUrl = `/logos/national/${file}`;

        // Insert English name
        insertStmt.run(enName, logoUrl);
        insertStmt.run(enName.toLowerCase(), logoUrl);
        seededCount += 2;

        // Insert slug
        insertStmt.run(slug, logoUrl);
        seededCount++;

        // Insert Thai names and aliases
        const thai = THAI_COUNTRY_NAMES[slug];
        if (thai) {
          insertStmt.run(thai, logoUrl);
          insertStmt.run(`ทีมชาติ${thai}`, logoUrl);
          seededCount += 2;
        }

        // Special aliases for common nations
        if (slug === 'england') {
          insertStmt.run('สิงโตคำราม', logoUrl);
          insertStmt.run('Three Lions', logoUrl);
        } else if (slug === 'brazil') {
          insertStmt.run('แซมบ้า', logoUrl);
          insertStmt.run('Selecao', logoUrl);
        } else if (slug === 'germany') {
          insertStmt.run('เยอรมัน', logoUrl);
          insertStmt.run('อินทรีเหล็ก', logoUrl);
          insertStmt.run('Die Mannschaft', logoUrl);
        } else if (slug === 'france') {
          insertStmt.run('ตราไก่', logoUrl);
          insertStmt.run('Les Bleus', logoUrl);
        } else if (slug === 'spain') {
          insertStmt.run('กระทิงดุ', logoUrl);
          insertStmt.run('La Roja', logoUrl);
        } else if (slug === 'italy') {
          insertStmt.run('อัซซูรี่', logoUrl);
          insertStmt.run('Azzurri', logoUrl);
        } else if (slug === 'netherlands') {
          insertStmt.run('Holland', logoUrl);
          insertStmt.run('ฮอลแลนด์', logoUrl);
          insertStmt.run('อัศวินสีส้ม', logoUrl);
        } else if (slug === 'argentina') {
          insertStmt.run('ฟ้าขาว', logoUrl);
          insertStmt.run('La Albiceleste', logoUrl);
        } else if (slug === 'japan') {
          insertStmt.run('ซามูไรบลู', logoUrl);
        } else if (slug === 'south-korea') {
          insertStmt.run('โสมขาว', logoUrl);
          insertStmt.run('เกาหลี', logoUrl);
        } else if (slug === 'tournaments') {
          insertStmt.run('World Cup', logoUrl);
          insertStmt.run('FIFA World Cup', logoUrl);
          insertStmt.run('บอลโลก', logoUrl);
          insertStmt.run('บอลโลก 2026', logoUrl);
          insertStmt.run('World Cup 2026', logoUrl);
        }
      }
    });

    insertTransaction();

    const totalCount = db.prepare('SELECT COUNT(*) as count FROM team_logos').get().count;
    console.log(`[LeoLogos] Successfully seeded ${files.length} logo files (${seededCount} name variations) into team_logos table. Total in DB: ${totalCount}`);
    return { seededCount, totalCount };
  } catch (error) {
    console.error('[LeoLogos] Error seeding logos into database:', error);
    return { seededCount: 0, totalCount: 0 };
  }
}
