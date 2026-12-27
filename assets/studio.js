const $ = (selector) => document.querySelector(selector);
const frame = $('#app');
const rig = $('.rig');
let size = 390;
let patched = false;
let inspected = false;
let opened = false;

function fitPhone() {
  const ratio = window.innerWidth < 791 ? 1.68 : 2;
  const frameHeight = Math.floor(Math.min(rig.clientHeight - 16, ratio * (rig.clientWidth - 26), 610));
  const scale = frameHeight / Math.round(size * ratio);
  frame.width = size;
  frame.height = Math.round(size * ratio);
  frame.style.transform = 'scale(' + scale + ')';
  $('.phone').style.width = size * scale + 16 + 'px';
  $('.phone').style.height = frameHeight + 16 + 'px';
}
new ResizeObserver(fitPhone).observe(rig);
fitPhone();

function output(message, status = '') {
  $('.feedback').className = 'feedback ' + status;
  $('#feedback').textContent = message;
}
function inspect() {
  $('#inspect').setAttribute('aria-pressed', String(inspected));
  $('#inspect span').textContent = inspected ? 'Hide overlay' : 'Reveal overlay';
  frame.contentWindow.postMessage({ inspect: inspected }, '*');
}
function update() {
  $('#version').textContent = patched ? '02 / Solution' : '01 / Starter';
  $('#patch span').textContent = patched ? 'Undo fix' : 'Apply fix';
  for (const control of document.querySelectorAll('[data-size]')) {
    control.setAttribute('aria-pressed', String(Number(control.dataset.size) === size));
  }
  inspect();
  if (opened) output('Sign up opened. Use Back to trial to repeat.', 'success');
  else if (patched) output('Fix applied. Tap Start free trial to verify.', 'success');
  else if (inspected) output('The striped layer intercepts the tap.', 'error');
  else output('Waiting for a tap on the phone.');
}
function loadVersion() {
  opened = false;
  const path = 'debugging/mobile-signup/' + (patched ? 'solution' : 'starter') + '/index.html';
  frame.src = path;
  update();
}
frame.addEventListener('load', update);
window.addEventListener('message', (event) => {
  if (event.source !== frame.contentWindow || event.data?.lesson !== 'mobile-signup') return;
  const state = event.data.status;
  if (state === 'blocked') {
    output('Tap blocked. The button never received it.', 'error');
  } else if (state === 'opened' || state === 'ready') {
    opened = state === 'opened';
    update();
  }
});
$('#inspect').onclick = () => {
  inspected = !inspected;
  if (opened) loadVersion();
  else update();
};
$('#patch').onclick = () => {
  patched = !patched;
  loadVersion();
};
$('#reset').onclick = () => {
  patched = inspected = false;
  size = 390;
  fitPhone();
  loadVersion();
};
for (const control of document.querySelectorAll('[data-size]')) {
  control.onclick = () => {
    size = Number(control.dataset.size);
    fitPhone();
    loadVersion();
  };
}
for (const button of document.querySelectorAll('.copy')) {
  button.addEventListener('click', async () => {
    const target = button.parentElement.nextElementSibling;
    try {
      await navigator.clipboard.writeText(target.innerText);
      button.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(target);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = 'Selected';
    }
    setTimeout(() => (button.textContent = 'Copy'), 1600);
  });
}
