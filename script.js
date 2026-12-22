(function(){
  var saved=null;
  try{saved=localStorage.getItem('huajian-lang');}catch(e){}
  function set(lang){
    document.body.setAttribute('data-lang',lang);
    document.documentElement.setAttribute('lang',lang==='zh'?'zh-CN':'en');
    document.getElementById('lang-en').classList.toggle('active',lang==='en');
    document.getElementById('lang-zh').classList.toggle('active',lang==='zh');
    document.title=lang==='zh'?'姜华健 — 构建可落地的 AI Agent 系统':'Huajian Jiang — Building production AI agent systems';
    try{localStorage.setItem('huajian-lang',lang);}catch(e){}
  }
  document.getElementById('lang-en').addEventListener('click',function(){set('en');});
  document.getElementById('lang-zh').addEventListener('click',function(){set('zh');});
  set(saved==='zh'?'zh':'en');
})();
