/**
 * Format a date to YYYY-MM-DD
 */
exports.toDateString = (date) =>
  new Date(date).toISOString().split('T')[0];

/**
 * Calculate days remaining between now and a future date
 */
exports.daysRemaining = (endDate) => {
  const diff = new Date(endDate) - new Date();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
};

/**
 * Paginate a query result
 */
exports.paginate = (page = 1, limit = 20) => ({
  limit,
  offset: (page - 1) * limit,
});

/**
 * Build a safe SET clause for UPDATE queries
 * e.g. buildSetClause({firstName:'Sam', age:30}) => "first_name=$1, age=$2", ['Sam',30]
 */
exports.buildSetClause = (fields) => {
  const keys   = Object.keys(fields);
  const values = Object.values(fields);
  const clause = keys
    .map((k, i) => `${k.replace(/([A-Z])/g, '_$1').toLowerCase()}=$${i + 1}`)
    .join(', ');
  return { clause, values };
};
