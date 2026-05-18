const fs = require('fs');
const path = require('path');

/**
 * Extract INSERT rows from data/wilayah.postgres.sql into data/wilayah.csv
 * CSV columns: kode,nama
 *
 * Usage:
 *   node scripts/extract-wilayah-inserts-to-csv.js
 */

const inputPath = path.join(process.cwd(), 'data', 'wilayah.postgres.sql');
const outputPath = path.join(process.cwd(), 'data', 'wilayah.csv');

const sql = fs.readFileSync(inputPath, 'utf8');

// Find the first INSERT and parse only the tuple values we need.
// Matches: ('11.01.01.2001','Keude Bakongan')
const tupleRegex = /\('\s*([^']*?)\s*'\s*,\s*'((?:[^']|''|\\')*)'\s*\)/g;

let matches;
let out = ['kode,nama'];
let count = 0;

while ((matches = tupleRegex.exec(sql)) !== null) {
  const kode = matches[1];
  const namaRaw = matches[2];
  // Convert MySQL escaped quotes '' -> '
  const nama = namaRaw.replace(/''/g, "'");

  // Escape for CSV
  // Wrap in quotes; escape existing quotes by doubling them
  const kodeCsv = kode.replace(/"/g, '""');
  const namaCsv = nama.replace(/"/g, '""');
  out.push(`"${kodeCsv}","${namaCsv}"`);

  count++;
  if (count % 50000 === 0) console.log(`Parsed ${count} rows...`);
}

fs.writeFileSync(outputPath, out.join('\n'), 'utf8');
console.log(`Wrote ${count} rows to ${outputPath}`);

