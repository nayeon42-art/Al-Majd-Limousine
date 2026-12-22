// Design preview only: fake data instead of the real server.
(function(){
  var J=function(o,s){return new Response(JSON.stringify(o),{status:s||200,headers:{'content-type':'application/json'}})};
  var names=[['تويوتا كامري','Toyota Camry','sedan'],['هيونداي سوناتا','Hyundai Sonata','sedan'],['تويوتا لاندكروزر','Toyota Land Cruiser','suv'],['تويوتا هايلكس','Toyota Hilux','pickup'],['نيسان التيما','Nissan Altima','sedan'],['كيا سبورتاج','Kia Sportage','suv'],['تويوتا هايس','Toyota Hiace','van'],['هيونداي النترا','Hyundai Elantra','sedan']];
  var cars=names.map(function(n,i){return {id:i+1,model_ar:n[0],model_en:n[1],year:2019+i%5,type:n[2],gear:'auto',fuel:i%3==2?'diesel':'petrol',seats:n[2]=='van'?12:5,color:['#f1f0ec','#222','#8a8d91','#b9b9b9'][i%4],km:30000+i*4300,
    price_day:40000+i*6000,price_day_sdg:40000+i*6000,price_week:260000+i*30000,price_week_sdg:260000+i*30000,price_month:null,price_month_sdg:null,currency:'SDG',driver_fee:15000,delivery_fee:10000,airport_fee:20000,city:'krt',busy:i==6,
    photos:i==0||i==1||i==4?['a']:[],offer:i==1?{pct:15,label:'عرض الشتاء',to:null}:null}});
  var real=window.fetch.bind(window);
  window.fetch=function(u,o){
    var url=String(u&&u.url||u),m=url.match(/\/api(\/[^?]*)(\?.*)?$/); if(!m) return real(u,o);
    var p=m[1],q=new URLSearchParams(m[2]||'');
    if(p==='/meta') return Promise.resolve(J({cities:[],rates:{SDG:1,USD:2600,SAR:690},updated_at:null,default_owner_pct:80,single_office:{id:1,slug:'almajd',name_ar:'المجد',name_en:'Al Majd',city:'krt'},city_delivery:{pzu:50000,atb:60000,wad:55000}}));
    if(p==='/me') return Promise.resolve(J({error:{ar:'سجّل الدخول',en:'Sign in'}},401));
    if(p==='/cars'){var t=q.get('type');return Promise.resolve(J({cars:cars.filter(function(c){return !t||t==='all'||c.type===t})}))}
    if(p==='/bookings') return Promise.resolve(J({bookings:[]}));
    return Promise.resolve(J({error:{ar:'هذه معاينة للتصميم فقط — الدخول والحجز غير مفعّلين هنا',en:'Design preview only — sign-in and booking are off here'}},400));
  };
})();
