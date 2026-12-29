import { afterEach, beforeEach, mock, test } from 'node:test';
import assert from 'node:assert/strict';
import { GET } from '../api/weather.ts';

const originalJwt = process.env.API_UTILIDADES_JWT;

beforeEach(() => {
  process.env.API_UTILIDADES_JWT = 'test-secret';
});

afterEach(() => {
  mock.restoreAll();
  if (originalJwt === undefined) delete process.env.API_UTILIDADES_JWT;
  else process.env.API_UTILIDADES_JWT = originalJwt;
});

test('encaminha a consulta de clima com timeout de 60 segundos', async () => {
  const timeout = AbortSignal.timeout.bind(AbortSignal);
  const timeoutMock = mock.method(AbortSignal, 'timeout', (milliseconds) => timeout(milliseconds));
  const fetchMock = mock.method(globalThis, 'fetch', async () =>
    Response.json({ temperatura: 25 }, { status: 200 })
  );
  const response = await GET();

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { temperatura: 25 });
  const [url, options] = fetchMock.mock.calls[0].arguments;
  assert.equal(new URL(url).pathname, '/api/v1/clima/cidade');
  assert.equal(options.headers['X-API-KEY'], 'test-secret');
  assert.ok(options.signal instanceof AbortSignal);
  assert.equal(timeoutMock.mock.calls[0].arguments[0], 60_000);
});

test('retorna erro seguro quando a consulta de clima expira', async () => {
  mock.method(AbortSignal, 'timeout', () => AbortSignal.abort(new DOMException('Timeout', 'TimeoutError')));
  mock.method(globalThis, 'fetch', async (_url, options) => {
    options.signal.throwIfAborted();
  });
  mock.method(console, 'error', () => {});

  const response = await GET();
  assert.equal(response.status, 503);
  assert.doesNotMatch(await response.text(), /test-secret/);
});
