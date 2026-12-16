export default function handler(req, res) {
  const country = req.headers['x-vercel-ip-country'] || '';
  const region = country === 'US' ? req.headers['x-vercel-ip-country-region'] || '' : '';
  res.setHeader('Cache-Control', 'private, no-store');
  res.status(200).json({ region });
}
