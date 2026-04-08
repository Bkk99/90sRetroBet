const fs = require('fs');
console.log(fs.existsSync('/app/applet/server.ts'));
console.log(fs.realpathSync('/app/applet/server.ts'));
