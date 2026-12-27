const Signals = (() => {
  function primesThrough(max) {
    const composite = new Uint8Array(max + 1);
    const primes = [];
    for (let n = 2; n <= max; n++) {
      if (composite[n]) continue;
      primes.push(n);
      for (let m = n*n; m <= max; m += n) composite[m] = 1;
    }
    return primes;
  }
  const stars = primesThrough(104729);
  const chapters = [
    {
      title: 'The first silence',
      story: 'For 137 years, the last radio dish on the Moon has listened to empty space. Tonight, something is counting.',
      strip: '11  13  17  ?  23  29',
      ask: 'One prime is missing. Select its star.',
      options: [31, 7, 19, 37],
      answer: stars[stars.indexOf(17)+1],
      hint: 'A prime has exactly two positive divisors, 1 and itself. Look between 17 and 23.',
      why: '19 is the only prime between 17 and 23.',
      received: '“Is anyone there who remembers the sound of rain?”',
      note: 'The voice is a child’s. Behind it, you can hear a clock losing a second every minute.'
    },
    {
      title: 'Two lights',
      story: 'Two pulses arrive almost together. One carries a picture of Earth, pale blue. In the other, the same coastlines lie under a skin of dust.',
      strip: '59  ↔  ?',
      ask: 'Find the twin of 59. Twin primes are two numbers apart.',
      options: [53, 67, 71, 61],
      answer: stars.find(p => Math.abs(p-59) === 2),
      hint: 'Try 59 minus 2, then 59 plus 2. The lower number divides evenly by 3.',
      why: '59 and 61 are both prime. The other neighbour, 57, is three times 19.',
      received: '“Our books say water used to fall out of your sky. My sister thinks that’s a story.”',
      note: 'The picture sharpens. In the dry ocean bed, someone has built a little red schoolhouse.'
    },
    {
      title: 'The mirror',
      story: 'The telescope turns to follow the signal. It stops facing Earth. The next pulse plays backwards, right down to the ticking of the clock.',
      strip: '149  →  ?',
      ask: 'Read the prime in reverse. Which star answers?',
      options: [941, 491, 419, 149],
      answer: Number([...String(149)].reverse().join('')),
      hint: 'Read the digits from right to left. Start with 9.',
      why: '149 and 941 are distinct primes whose digits run in opposite directions.',
      received: '“At school we made a receiver out of your old dish. We pointed it at yesterday.”',
      note: 'Stamped into the metal is the same serial number as the dish above your head. Even the scratch across the last digit is there.'
    },
    {
      title: 'Borrowed time',
      story: 'A date appears on the photograph. The children live 12,000 years from now. They have sent you a page from their star catalogue.',
      strip: '#35  149     #36  151',
      ask: 'Their stars are numbered in prime order, starting with 2. Find star #37.',
      options: [167, 157, 163, 173],
      answer: stars[36],
      hint: 'Choose the smallest prime greater than 151. You can skip 153 and 155, multiples of 3 and 5.',
      why: '157 comes immediately after 151 in the prime list. It is the 37th prime.',
      received: '“We found a little metal box at the foot of the dish. It says PLAY WHEN IT RAINS. We’ve waited nine years.”',
      note: 'There is a matching box under your chair. Inside is a recording your mother made on a kitchen windowsill during a summer storm.'
    },
    {
      title: 'One open channel',
      story: 'You thread the tape into the transmitter. The sky is closing. The children leave one channel open, numbered for the years your dish spent listening.',
      strip: '#134  757     #135  761',
      ask: 'Count forward two primes. Which star holds channel #137?',
      options: [769, 787, 797, 773],
      answer: stars[136],
      hint: 'All four stars are prime. Put their numbers in order. The smallest is #136 and the next is #137.',
      why: '769 is prime number 136. The next is 773, prime number 137.',
      received: '“We have to go in a minute. If it’s raining where you are, could you leave the window open?”',
      note: 'The clock stops ticking. On the tape, just before the first drop, your mother takes a breath.'
    }
  ];
  const endings = {
    send: {
      title: 'An open window',
      story: 'You press transmit. A spoon touches a cup. A few drops strike the sill. Then the whole kitchen fills with rain.',
      received: '“I told you,” the child whispers.',
      note: 'Twelve thousand years from now, in a schoolhouse on the floor of an ocean, twenty children put their hands out.'
    },
    listen: {
      title: 'The other side',
      story: 'You leave the channel open. The children grow quiet. Then a drop hits the roof of their schoolhouse. A second one follows.',
      received: '“Wait. Can you hear it too?”',
      note: 'You set down the tape. Alone on the Moon, you listen to the first rain on Earth in nine thousand years.'
    }
  };
  return {primesThrough, stars, chapters, endings};
})();
if (typeof module !== 'undefined') module.exports = Signals;
