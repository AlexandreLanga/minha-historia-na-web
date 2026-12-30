const ALLOWED_ENDPOINTS = new Set(['conta', 'partidas', 'desafios', 'partida-atual']);
const ALLOWED_PLATFORMS = new Set([
  'BR1', 'LA1', 'LA2', 'NA1', 'EUN1', 'EUW1', 'TR1', 'RU',
  'JP1', 'KR', 'OC1', 'PH2', 'SG2', 'TH2', 'TW2', 'VN2',
]);
const ALLOWED_PARAMETERS = new Set(['gameName', 'tagLine', 'servidor', 'endpoint']);
const UPSTREAM_TIMEOUT_MS = 60_000;

export async function GET(request: Request): Promise<Response> {
  const jwt = process.env['API_UTILIDADES_JWT'];
  if (!jwt) {
    return Response.json(
      { error: 'API Utilidades secret is not configured' },
      { status: 503 },
    );
  }

  const url = new URL(request.url);
  const endpoint = url.pathname.split('/').filter(Boolean).at(-1);
  if (!endpoint || !ALLOWED_ENDPOINTS.has(endpoint)) {
    return Response.json({ error: 'Invalid Riot endpoint' }, { status: 404 });
  }

  const params = url.searchParams;
  const gameName = params.get('gameName')?.trim();
  const tagLine = params.get('tagLine')?.trim();
  const servidor = params.get('servidor');
  if (
    Array.from(params.keys()).some((key) => !ALLOWED_PARAMETERS.has(key) || params.getAll(key).length !== 1) ||
    (params.has('endpoint') && params.get('endpoint') !== endpoint) ||
    !gameName || gameName.length > 100 ||
    !tagLine || tagLine.length > 100 || tagLine.includes('#') ||
    (servidor !== null && !ALLOWED_PLATFORMS.has(servidor))
  ) {
    return Response.json({ error: 'Invalid Riot query parameters' }, { status: 400 });
  }

  let upstreamUrl: URL;
  try {
    const base = new URL(process.env['API_UTILIDADES_URL'] || 'https://api-utilidades.onrender.com');
    if (base.protocol !== 'https:' || base.username || base.password || base.search || base.hash) {
      throw new Error('Invalid API Utilidades URL');
    }
    base.pathname = `${base.pathname.replace(/\/+$/, '')}/api/v1/riot/${endpoint}`;
    upstreamUrl = base;
  } catch {
    console.error('[riot-proxy] Invalid API Utilidades URL configuration');
    return Response.json({ error: 'API Utilidades URL is not configured correctly' }, { status: 503 });
  }
  upstreamUrl.searchParams.set('gameName', gameName);
  upstreamUrl.searchParams.set('tagLine', tagLine);
  if (servidor !== null) upstreamUrl.searchParams.set('servidor', servidor);

  try {
    const upstream = await fetch(upstreamUrl, {
      redirect: 'error',
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      headers: {
        Accept: 'application/json',
        'X-API-KEY': jwt,
      },
    });

    return new Response(await upstream.text(), {
      status: upstream.status,
      headers: {
        'Content-Type': upstream.headers.get('Content-Type') ?? 'application/json',
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    console.error('[riot-proxy] API Utilidades request failed');
    return Response.json(
      { error: 'Unable to reach API Utilidades' },
      { status: 503 },
    );
  }
}
