export default function fromAnotherSite(req) {
  const { origin, host } = req.headers;
  if (!origin) return false;
  try {
    return new URL(origin).host !== host;
  } catch {
    return true;
  }
}
