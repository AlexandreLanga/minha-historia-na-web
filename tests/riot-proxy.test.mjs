import { afterEach, beforeEach, mock, test } from 'node:test';
import assert from 'node:assert/strict';
import { GET } from '../api/riot/[endpoint].ts';

const originalJwt = process.env.API_UTILIDADES_JWT;
const originalUrl = process.env.API_UTILIDADES_URL;

beforeEach(() => {
  process.env.API_UTILIDADES_JWT = 'test-secret';
  process.env.API_UTILIDADES_URL = 'https://api.example.test';
});

afterEach(() => {
  mock.restoreAll();
  if (originalJwt === undefined) delete process.env.API_UTILIDADES_JWT;
  else process.env.API_UTILIDADES_JWT = originalJwt;
  if (originalUrl === undefined) delete process.env.API_UTILIDADES_URL;
  else process.env.API_UTILIDADES_URL = originalUrl;
});

function request(query = 'gameName=Jogador&tagLine=TAG&servidor=BR1', endpoint = 'conta') {
  return new Request(`https://site.example.test/api/riot/${endpoint}?${query}`);
}

test('encaminha apenas parâmetros válidos e impede redirecionamentos', async () => {
  const timeout = AbortSignal.timeout.bind(AbortSignal);
  const timeoutMock = mock.method(AbortSignal, 'timeout', (milliseconds) => timeout(milliseconds));
  const fetchMock = mock.method(globalThis, 'fetch', async () =>
    Response.json({ gameName: 'Jogador Á' }, { headers: { 'Cache-Control': 'public' } })
  );
  const query = new URLSearchParams({ gameName: ' Jogador Á ', tagLine: 'TAG', servidor: 'BR1' });
  const response = await GET(request(query.toString()));

  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  const [url, options] = fetchMock.mock.calls[0].arguments;
  assert.equal(url.origin, 'https://api.example.test');
  assert.equal(url.pathname, '/api/v1/riot/conta');
  assert.equal(url.searchParams.get('gameName'), 'Jogador Á');
  assert.equal(url.searchParams.get('tagLine'), 'TAG');
  assert.equal(options.headers['X-API-KEY'], 'test-secret');
  assert.equal(options.redirect, 'error');
  assert.ok(options.signal instanceof AbortSignal);
  assert.equal(timeoutMock.mock.calls[0].arguments[0], 60_000);
});

test('aceita o parâmetro de rota da Vercel sem encaminhá-lo à API', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async () => Response.json({}));
  for (const endpoint of ['conta', 'partidas', 'desafios', 'partida-atual']) {
    const response = await GET(request(`gameName=Jogador&tagLine=TAG&servidor=BR1&endpoint=${endpoint}`, endpoint));
    assert.equal(response.status, 200);
    const [url] = fetchMock.mock.calls.at(-1).arguments;
    assert.equal(url.pathname, `/api/v1/riot/${endpoint}`);
    assert.equal(url.searchParams.has('endpoint'), false);
  }
});

test('rejeita parâmetros inválidos antes de chamar a API', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async () => Response.json({}));
  const invalid = [
    'gameName=&tagLine=TAG',
    `gameName=${'x'.repeat(101)}&tagLine=TAG`,
    'gameName=Jogador&tagLine=%23TAG',
    'gameName=Jogador&tagLine=TAG&servidor=br1',
    'gameName=Jogador&tagLine=TAG&extra=1',
    'gameName=Jogador&gameName=Outro&tagLine=TAG',
    'gameName=Jogador&tagLine=TAG&endpoint=partidas',
    'gameName=Jogador&tagLine=TAG&endpoint=conta&endpoint=conta',
  ];
  for (const query of invalid) {
    assert.equal((await GET(request(query))).status, 400, query);
  }
  assert.equal(fetchMock.mock.callCount(), 0);
});

test('rejeita URLs inseguras ou inválidas sem encaminhar a chave', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async () => Response.json({}));
  mock.method(console, 'error', () => {});
  for (const url of [
    'http://api.example.test',
    'https://user:password@api.example.test',
    'https://api.example.test?query=1',
    'https://api.example.test#fragment',
    'invalid',
  ]) {
    process.env.API_UTILIDADES_URL = url;
    assert.equal((await GET(request())).status, 503);
  }
  assert.equal(fetchMock.mock.callCount(), 0);
});

test('retorna erro seguro quando o backend falha ou redireciona', async () => {
  mock.method(globalThis, 'fetch', async () => {
    throw new Error('test-secret');
  });
  mock.method(console, 'error', () => {});
  const response = await GET(request());
  assert.equal(response.status, 503);
  assert.doesNotMatch(await response.text(), /test-secret/);
});

test('retorna erro seguro quando o tempo limite é atingido', async () => {
  mock.method(AbortSignal, 'timeout', () => AbortSignal.abort(new DOMException('Timeout', 'TimeoutError')));
  mock.method(globalThis, 'fetch', async (_url, options) => {
    options.signal.throwIfAborted();
    return Response.json({});
  });
  mock.method(console, 'error', () => {});
  const response = await GET(request());
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: 'Unable to reach API Utilidades' });
});

test('rejeita endpoints desconhecidos e configuração sem chave', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async () => Response.json({}));
  assert.equal((await GET(request(undefined, 'outro'))).status, 404);
  delete process.env.API_UTILIDADES_JWT;
  assert.equal((await GET(request())).status, 503);
  assert.equal(fetchMock.mock.callCount(), 0);
});
