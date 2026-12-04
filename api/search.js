const BASE = 'https://dapi.kakao.com/v2/local/search/keyword.json';

export default async function handler(req, res) {
  const key = process.env.KAKAO_REST_KEY;
  if (!key) return res.status(500).json({ error: 'KAKAO_REST_KEY 환경변수가 없습니다' });

  const q = (req.query.q || '').trim();
  if (!q) return res.status(400).json({ error: '검색어가 없습니다' });
  const cat = req.query.cat || 'ALL';
  const lat = req.query.lat, lng = req.query.lng;

  const page = async (n) => {
    const u = new URL(BASE);
    u.searchParams.set('query', q);
    u.searchParams.set('size', '15');
    u.searchParams.set('page', String(n));
    if (cat !== 'ALL') u.searchParams.set('category_group_code', cat);
    if (lat && lng) {
      u.searchParams.set('y', lat);
      u.searchParams.set('x', lng);
      u.searchParams.set('radius', '1500');
      u.searchParams.set('sort', 'accuracy');
    }
    const r = await fetch(u, { headers: { Authorization: 'KakaoAK ' + key } });
    if (!r.ok) return [];
    const j = await r.json();
    return j.documents || [];
  };

  try {
    const [a, b] = await Promise.all([page(1), page(2)]);
    const places = [...a, ...b].map((d) => ({
      id: 'k' + d.id,
      name: d.place_name,
      cat: (d.category_name || '').split(' > ').slice(-1)[0],
      addr: d.road_address_name || d.address_name,
      phone: d.phone,
      lat: +d.y,
      lng: +d.x,
      dist: d.distance ? +d.distance : null,
      kakaoUrl: d.place_url,
    }));
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    res.status(200).json({ places });
  } catch (e) {
    res.status(502).json({ error: '카카오 검색에 실패했습니다' });
  }
}
