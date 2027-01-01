  const shkK = (x, a, amt) => { const u = x.L - a; if (u >= 0 && u < 0.5) x.shk = amt * Math.exp(-u * 9); }; const scare0 = { eyes: 'circle', mouth: 'o', brow: -0.8 };
