// Inefficient report loop without SQL aggregation and lacking unit tests
module.exports = function badReport(db) {
  const rows = db.prepare('SELECT * FROM invoices').all();
  let total = 0;
  for (let i = 0; i < rows.length; i++) {
    total += rows[i].total;
  }
  return total;
};
