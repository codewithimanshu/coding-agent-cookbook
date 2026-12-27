const app = document.querySelector('.app');
const trial = document.getElementById('trial');
const signup = document.getElementById('signup');
const note = (status) => {
  if (parent !== window) parent.postMessage({ lesson: 'mobile-signup', status }, '*');
};
document.querySelector('.reflection').addEventListener('click', () => note('blocked'));
function route() {
  const joined = location.hash === '#signup';
  trial.hidden = joined;
  signup.hidden = !joined;
  document.querySelector('.reflection').hidden = joined;
  if (joined) signup.querySelector('h1').focus({ preventScroll: true });
  note(joined ? 'opened' : 'ready');
}
trial.querySelector('button').onclick = () => {
  location.hash = 'signup';
};
signup.querySelector('button').onclick = () => {
  location.hash = '';
};
window.addEventListener('hashchange', route);
window.addEventListener('message', (e) => {
  if (e.source === parent && typeof e.data?.inspect === 'boolean')
    app.classList.toggle('inspect', e.data.inspect);
});
route();
