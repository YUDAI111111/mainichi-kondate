/* 料理レパートリー画面。catalog.js は公開のレシピ名称・出典データのみを保持する。 */
const CATALOG_CATEGORY_LABEL={main:"主菜",side:"副菜",soup:"汁物",pot:"鍋",curry:"カレー"};
function renderCatalog(){
  const cat=el("catalog-category").value;
  const cuisine=el("catalog-cuisine").value;
  const src=el("catalog-source").value;
  const query=el("catalog-query").value.trim().toLocaleLowerCase("ja");
  const matches=KONDATE_CATALOG.filter(item=>{
    if(isRejectedRecipe(item.appId))return false;
    if(item.category==='main'&&!window.KONDATE_RICE_RULES.riceFriendly(item.appId,R,KONDATE_CATALOG))return false;
    if(cat&&item.category!==cat)return false;
    if(cuisine&&item.cuisine!==cuisine)return false;
    if(src){
      if(src==="その他の料理家"){if(!item.original||/長谷川あかり|リュウジ/.test(item.source))return false;}
      else if(!item.source.includes(src))return false;
    }
    return !query||[item.name,item.style,item.source,item.original||""].join(" ").toLocaleLowerCase("ja").includes(query);
  });
  el("catalog-count").textContent="表示 "+matches.length+"品 ／ 登録 "+KONDATE_CATALOG.length+"品（ご飯に合いにくい洋風主菜は候補から除外）";
  el("catalog-grid").innerHTML=matches.map(item=>{
    const ref=item.original
      ?"<strong>参考：</strong>"+esc(item.source)+"<div>掲載料理："+esc(item.original)+"</div><div>アプリで調整："+esc(item.adjustment||"未登録")+"</div>"
      :"家庭料理の登録例";
    return '<article class="catalog-card category-'+esc(item.category)+'"><div class="catalog-card-head"><span class="catalog-kind">'+esc(CATALOG_CATEGORY_LABEL[item.category])+'</span><span class="catalog-meta">'+esc(item.cuisine)+'・'+esc(item.style)+'</span></div>'+
      '<h3>'+esc(item.name)+'</h3>'+seasonalMarkup(item.appId)+
      (item.original?'<details class="catalog-disclosure"><summary>参考元と調整内容</summary><div class="catalog-note">'+ref+'</div></details>':'<p class="catalog-note-simple">家庭料理の登録例</p>')+
      '<div class="catalog-actions"><a class="btn tiny" style="text-decoration:none" href="recipe.html?id='+encodeURIComponent(item.id)+'&people='+Number(s.people)+'" target="_blank" rel="noopener noreferrer" aria-label="材料と作り方を別タブで開く">レシピを見る</a><button class="btn tiny primary" data-catalog-use="'+esc(item.id)+'">献立に使う</button><button class="btn tiny" data-catalog-reject="'+esc(item.id)+'">まずそう</button></div></article>';
  }).join("")||"<p>条件に一致する料理はありません。</p>";
  document.querySelectorAll("[data-catalog-detail]").forEach(btn=>btn.onclick=()=>catalogDetail(btn.dataset.catalogDetail));
  document.querySelectorAll("[data-catalog-reject]").forEach(btn=>btn.onclick=()=>{const item=KONDATE_CATALOG.find(x=>x.id===btn.dataset.catalogReject);if(item&&rejectRecipe(item.appId)){for(let i=0;i<s.week.length;i++)for(const t of mealRoles(s.week[i]))if(s.week[i][t]===item.appId)rejectAndReplace(i,t);save();renderCatalog();renderPlanner();}});
  document.querySelectorAll("[data-catalog-use]").forEach(btn=>btn.onclick=()=>catalogUse(btn.dataset.catalogUse));
}
function catalogDetail(recipeId){
  const item=KONDATE_CATALOG.find(x=>x.id===recipeId);if(!item)return;
  const rec=R[item.appId],have=rec&&Array.isArray(rec.ings)&&rec.ings.length>0;
  const count=Number(s.people)||1;
  const actual=have?rec.ings.map(x=>[x[0],Number(x[1])*count,x[2]]):[];
  const ingredients=have
    ?'<h4>材料（'+count+'人分）</h4><div class="ingredientlist">'+actual.map(x=>'<span class="ingredient">'+esc(x[0])+" "+fmt(x[1])+esc(x[2])+"</span>").join("")+"</div>"
    :'<p class="warning">材料・分量は未登録です。</p>';
  const origin=item.original
    ?'<p class="small"><strong>参考：</strong>'+esc(item.source)+'／掲載料理：'+esc(item.original)+'</p><p class="small"><strong>アプリで調整：</strong>'+esc(item.adjustment||"未登録")+'</p>'
    :'<p class="small muted">家庭料理の登録例（アプリ内で作成した材料・調理手順）</p>';
  const sourceLink=item.url
    ?'<p><a href="'+esc(item.url)+'" target="_blank" rel="noopener noreferrer">参考元レシピを別タブで開く</a></p>'
    :(item.original?'<p class="small muted">参考元の直接URLは未確認です。</p>':"");
  const steps=Array.isArray(rec?.steps)&&rec.steps.length
    ?'<h4>作り方（アプリ用の調理手順）</h4><ol style="padding-left:24px">'+rec.steps.map(step=>'<li style="margin:8px 0;line-height:1.7">'+esc(step)+'</li>').join("")+'</ol>'
    :'<p class="warning">作り方が未登録です。</p>';
  const disclaimer='<p class="small muted">※材料はアプリ用に設定した1人分を人数で換算した参考量です。調理手順も独自調整したもので、参考元に掲載されたレシピと同一ではありません。買い物・栄養計算前に内容をご確認ください。</p>';
  modal(item.name,origin+sourceLink+ingredients+steps+disclaimer);
}
function catalogUse(recipeId){
  const item=KONDATE_CATALOG.find(x=>x.id===recipeId);if(!item)return;
  const slot=(item.category==="pot"||item.category==="curry")?"main":item.category;
  modal("献立に使う： "+item.name,
    '<p>この料理を配置する曜日を指定してください。ほかの料理・評価は維持します。</p>'+
    '<p class="small muted">区分：'+esc(CATALOG_CATEGORY_LABEL[item.category])+"</p>"+
    '<select id="catalog-day-choice" style="width:100%;padding:10px">'+daynames.map((d,i)=>'<option value="'+i+'">'+d+"曜日</option>").join("")+"</select>"+
    '<p style="margin-top:14px"><button class="btn primary" id="catalog-use-confirm">献立に採用する</button></p>'
  );
  el("catalog-use-confirm").onclick=()=>{
    const day=Number(el("catalog-day-choice").value);
    if(!Number.isInteger(day)||day<0||day>6)return;
    if(!pairingAllowedRecipe(item.appId)){
      alert('材料が未登録、または苦手・制限食材に該当するため配置できません。');return;
    }
    const oldKind=mealKind(s.week[day].main),newKind=slot==='main'?mealKind(item.appId):oldKind;
    if(slot==='main'&&newKind==='normal'&&!riceMainAllowed(item.appId,day)){
      alert(window.KONDATE_RICE_RULES.riceFriendly(item.appId,R,KONDATE_CATALOG)?
       '洋食の通常主菜は各月の第1月曜を含む週に最大1回です。':
       'ご飯に合いにくい洋食は献立の候補から除外しています。');
      return;
    }
    if(slot==='side'&&oldKind==='pasta'){alert('パスタは副菜なしです。別の曜日を選んでください。');return;}
    if(slot==='soup'&&(oldKind==='pot'||oldKind==='curry')){
      alert('鍋・カレーには独立した汁物を付けません。');return;
    }
    if(item.category==='curry'){
      if(day===6){alert('カレーは翌日の夜まで続けるため、日曜からは始められません。');return;}
      if(!confirm(daynames[day]+'曜日と'+daynames[day+1]+'曜日の夕食を同じカレーにしますか？'))return;
    }
    if(s.ratings[id(day,slot)]===1&&!confirm('おいしそう評価済みの料理を変更しますか？'))return;
    const before={...s.week[day]},after=day<6?{...s.week[day+1]}:null;
    s.week[day][slot]=item.appId;
    if(slot==='main'){
      s.week[day].optionalSide=false;s.week[day].optionalSoup=false;
      if(item.category==='curry'){
        s.week[day+1].main=item.appId;
        s.week[day+1].optionalSide=false;s.week[day+1].optionalSoup=false;
      }
    }
    if(slot==='side'&&(newKind==='pot'||newKind==='curry'))s.week[day].optionalSide=true;
    if(slot==='soup'&&newKind==='pasta')s.week[day].optionalSoup=true;
    if(newKind==='normal'){
      const result=harmonizeDay(day,{lockSide:slot==='side',lockSoup:slot==='soup',keepLiked:true});
      if(!result.ok){
        Object.assign(s.week[day],before);
        if(after)Object.assign(s.week[day+1],after);
        alert('料理系統・濃さ・味付けが合いません。別の料理を選択してください。');return;
      }
    }
    if((newKind==='curry'||newKind==='pot')&&slot==='side'&&
       !window.KONDATE_PAIRING.assessSide(R,s.week[day].main,s.week[day].side).ok){
      Object.assign(s.week[day],before);
      alert('料理系統・味の濃さ・主要食材の組み合わせが合わないため配置できません。');return;
    }
    delete s.ratings[id(day,slot)];
    if(item.category==='curry')delete s.ratings[id(day+1,'main')];
    save();renderPlanner();el("modalbg").classList.remove("show");
  };
}
["catalog-category","catalog-cuisine","catalog-source","catalog-query"].forEach(key=>{
  el(key).addEventListener(key==="catalog-query"?"input":"change",renderCatalog);
});
const oldRenderShopping=renderShopping;
renderShopping=function(){
 oldRenderShopping();
 const missing=Array.from(new Set(s.week.flatMap(d=>mealRoles(d)
   .map(t=>R[d[t]]).filter(rec=>rec&&!rec.ings?.length).map(rec=>rec.n))));
 const lunchGaps=[];
 if(bentoNeeded(0))lunchGaps.push('月曜日の弁当（週初めのため前夜未登録）');
 for(let i=1;i<7;i++){
  if(bentoNeeded(i)&&mealKind(s.week[i-1].main)!=='normal')lunchGaps.push(daynames[i]+'曜日の弁当（前夜が'+mealLabel(mealKind(s.week[i-1].main))+'）');
 }
 const alerts=[];
 if(missing.length)alerts.push('<strong>材料未登録：</strong>'+missing.map(esc).join('、'));
 if(lunchGaps.length)alerts.push('<strong>弁当材料の追加登録が必要：</strong>'+lunchGaps.map(esc).join('、'));
 if(s.morningSoup){
 alerts.push('<strong>月曜朝の汁物：</strong>前週の日曜献立は未登録です');
 for(let i=1;i<7;i++){
  const prev=s.week[i-1],kind=mealKind(prev.main);
  if(kind==='curry'||kind==='pot'||(kind==='pasta'&&!prev.optionalSoup)) {
   alerts.push('<strong>朝の汁物を別途準備：</strong>'+daynames[i]+'曜日');
  }
 }
 }
 el("catalog-missing").innerHTML=alerts.length
 ?'<div class="warning" style="margin-bottom:16px">'+alerts.map(x=>'<p>'+x+'</p>').join('')+'</div>':"";
};