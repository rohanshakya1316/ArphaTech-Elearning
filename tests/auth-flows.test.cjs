const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { create } = require('zustand');
const { persist, createJSONStorage } = require('zustand/middleware');

function setup(saved, cookie = null) {
  const values = new Map(saved ? [['auth-storage', JSON.stringify({state: saved, version: 0})]] : []);
  const storage = { getItem: key => values.get(key) || null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
  const source = fs.readFileSync(require.resolve('../src/stores/authStore.js'), 'utf8')
    .replace(/^import .*;\n/gm, '').replaceAll('export const ', 'const ');
  const events = [];
  const store = new Function('create', 'persist', 'createJSONStorage', 'getCookie', 'logoutAPI', 'AUTH_EVENTS', 'broadcastAuthEvent', 'localStorage', 'document', `${source}; return useAuthStore;`)(
    create, persist, createJSONStorage, () => cookie, async () => ({data: {}}), {LOGIN:'login',LOGOUT:'logout'}, event => events.push(event), storage, {},
  );
  return {store, events};
}

test('verified signup survives page reload using its unexpired cookie', () => {
  const {store} = setup({otpVerified: true, user: {role:'student'}, authState:'otp_verified'}, 'signup-token');
  assert.equal(store.getState().signupToken, 'signup-token');
  assert.equal(store.getState().authState, 'otp_verified');
  assert.equal(store.getState().hasHydrated, true);
});
test('expired signup cookie cannot restore verified signup', () => {
  const {store} = setup({otpVerified: true, user: {role:'student'}, authState:'otp_verified'});
  assert.equal(store.getState().authState, 'guest');
});
test('login replaces the complete token pair and creates a new session', () => {
  const {store, events} = setup();
  store.getState().setAuthenticated({accessToken:'one',refreshToken:'first',user:{id:1}});
  const session = store.getState().sessionId;
  store.getState().setAuthenticated({access:'two',refresh:'second',user:{id:2}});
  assert.notEqual(store.getState().sessionId, session);
  assert.equal(store.getState().accessToken, 'two');
  assert.equal(store.getState().refreshToken, 'second');
  assert.equal(store.getState().user.id, 2);
  assert.equal(store.getState().authState, 'authenticated');
  assert.deepEqual(events, ['login','login']);
});
test('incomplete login response cannot reuse tokens from an earlier account', () => {
  const {store, events} = setup();
  store.getState().setAuthenticated({access:'one',refresh:'first',user:{id:1}});
  assert.throws(() => store.getState().setAuthenticated({access:'two',user:{id:2}}), /Invalid authentication/);
  assert.equal(store.getState().accessToken, 'one');
  assert.equal(store.getState().user.id, 1);
  assert.equal(events.length, 1);
});
test('API validation errors are converted to readable text', () => {
  const source = fs.readFileSync(require.resolve('../src/helpers/getApiErrorMessage.js'), 'utf8').replace('export const ', 'const ');
  const message = new Function(`${source}; return getApiErrorMessage;`)();
  assert.equal(message({response:{data:{password:['Passwords do not match.']}}}), 'Passwords do not match.');
  assert.equal(message({response:{data:{detail:'Invalid code'}}}), 'Invalid code');
  assert.equal(message(new Error('offline'), 'Try again'), 'Try again');
});
