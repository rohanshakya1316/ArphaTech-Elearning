const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const axios = require('axios');

function setup(refresh) {
  let state = { sessionId: 'session-a', accessToken: 'old', refreshToken: 'refresh', isLoggingOut: false };
  let refreshCalls = 0;
  let logoutEvents = 0;
  const store = {
    getState: () => ({ ...state, clearAuth: () => { state = { sessionId: null, accessToken: null, refreshToken: null }; } }),
    setState: (values) => { state = { ...state, ...values }; },
  };
  const client = {
    CanceledError: axios.CanceledError,
    create: () => axios.create({ adapter: async (config) => {
      if (config.url.includes('token/refresh')) {
        refreshCalls++;
        return { data: await refresh(), status: 200, headers: {}, config };
      }
      if (config.headers.Authorization !== 'Bearer new' || config.url === '/always-401') {
        throw Object.assign(new Error('Unauthorized'), { config, response: { status: 401 } });
      }
      return { data: 'ok', status: 200, headers: {}, config };
    } }),
  };
  const source = fs.readFileSync(require.resolve('../src/api/api.js'), 'utf8')
    .replace(/^import .*;\n/gm, '').replace('export default api;', 'return api;');
  const api = new Function('config', 'AUTH_EVENTS', 'broadcastAuthEvent', 'useAuthStore', 'axios', source)(
    { apiUrl: 'https://example.test' }, { LOGOUT: 'logout' }, () => { logoutEvents++; }, store, client,
  );
  return { api, store, state: () => state, calls: () => refreshCalls, events: () => logoutEvents };
}
const failure = (status) => Object.assign(new Error('Refresh failed'), status ? { response: { status } } : {});

test('concurrent expired requests share one refresh and retry', async () => {
  const app = setup(async () => ({ access: 'new', refresh: 'rotated' }));
  const responses = await Promise.all([app.api.get('/one'), app.api.get('/two'), app.api.get('/three')]);
  assert.equal(app.calls(), 1);
  assert.ok(responses.every(r => r.data === 'ok'));
  assert.equal(app.state().refreshToken, 'rotated');
});
for (const status of [undefined, 500, 429]) {
  test(`temporary refresh failure (${status}) preserves authentication`, async () => {
    const app = setup(async () => { throw failure(status); });
    await assert.rejects(app.api.get('/one'));
    assert.equal(app.state().accessToken, 'old');
    assert.equal(app.events(), 0);
  });
}
for (const status of [400, 401, 403]) {
  test(`rejected refresh (${status}) clears authentication`, async () => {
    const app = setup(async () => { throw failure(status); });
    await assert.rejects(app.api.get('/one'));
    assert.equal(app.state().accessToken, null);
    assert.equal(app.events(), 1);
  });
}
test('missing refresh token clears stale session', async () => {
  const app = setup(async () => ({}));
  app.store.setState({ refreshToken: null });
  await assert.rejects(app.api.get('/one'));
  assert.equal(app.state().accessToken, null);
});
test('second 401 clears session without a refresh loop', async () => {
  const app = setup(async () => ({ access: 'new' }));
  await assert.rejects(app.api.get('/always-401'));
  assert.equal(app.calls(), 1);
  assert.equal(app.state().accessToken, null);
});
for (const succeeds of [true, false]) {
  test(`old refresh cannot affect a replacement session (success=${succeeds})`, async () => {
    let finish;
    const app = setup(() => new Promise((resolve, reject) => { finish = () => succeeds ? resolve({access: 'new'}) : reject(failure(401)); }));
    const result = app.api.get('/one');
    while (!finish) await new Promise(resolve => setImmediate(resolve));
    app.store.setState({sessionId: 'session-b', accessToken: 'other', refreshToken: 'other-refresh'});
    finish();
    await assert.rejects(result);
    assert.equal(app.state().accessToken, 'other');
    assert.equal(app.events(), 0);
  });
}
test('refresh completing after logout cannot restore tokens', async () => {
  let finish;
  const app = setup(() => new Promise(resolve => { finish = resolve; }));
  const result = app.api.get('/one');
  while (!finish) await new Promise(resolve => setImmediate(resolve));
  app.store.getState().clearAuth();
  finish({access: 'new'});
  await assert.rejects(result);
  assert.equal(app.state().accessToken, null);
});
