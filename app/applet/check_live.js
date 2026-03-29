import fetch from 'node-fetch';

async function check() {
  try {
    const res = await fetch('https://goal7.co/data/update2_backup_json.php', {
      headers: {
        'User-Agent': 'Mozilla/5.0'
      }
    });
    const data = await res.json();
    console.log("Sample live data:");
    for (let i = 0; i < Math.min(10, data.length); i++) {
      console.log(data[i]);
    }
  } catch (e) {
    console.error(e);
  }
}
check();
