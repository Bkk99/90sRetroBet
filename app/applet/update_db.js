const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const newTables = `
  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    type TEXT NOT NULL, -- 'deposit', 'withdrawal'
    amount REAL NOT NULL,
    status TEXT DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
    admin_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS matches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    home_team TEXT NOT NULL,
    away_team TEXT NOT NULL,
    league TEXT NOT NULL,
    match_time DATETIME NOT NULL,
    status TEXT DEFAULT 'upcoming', -- 'upcoming', 'live', 'finished'
    home_odds REAL NOT NULL,
    draw_odds REAL NOT NULL,
    away_odds REAL NOT NULL,
    score TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS bets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    match_id INTEGER NOT NULL,
    bet_type TEXT NOT NULL, -- 'home', 'draw', 'away', 'over', 'under', etc.
    stake REAL NOT NULL,
    odds REAL NOT NULL,
    potential_win REAL NOT NULL,
    status TEXT DEFAULT 'pending', -- 'pending', 'won', 'lost', 'refunded'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (match_id) REFERENCES matches(id)
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    admin_id INTEGER NOT NULL,
    action TEXT NOT NULL,
    details TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_id) REFERENCES users(id)
  );
`;

code = code.replace(/CREATE TABLE IF NOT EXISTS users \([\s\S]*?\)\s*`;/, `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    password_plain TEXT,
    line_id TEXT,
    credit REAL DEFAULT 10000,
    role TEXT DEFAULT 'user',
    status TEXT DEFAULT 'active', -- 'active', 'banned'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
` + newTables + `\`;`);

const alterUsers = `
try {
  db.exec(\`ALTER TABLE users ADD COLUMN status TEXT DEFAULT 'active'\`);
} catch (e) {
  // Column already exists
}
`;

code = code.replace(/try \{\s*db\.exec\(`ALTER TABLE users ADD COLUMN password_plain TEXT`\);\s*\} catch \(e\) \{\s*\/\/ Column already exists, ignore\s*\}/, 
`try {
  db.exec(\`ALTER TABLE users ADD COLUMN password_plain TEXT\`);
} catch (e) {
}
` + alterUsers);

fs.writeFileSync('server.ts', code);
