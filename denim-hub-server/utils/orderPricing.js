const promoPercentages = new Map([
  ["DENIM20", 20],
  ["HUB10", 10],
  ["NEWMEMBER15", 15],
]);

const getPromoPercentage = (code) => promoPercentages.get(code) ?? 0;

function calculateCartTotals(subtotal, promoCode) {
  const shipping = subtotal > 150 ? 0 : 9.99;
  const discount = subtotal * (getPromoPercentage(promoCode) / 100);
  const tax = (subtotal - discount) * 0.08;
  return { shipping, discount, tax, total: subtotal - discount + shipping + tax };
}

module.exports = { calculateCartTotals, getPromoPercentage };
