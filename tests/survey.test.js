const {test} = require('node:test');
const assert = require('node:assert/strict');
const {primesThrough,stars,chapters,endings} = require('../docs/signals');
const {catalogue} = require('../docs/sky');

test('the sieve excludes 0, 1 and prime squares, including a square at the bound', () => {
  assert.deepEqual(primesThrough(1), []);
  assert.deepEqual(primesThrough(25), [2,3,5,7,11,13,17,19,23]);
});
test('the star list agrees with independent trial division', () => {
  const primes = [];
  for (let n=2; n<=104729; n++) {
    let prime = true;
    for (let k=2; k*k<=n; k++) {
      if (n%k === 0) { prime = false; break; }
    }
    if (prime) primes.push(n);
  }
  assert.equal(stars.length,10000);
  assert.deepEqual(stars,primes);
});
test('each clue identifies exactly one of four different prime stars', () => {
  const conditions = [
    n => n>17 && n<23,
    n => Math.abs(n-59)===2,
    n => String(n).split('').reverse().join('') === '149',
    n => stars.indexOf(n)===36,
    n => stars.indexOf(n)===136
  ];
  for (const [i,chapter] of chapters.entries()) {
    assert.equal(new Set(chapter.options).size,4);
    assert.ok(chapter.options.every(p => stars.includes(p)));
    assert.deepEqual(chapter.options.filter(conditions[i]),[chapter.answer]);
  }
  assert.deepEqual(stars.slice(34,36),[149,151]);
  assert.deepEqual(stars.slice(133,135),[757,761]);
  assert.equal(Math.min(...chapters[4].options),stars[135]);
});
test('catalogue is deterministic, distinct and within the sky', () => {
  const points = catalogue(stars,chapters);
  assert.deepEqual(points,catalogue(stars,chapters));
  assert.deepEqual(points.map(s => s.p),stars);
  assert.equal(new Set(points.map(s => s.x+','+s.y)).size,stars.length);
  for (const {x,y} of points) assert.ok(x>=0 && x<1 && y>=0 && y<1);
});
test('numbered targets leave room for taps and labels at narrow widths', () => {
  const points = catalogue(stars,chapters);
  for (const chapter of chapters) {
    const batch = points.filter(p => chapter.options.includes(p.p));
    for (const a of batch) for (const b of batch) {
      if (a !== b) assert.ok(Math.abs(a.x-b.x)*280>56 || Math.abs(a.y-b.y)*280>78);
    }
  }
});
test('both story endings have a distinct title and complete text', () => {
  assert.notEqual(endings.send.title,endings.listen.title);
  for (const ending of Object.values(endings)) assert.ok(ending.story && ending.received && ending.note);
});
