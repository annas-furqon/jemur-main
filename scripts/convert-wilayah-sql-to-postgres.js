const fs = require('fs');
const path = require('path');

const inputPath = path.join(process.cwd(), 'data', 'wilayah.sql');
const outputPath = path.join(process.cwd(), 'data', 'wilayah.postgres.sql');

let sql = fs.readFileSync(inputPath, 'utf8');

// Remove ENGINE=MyISAM (MySQL-only)
sql = sql.replace(/\s*ENGINE=MyISAM\s*;?/gi, ';');

// Remove MySQL versioned comments like: /*!40101 ... */

sql = sql.replace(/\/\*![\s\S]*?\*\//g, '');

fs.writeFileSync(outputPath, sql, 'utf8');
console.log(`Converted: ${inputPath} -> ${outputPath}`);

