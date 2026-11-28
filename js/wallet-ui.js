import { observeSharedAccount, signInToSharedAccount, observeSharedBalance, mountEmailAuthControls } from './shared-wallet.js';
const balanceEl = document.getElementById('shared-wallet-balance');
if (balanceEl) {
  let stopBalance;
  const statusEl = document.getElementById('shared-wallet-status');
  const button = document.getElementById('shared-wallet-login');
  mountEmailAuthControls(button, statusEl);
  observeSharedAccount((account) => {
    if (stopBalance) stopBalance();
    if (!account) { balanceEl.textContent = '未接続'; button.textContent = 'Googleアカウントを接続'; return; }
    button.textContent = `接続中：${account.displayName}`;
    statusEl.textContent = '残高を読み込み中…';
    stopBalance = observeSharedBalance(account.uid, (value) => {
      balanceEl.textContent = value === null ? 'ウォレット未作成' : `${value.toLocaleString('ja-JP')}円`;
      statusEl.textContent = value === null ? 'ポイント移行後に利用できます。' : '共通ウォレット（読み取り専用）';
    }, (error) => { balanceEl.textContent = '読み取り不可'; statusEl.textContent = error.message; });
  });
  button.addEventListener('click', async () => {
    try { await signInToSharedAccount(); }
    catch (e) { statusEl.textContent = e.code === 'auth/operation-not-allowed' ? 'Firebase ConsoleでGoogleログインを有効にしてください。' : e.code === 'auth/unauthorized-domain' ? 'Firebase Authenticationの承認済みドメインに追加してください。' : e.message; }
  });
}
