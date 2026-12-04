export default function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=3600');
  res.status(200).json({
    mapKey: process.env.KAKAO_JS_KEY || '',
    search: Boolean(process.env.KAKAO_REST_KEY),
  });
}
