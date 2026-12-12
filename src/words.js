const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const scales = ['', 'Thousand', 'Million', 'Billion', 'Trillion'];

function below1000(n) {
  let s = '';
  if (n >= 100) {
    s += ones[Math.floor(n / 100)] + ' Hundred';
    n %= 100;
    if (n) s += ' and ';
  }
  if (n >= 20) s += tens[Math.floor(n / 10)] + (n % 10 ? '-' + ones[n % 10] : '');
  else if (n > 0) s += ones[n];
  return s;
}

function intToWords(n) {
  if (n === 0) return 'Zero';
  const groups = [];
  let i = 0;
  while (n > 0) { groups.push(n % 1000); n = Math.floor(n / 1000); i++; }
  const parts = [];
  for (let g = groups.length - 1; g >= 0; g--) {
    if (!groups[g]) continue;
    parts.push({ text: below1000(groups[g]) + (scales[g] ? ' ' + scales[g] : ''), small: g === 0 && groups[g] < 100 });
  }
  let out = '';
  parts.forEach((p, idx) => {
    if (idx === 0) out = p.text;
    else out += (p.small ? ' and ' : ', ') + p.text;
  });
  return out;
}

export function toWords(amount, major = 'Naira', minor = 'Kobo') {
  const total = Math.round(Math.abs(Number(amount) || 0) * 100);
  const whole = Math.floor(total / 100);
  const frac = total % 100;
  let s = intToWords(whole) + ' ' + major;
  if (frac) s += ' and ' + intToWords(frac) + ' ' + minor;
  return s + ' Only.';
}
