/* Lumen & Ledger - media ponderata, base 110 e voto necessario. Nessun tracciamento. */
(function(g){
  function num(x){if(x===null||x===undefined)return NaN;x=String(x).replace(',','.').trim();return x===''?NaN:Number(x)}
  // exams: [{voto, cfu, lode}] ; voto vuoto = idoneita' (esclusa dalla media). lodeVal: valore di 30 e lode nella media (30, 31, 33...).
  function media(exams,lodeVal){
    lodeVal=num(lodeVal);if(!isFinite(lodeVal))lodeVal=30;
    var s=0,c=0,n=0,lodi=0,idon=0,bad=0;
    exams.forEach(function(e){
      var v=num(e.voto),k=num(e.cfu);
      if(!isFinite(k)||k<=0){if(isFinite(v))bad++;return}
      if(!isFinite(v)){idon++;return}
      if(v<18||v>30){bad++;return}
      var lode=!!e.lode&&v===30;if(lode)lodi++;
      s+=(lode?lodeVal:v)*k;c+=k;n++;
    });
    if(!c)return null;
    return {media30:s/c,cfu:c,esami:n,lodi:lodi,idoneita:idon,scartati:bad};
  }
  function base110(m30){return m30*110/30}
  // voto medio necessario sui prossimi cfuR crediti per arrivare a media obiettivo (in trentesimi)
  function necessario(m30,cfu,target30,cfuR){
    m30=num(m30);cfu=num(cfu);target30=num(target30);cfuR=num(cfuR);
    if(!isFinite(m30)||!(cfu>=0)||!isFinite(target30)||!(cfuR>0))return null;
    var v=(target30*(cfu+cfuR)-m30*cfu)/cfuR;
    return {voto:v,stato:v<=18?'gia':(v>30?'impossibile':'ok')};
  }
  function finale(b110,lodi,bonusLode,puntiTesi){
    var t=b110+(num(lodi)||0)*(num(bonusLode)||0)+(num(puntiTesi)||0);
    return {totale:t,oltre110:t>=110};
  }
  g.MediaLaurea={media:media,base110:base110,necessario:necessario,finale:finale,num:num};
})(typeof window!=='undefined'?window:globalThis);
