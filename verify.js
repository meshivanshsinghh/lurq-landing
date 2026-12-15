const example = new URLSearchParams(location.search).get('example');
const walkthrough = example === 'maze' || example === 'study';
const keys = {
  maze: 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEpGMZuv+mFbXpMlMxMWg8fpNge9OCxQ/TmhXUK/2Q9dbIYoQvulHhvXq82B3xX+jmxX+KYbz+brocPR6E+IzcxA==',
  study: 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEKR1FMT8C7ZJZSHoUpQ6005iOZddDZnpz9i/61pj9v3/60uBXcLBrLWsbSHA6rh3OtntlrCRHpAGBp3PUKXT0OQ==',
  date: 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEnmnsK+K7o5C5HbM7IHCpjsVwTp+5TDJ4BktHGZJw7VbwBRcOi4WoKD2BCdo7bQmoY52CHxRCC3KC71g2K7tJHQ=='
};
const demoKey = keys[walkthrough ? example : 'date'];
const form = document.querySelector('#checker');
const field = form.querySelector('textarea');
const output = form.querySelector('output');
const decode = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
const encode = value => new TextEncoder().encode(JSON.stringify(value));
let version = 0;

if (walkthrough) {
  const report = example === 'study' ? JSON.stringify(codingStudy, null, 2) : document.getElementById(example+'-report').textContent.trim();
  field.defaultValue = field.value = report;
  const download = document.querySelector('a[download]');
  download.href = URL.createObjectURL(new Blob([report], {type:'application/json'}));
  download.download = example === 'maze' ? 'two-gates.json' : 'humaneval-study.json';
  document.querySelector('#sample-title').textContent = JSON.parse(report).task.name + ' · Example audit';
  form.prepend(output);
  document.querySelector('.verify .intro').textContent = example === 'maze'
    ? 'The shortcut passed twice. Once the test checked both gates, only the complete route passed. Change a score and verify the report again to see how lurq detects the edit.'
    : 'This report covers the 25 coding tasks in our HumanEval study. Change a score and verify again to see how the signature reveals an edit.';
  document.querySelector('#date-coverage').hidden = true;
  document.getElementById(example+'-coverage').hidden = false;
}

function invalid(message) {
  field.setAttribute('aria-invalid', 'true');
  output.textContent = message;
}

async function verify() {
  field.removeAttribute('aria-invalid');
  const check = ++version;
  output.textContent = 'Checking sample…';
  let sample;
  try {
    sample = JSON.parse(field.value);
    if (!sample?.results || !sample.task || typeof sample.signature !== 'string' ||
        Object.keys(sample).length !== 3) throw new Error();
  } catch {
    invalid('Expected JSON with results, task and signature. Restore the original to try again.');
    return;
  }
  try {
    const key = await crypto.subtle.importKey('spki', decode(demoKey),
      {name:'ECDSA', namedCurve:'P-256'}, false, ['verify']);
    const signed = await crypto.subtle.verify({name:'ECDSA', hash:'SHA-256'}, key,
      decode(sample.signature), encode(sample.results));
    const digest = await crypto.subtle.digest('SHA-256', encode(sample.task));
    const hash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
    if (version !== check) return;
    if (!signed) {
      invalid('Signature mismatch. The results cannot be trusted. Restore the original and retry.');
    } else if (hash !== sample.results.sha256) {
      invalid('The results signature matches, but the task has changed. Restore the original to compare.');
    } else {
      output.textContent = 'Demo signature verified. The task matches the signed hash.';
    }
  } catch {
    if (version === check) invalid('Could not check the signature. Restore the original and retry in a browser with Web Crypto.');
  }
}
if (globalThis.crypto?.subtle) {
  form.querySelector('.actions').hidden = false;
  output.textContent = 'Ready to check the example.';
  if (walkthrough) verify();
  form.addEventListener('submit', event => {
    event.preventDefault();
    verify();
  });
  form.querySelector('#change-score').addEventListener('click', () => {
    version++;
    try {
      const edited = JSON.parse(field.value);
      const shortcut = example === 'study' ? edited.results.cases[0] : walkthrough ? edited.results.shortcut : edited.results.constant;
      const score = shortcut.original;
      if (score !== 0 && score !== 1) throw new Error();
      shortcut.original = 1 - score;
      field.value = JSON.stringify(edited, null, 2);
      field.removeAttribute('aria-invalid');
      output.textContent = 'Original score changed from ' + score + ' to ' + (1 - score) + '. Verify the sample again.';
    } catch {
      invalid('The score must be 0 or 1 in the sample JSON. Check your edits or restore the original.');
    }
  });
  form.addEventListener('reset', () => {
    field.removeAttribute('aria-invalid');
    version++;
    output.textContent = 'Original restored. Verify the sample again.';
  });
  field.addEventListener('input', () => {
    field.removeAttribute('aria-invalid');
    version++;
    output.textContent = 'Edited sample. Run the check again.';
  });
} else {
  output.textContent = 'Verification requires Web Crypto. Open this page over HTTPS or on localhost.';
}
