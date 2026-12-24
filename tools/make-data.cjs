/* 교육용 가상 자료 만들기: node tools/make-data.cjs → data/*.csv, assets/data/files.js */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
let seed = 2027;
function R() { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const N = (m, s) => m + s * Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());
const r1 = x => Math.round(x * 10) / 10, r0 = Math.round;
// 1) 농가 자료
// 지역 차이는 기온·일사·토양탄소의 차이에서 생기도록 함: [기온, 일사, 토양탄소]
const reg = { 해안: [24.5, 15.6, 14], 평야: [25.0, 16.6, 15.4], 산간: [23.0, 14.2, 12.4] }, farm = ['id,region,method,temp,rain,solar,soc,yield,water_before,water_after,insurance'];
for (let i = 1; i <= 150; i++) {
  const g = Object.keys(reg)[(i - 1) % 3], smart = R() < .48, temp = N(reg[g][0], .8), rain = N(720, 110), solar = N(reg[g][1], 1.2), soc = N(reg[g][2], 2.7);
  const y = 505 + (smart ? 20 : 0) - 5 * (temp - 24) + 8.5 * (solar - 15.5) + 3.6 * (soc - 14) + N(0, 19), wb = N(1010, 90), wa = wb - (smart ? N(95, 45) : N(38, 45));
  farm.push([i, g, smart ? '스마트' : '관행', r1(temp), r0(rain), r1(solar), r1(soc), r0(y), r0(wb), r0(wa), R() < (smart ? .68 : .42) ? '예' : '아니오'].join(','));
}
// 2) 하루 기상 자료 (2025년 가상 관측소)
const wx = ['date,tavg,tmax,tmin,rain,hum']; let ar = 0; const miss = new Set([47, 48, 133, 201, 290]);
for (let d = 0; d < 365; d++) {
  const dt = new Date(Date.UTC(2025, 0, 1 + d)), m = dt.getUTCMonth() + 1; ar = .65 * ar + N(0, 1.9);
  const t = 14 - 12.8 * Math.cos(2 * Math.PI * (d - 24) / 365) + ar, up = 4.2 + R() * 2.6, dn = 3.6 + R() * 2.4, wet = R() < ({ 6: .36, 7: .46, 8: .4, 9: .32 }[m] || .23);
  const rain = wet ? r1(-Math.log(1 - R()) * ({ 6: 17, 7: 24, 8: 23, 9: 17 }[m] || 7) + .1) : 0;
  const hum = Math.min(98, Math.max(28, r0(N(m >= 6 && m <= 9 ? 76 : 63, 8) + (wet ? 11 : 0))));
  wx.push([dt.toISOString().slice(0, 10), miss.has(d) ? 'NA' : r1(t), r1(t + up), r1(t - dn), rain, d === 90 ? 'NA' : hum].join(','));
}
const files = { 'farm.csv': farm.join('\n') + '\n', 'weather.csv': wx.join('\n') + '\n' };
for (const k in files) fs.writeFileSync(path.join(root, 'data', k), files[k]);
fs.writeFileSync(path.join(root, 'assets/data/files.js'), '/* 자동 생성: tools/make-data.cjs */\nwindow.R_FILES = ' + JSON.stringify(files) + ';\n');
