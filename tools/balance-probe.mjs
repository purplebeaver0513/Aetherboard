import fs from 'node:fs';
import {createBalanceClient,scenarios} from '../tests/helpers/balance-harness.mjs';
const c=createBalanceClient(),keys=c.json('Object.keys(UNIT_DEFS)'),rows=[];
for(const key of keys)for(const star of [1,2,3])for(const scenario of scenarios)for(const choice of ['primary','alternate'])rows.push(c.json(`balanceCast(${JSON.stringify(key)},'${choice}',${star},'${scenario}')`));
const pairs=keys.map(key=>{
 const by=choice=>rows.filter(r=>r.key===key&&r.choice===choice),sum=choice=>by(choice).reduce((a,b)=>a+b.score,0);
 const values=by('primary').map((r,i)=>({star:r.star,scenario:r.scenario,ratio:by('alternate')[i].score/Math.max(1,r.score)}));
 return {key,ratio:sum('alternate')/sum('primary'),min:Math.min(...values.map(x=>x.ratio)),max:Math.max(...values.map(x=>x.ratio)),scenarios:values};
});
const ultimates=[];
for(const key of keys)for(const star of [2,3])for(const scenario of scenarios)ultimates.push(c.json(`balanceCast('${key}','primary',${star},'${scenario}','ascendance')`));
const result={revision:c.evaluate('SKILLS.revision'),method:'Shipped one-cast outcomes in six scenarios at three stars. Diagnostic score: damage + actual healing + .65 shield + .8 forecast burn/regeneration + estimated control/buff/mana value. Does not measure match win rate or guarantee competitive balance.',pairs,casts:rows,ultimates};
fs.writeFileSync(process.argv[2]||'docs/balance-d/cast-screening.json',JSON.stringify(result,null,2)+'\n');
console.log(pairs.map(p=>`${p.key.padEnd(15)} ${p.ratio.toFixed(2)}  (${p.min.toFixed(2)}–${p.max.toFixed(2)})`).join('\n'));
