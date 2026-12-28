(() => {
'use strict';
const metrics=['Supported macro-F1','Balanced accuracy','Accuracy'];
const methods=[
  ['Matched source-only',.2166,.3345,.2417],
  ['Class-masked source-only',.2344,.4051,.2936],
  ['Masked source + support BN',.2515,.4266,.3063],
  ['Raw joint prototype',.6473,.7009,.7295],
  ['Classifier-only ridge',.6734,.7308,.7509],
  ['Fixed dual (original)',.6635,.7191,.7442],
  ['Spatial+Spatial',.6799,.7252,.7493],
  ['Independent adapters',.6872,.7363,.7616],
  ['Encoder LoRA',.6665,.7081,.7446],
  ['Last-stage fine-tuning',.4998,.5913,.5319],
  ['Full fine-tuning',.3898,.5260,.4599],
  ['TS-SR',.6893,.7366,.7656]
];
const chart=document.getElementById('comparison-chart');
function drawComparison(i){
  chart.replaceChildren();
  chart.setAttribute('aria-label',metrics[i]+' comparison');
  const rows=methods.slice().sort((a,b)=>b[i+1]-a[i+1]);
  rows.forEach(row=>{
    let el=document.createElement('div');el.className='chart-row'+(row[0]==='TS-SR'?' emphasis':'');
    const label=document.createElement('span');label.className='chart-label';label.textContent=row[0];
    const track=document.createElement('div');track.className='chart-track';track.setAttribute('aria-hidden','true');
    const bar=document.createElement('div');bar.className='chart-fill';bar.style.width=(row[i+1]*100)+'%';track.append(bar);
    const v=document.createElement('span');v.className='chart-value';v.textContent=row[i+1].toFixed(4);
    el.append(label,track,v);chart.append(el);
  });
  const scale=document.createElement('div');scale.className='scale';scale.innerHTML='<span>0</span><span>0.25</span><span>0.5</span><span>0.75</span><span>1</span>';chart.append(scale);
}
const metricButtons=[...document.querySelectorAll('#metric-controls button')];
metricButtons.forEach(b=>b.addEventListener('click',()=>{metricButtons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));drawComparison(Number(b.dataset.metric))}));
drawComparison(0);
const budgets={public:[.6300,.7270,.7110],measured:[.6144,.7415,.7921]};
const budgetChart=document.getElementById('budget-chart'), budgetCaption=document.getElementById('budget-caption'), budgetButtons=[...document.querySelectorAll('#budget-controls button')];
function drawBudget(key){
  budgetChart.replaceChildren();const arr=budgets[key];budgetChart.setAttribute('aria-label',(key==='public'?'Public data':'C-thrue XS')+' TS-SR supported macro-F1 by shots per class');
  arr.forEach((value,i)=>{
    const col=document.createElement('div');col.className='budget-col';
    const val=document.createElement('span');val.className='budget-value';val.textContent=value.toFixed(4);
    const track=document.createElement('div');track.className='budget-track';track.setAttribute('aria-hidden','true');
    const bar=document.createElement('div');bar.className='budget-bar';bar.style.height=value*100+'%';track.append(bar);
    const label=document.createElement('span');label.className='budget-label';label.textContent=[2,5,10][i]+' shots';
    col.append(val,track,label);budgetChart.append(col);
  });
  budgetCaption.textContent=key==='public'?'Public data: mean over 18 matched conditions per budget (Fig. 3a). The 5-to-10-shot decline is present in the reported results.':'C-thrue XS: balanced support, specimen-disjoint evaluation (Table VII). Values are supported macro-F1.';
}
budgetButtons.forEach(b=>b.addEventListener('click',()=>{budgetButtons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));drawBudget(b.dataset.budget)}));drawBudget('public');
const copy=document.getElementById('copy-cite'), status=document.getElementById('copy-status');
copy.addEventListener('click',async()=>{const value=document.getElementById('bibtex').innerText;try{await navigator.clipboard.writeText(value);copy.textContent='Copied';status.textContent='Citation copied to clipboard.';setTimeout(()=>{copy.textContent='Copy citation'},1800);}catch{const range=document.createRange();range.selectNodeContents(document.getElementById('bibtex'));const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);copy.textContent='Selected — copy';status.textContent='Citation text selected. Copy it manually.';}});
})();
