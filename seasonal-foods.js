/* 旬の目安（国内の一般的な食べ頃、長野の流通を想定）。産地・品種・年により変動。
 * 参考：農林水産省 https://www.maff.go.jp/j/pr/aff/1912/spe2_01.html
 * JAグループ https://life.ja-group.jp/food/shun/list?search_type=0
 * 長野市地産地消推進協議会 https://www.oishi-nagano.jp/shun/
 * 水産協議会 https://www.sapporosuikyo.com/seasonal-fish-guide
 * 月の範囲はアプリ用の概略設定であり、地元産の出荷・価格を保証しない。
 */
window.KONDATE_SEASON=(()=>{
 const months={
 '白菜':[11,12,1,2],'大根':[11,12,1,2],'長ねぎ':[11,12,1,2],'ほうれん草':[11,12,1,2,3],
 '小松菜':[12,1,2,3],'春菊':[11,12,1,2],'水菜':[11,12,1,2],'かぶ':[3,4,5,10,11,12],
 'ブロッコリー':[11,12,1,2,3],'にんじん':[10,11,12,1,2],'ごぼう':[10,11,12,1,2],
 'さつまいも':[9,10,11,12],'じゃがいも':[5,6,9,10,11],'玉ねぎ':[4,5,6],
 'キャベツ':[3,4,5,11,12,1,2],'レタス':[5,6,7,8,9],'菜の花':[2,3,4],
 'にら':[3,4,5],'さやいんげん':[6,7,8],'ピーマン':[6,7,8,9],'トマト':[6,7,8,9],
 'チンゲンサイ':[4,5,10,11],'スイートバジル':[6,7,8,9],'三つ葉':[3,4,5],
 '生姜':[9,10,11],'にんにく':[5,6,7],'たけのこ':[3,4,5],
 'たら':[12,1,2],'さば':[10,11,12,1,2],'あじ':[5,6,7,8],'鮭':[9,10,11],
 'ぶり':[12,1,2],'れんこん':[11,12,1,2,3],
 'アスパラガス':[4,5,6],'新玉ねぎ':[3,4,5],'スナップえんどう':[4,5,6],
 'なす':[6,7,8,9],'オクラ':[6,7,8,9],'青じそ':[6,7,8],'赤ピーマン':[6,7,8,9],
 'さんま':[9,10,11],'里いも':[9,10,11,12],'まいたけ':[9,10,11],'しめじ':[9,10,11],'生しいたけ':[3,4,9,10,11]
 };
 function monthAt(weekStart,day=0){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(weekStart||'')))return new Date().getMonth()+1;
  const d=new Date(weekStart+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+(Number.isInteger(day)?day:0));
  return Number.isFinite(d.getTime())?d.getUTCMonth()+1:new Date().getMonth()+1;
 }
 function matches(recipe,month){
  // 食材名の完全一致。薬味、缶詰・水煮・冷凍品は旬の加点対象にしない。
  return [...new Set((recipe?.ings||[]).filter(x=>Number(x[1])>=20&&x[2]==='g'&&months[x[0]]?.includes(month)).map(x=>x[0]))];
 }
 function score(recipe,month){return Math.min(3,matches(recipe,month).length)+(recipe?.seasonMonths?.includes(month)?2:0);}
 function pick(items,registry,month,random=Math.random){
  if(!items.length)return undefined;
  const weight=items.map(k=>{const recipe=registry[k];return recipe?.seasonMonths?.length&&!recipe.seasonMonths.includes(month)?0.5:1+3*score(recipe,month);});
  let ticket=random()*weight.reduce((a,b)=>a+b,0);
  for(let i=0;i<items.length;i++){ticket-=weight[i];if(ticket<0)return items[i];}
  return items[items.length-1];
 }
 return {monthAt,matches,score,pick,foods:month=>Object.keys(months).filter(k=>months[k].includes(month))};
})();
