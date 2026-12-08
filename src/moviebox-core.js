// SPDX-License-Identifier: GPL-3.0-or-later
// Adapted from NivinCNC/CNCVerse-Cloud-Stream-Extension MovieBoxProvider.kt.
// Native port: MovieBox catalogue, search and seasons from the app API; playback and captions from the website API.
var MB_KEY='NzZpUmwwN3MweFNOOWpxbUVXQXQ3OUVCSlp1bElRSXNWNjRGWnIyTw==';
var MB_ROWS=[
 ['4516404531735022304','Trending'],['5692654647815587592','Trending in Cinema'],['8019599703232971616','Hollywood'],
 ['4741626294545400336','Top Series This Week'],['414907768299210008','Bollywood'],['3859721901924910512','South Indian'],
 ['7878715743607948784','Korean Drama'],['8434602210994128512','Anime'],['1|1','Movies'],['1|2','Series']
];
var MB_DEVICES=[['Samsung','SM-S918B'],['Xiaomi','2201117TI'],['OnePlus','CPH2449'],['Google','Pixel 7'],['Realme','RMX3360']];
var MB_DEVICE_ID=null;

/** Base64 text to a byte array. */
function mbBase64Bytes(s){
 var a='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',raw=String(s).replace(/[^A-Za-z0-9+/]/g,''),out=[],bits=0,v=0;
 for(var i=0;i<raw.length;i++){v=(v<<6)|a.indexOf(raw[i]);bits+=6;if(bits>=8){bits-=8;out.push((v>>bits)&255);}}
 return out;
}
/** Byte array to base64 text with padding. */
function mbBase64(bytes){
 var a='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',out='';
 for(var i=0;i<bytes.length;i+=3){var n=(bytes[i]<<16)|((bytes[i+1]||0)<<8)|(bytes[i+2]||0);out+=a[(n>>18)&63]+a[(n>>12)&63]+(i+1<bytes.length?a[(n>>6)&63]:'=')+(i+2<bytes.length?a[n&63]:'=');}
 return out;
}
/** UTF-8 encoding of a string as a byte array. */
function mbUtf8(s){var b=unescape(encodeURIComponent(String(s)));var out=[];for(var i=0;i<b.length;i++)out.push(b.charCodeAt(i));return out;}
/** MD5 digest of a byte array, returned as bytes. */
function mbMd5(input){
 var s=[7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21],k=[],i;
 for(i=0;i<64;i++)k[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296)|0;
 var bytes=input.slice(),len=bytes.length;bytes.push(128);while(bytes.length%64!==56)bytes.push(0);
 var bitsLow=(len*8)>>>0,bitsHigh=Math.floor(len/536870912)>>>0;
 for(i=0;i<4;i++)bytes.push((bitsLow>>>(8*i))&255);for(i=0;i<4;i++)bytes.push((bitsHigh>>>(8*i))&255);
 var h0=0x67452301,h1=0xefcdab89|0,h2=0x98badcfe|0,h3=0x10325476;
 for(var off=0;off<bytes.length;off+=64){
  var w=[];for(i=0;i<16;i++)w[i]=bytes[off+4*i]|(bytes[off+4*i+1]<<8)|(bytes[off+4*i+2]<<16)|(bytes[off+4*i+3]<<24);
  var a=h0,b=h1,c=h2,d=h3;
  for(i=0;i<64;i++){var f,g;
   if(i<16){f=(b&c)|(~b&d);g=i;}else if(i<32){f=(d&b)|(~d&c);g=(5*i+1)%16;}else if(i<48){f=b^c^d;g=(3*i+5)%16;}else{f=c^(b|~d);g=(7*i)%16;}
   var t=d;d=c;c=b;var x=(a+f+k[i]+w[g])|0;b=(b+((x<<s[i])|(x>>>(32-s[i]))))|0;a=t;}
  h0=(h0+a)|0;h1=(h1+b)|0;h2=(h2+c)|0;h3=(h3+d)|0;
 }
 var out=[];[h0,h1,h2,h3].forEach(function(v){for(var j=0;j<4;j++)out.push((v>>>(8*j))&255);});return out;
}
/** Lower-case hex text of a byte array. */
function mbHex(bytes){return bytes.map(function(b){return ('0'+b.toString(16)).slice(-2);}).join('');}
/** HMAC-MD5 of message bytes under key bytes. */
function mbHmacMd5(key,message){
 if(key.length>64)key=mbMd5(key);key=key.slice();while(key.length<64)key.push(0);
 var inner=key.map(function(b){return b^54;}),outer=key.map(function(b){return b^92;});
 return mbMd5(outer.concat(mbMd5(inner.concat(message))));
}
/** Random hex device id, kept for the life of the loaded source. */
function mbDeviceId(){if(!MB_DEVICE_ID){var h='';for(var i=0;i<32;i++)h+='0123456789abcdef'[Math.floor(Math.random()*16)];MB_DEVICE_ID=h;}return MB_DEVICE_ID;}
/** Request time token: timestamp plus MD5 of the reversed timestamp. */
function mbClientToken(now){var ts=String(now);return ts+','+mbHex(mbMd5(mbUtf8(ts.split('').reverse().join(''))));}
/** Path plus sorted, decoded query string used by the request signature. */
function mbCanonicalUrl(url){
 var rest=String(url).replace(/^https?:\/\/[^/]+/i,''),q=rest.indexOf('?'),p=q<0?rest:rest.slice(0,q);
 if(q<0)return p;
 var pairs=rest.slice(q+1).split('#')[0].split('&').filter(Boolean).map(function(kv){var i=kv.indexOf('=');var k=i<0?kv:kv.slice(0,i),v=i<0?'':kv.slice(i+1);return [decodeURIComponent(k),decodeURIComponent(v.replace(/\+/g,' '))];});
 var keys=unique(pairs.map(function(x){return x[0];}),function(x){return x;}).sort();
 var query=keys.map(function(k){return pairs.filter(function(x){return x[0]===k;}).map(function(x){return k+'='+x[1];}).join('&');}).join('&');
 return query?p+'?'+query:p;
}
/** x-tr-signature header for one request. */
function mbSignature(method,accept,contentType,url,body,now){
 var bodyBytes=body==null?null:mbUtf8(body);
 var canonical=[method.toUpperCase(),accept||'',contentType||'',bodyBytes?String(bodyBytes.length):'',String(now),bodyBytes?mbHex(mbMd5(bodyBytes.slice(0,102400))):'',mbCanonicalUrl(url)].join('\n');
 var key=mbBase64Bytes(String.fromCharCode.apply(null,mbBase64Bytes(MB_KEY)));
 return now+'|2|'+mbBase64(mbHmacMd5(key,mbUtf8(canonical)));
}
/** App identity headers for the catalogue API. */
function mbClientHeaders(){
 var d=MB_DEVICES[Math.floor(Math.random()*MB_DEVICES.length)];
 return {
  'User-Agent':'com.community.mbox.in/50020042 (Linux; U; Android 16; en_IN; '+d[1]+'; Build/BP22.250325.006; Cronet/133.0.6876.3)',
  'x-client-info':JSON.stringify({package_name:'com.community.mbox.in',version_name:'3.0.03.0529.03',version_code:50020042,os:'android',os_version:'16',device_id:mbDeviceId(),install_store:'ps',gaid:'d7578036d13336cc',brand:d[0],model:d[1],system_language:'en',net:'NETWORK_WIFI',region:'IN',timezone:'Asia/Calcutta',sp_code:''}),
  'x-client-status':'0'};
}
/** Guest token from an x-user response header, if present. */
function mbTokenFrom(h){var xu=h&&(h['x-user']||h['X-User']);if(!xu)return null;try{return JSON.parse(xu).token||null;}catch(e){return null;}}
var MB_TOKEN=null;
/** Guest token for calls that need one; the ranking list hands one out. */
async function mbToken(){
 if(!MB_TOKEN){var r=await mbApi('/wefeed-mobile-bff/tab/ranking-list?tabId=0&categoryType='+MB_ROWS[0][0]+'&page=1&perPage=1',{anon:true});if(!MB_TOKEN)throw new Error(NAME+': MovieBox did not issue a guest token');}
 return MB_TOKEN;
}
/** Signed API call. Returns {data, headers}; renews the guest token once when refused. */
async function mbApi(path,opts,retried){
 opts=opts||{};var url=SITE+path,post=opts.body!=null,body=post?JSON.stringify(opts.body):null,token=opts.anon?null:await mbToken(),now=Date.now();
 var accept='application/json',ct=post?'application/json; charset=utf-8':'application/json';
 var h=Object.assign(mbClientHeaders(),{'x-client-token':mbClientToken(now),'x-tr-signature':mbSignature(post?'POST':'GET',accept,ct,url,body,now)});
 h.Accept=accept;h['Content-Type']=ct;if(token)h.Authorization='Bearer '+token;
 var r=await fetch(url,{method:post?'POST':'GET',headers:h,body:body,timeoutMs:Number(setting('timeout'))||12000});
 var fresh=mbTokenFrom(r.headers);if(fresh)MB_TOKEN=fresh;
 if(r.status===441&&!opts.anon&&!retried){MB_TOKEN=null;return mbApi(path,opts,true);}
 if(r.status<200||r.status>=300)throw new Error(NAME+': HTTP '+r.status+' from MovieBox');
 var raw=r.body!=null?r.body:await r.text(),json;try{json=JSON.parse(raw);}catch(e){throw new Error(NAME+': MovieBox returned invalid JSON');}
 if(json&&json.code!=null&&Number(json.code)!==0&&!json.data)throw new Error(NAME+': '+(json.message||'MovieBox request refused'));
 return {data:json&&json.data,headers:r.headers||{}};
}
/** Title without MovieBox's bracketed tags such as "[Hindi]". */
function mbTitle(t){return String(t||'').split('[')[0].trim();}
/** Detail URL for a MovieBox subject id. */
function mbUrl(id){return SITE+'/wefeed-mobile-bff/subject-api/get?subjectId='+encodeURIComponent(id);}
/** Subject id from a detail or episode URL. */
function mbId(url){var m=String(url).match(/subjectId=([^&#]+)/);if(!m)throw new Error(NAME+': refresh the title from search');return decodeURIComponent(m[1]);}
/** One catalogue item, honouring the movies/series setting. */
function mbItem(s){
 if(!s||!s.subjectId||!s.title)return null;
 var series=Number(s.subjectType)===2||Number(s.subjectType)===7,want=setting('catalog');
 if(want==='movie'&&series||want==='series'&&!series)return null;
 var x=item(mbUrl(s.subjectId),mbTitle(s.title),s.cover&&s.cover.url);x.id=String(s.subjectId);x.coverHeaders={};x.tmdbIsTv=series;return x;
}
/** One home row from a ranking id or "page|channel;key=value" list filter. */
async function mbRow(key,page){
 var res;
 if(key.indexOf('|')<0)res=await mbApi('/wefeed-mobile-bff/tab/ranking-list?tabId=0&categoryType='+key+'&page='+pageNum(page)+'&perPage=15',{anon:true});
 else{var opts={},parts=key.split(';'),head=parts.shift().split('|');parts.forEach(function(p){var kv=p.split('=');if(kv[0]&&kv[1])opts[kv[0]]=kv[1];});
  res=await mbApi('/wefeed-mobile-bff/subject-api/list',{body:{page:pageNum(page),perPage:15,channelId:head[1],classify:opts.classify||'All',country:opts.country||'All',year:opts.year||'All',genre:opts.genre||'All',sort:opts.sort||'ForYou'}});}
 var list=res.data&&(res.data.items||res.data.subjects)||[];return list.map(mbItem).filter(Boolean);
}
/** Home rows; a failing row is dropped, not fatal. */
async function getHome(){
 var failures=[],rows=await Promise.all(MB_ROWS.map(async function(r){try{var items=await mbRow(r[0],1);return items.length?{title:r[1],items:items}:null;}catch(e){failures.push(e.message);return null;}}));
 rows=rows.filter(Boolean);if(!rows.length)throw new Error(failures[0]||NAME+': no home rows');return rows;
}
/** Paged Trending list. */
async function popular(page){return mbRow(MB_ROWS[0][0],page);}
/** Search results across movies and series. */
async function search(query,page){
 var res=await mbApi('/wefeed-mobile-bff/subject-api/search/v2',{body:{page:pageNum(page),perPage:20,keyword:String(query||'')}}),out=[];
 (res.data&&res.data.results||[]).forEach(function(r){(r.subjects||[]).forEach(function(s){var x=mbItem(s);if(x)out.push(x);});});
 return unique(out,function(x){return x.id;});
}
/** Subject details plus the season map for series (merged over dubs). */
async function mbSubject(url){
 var id=mbId(url),res=await mbApi('/wefeed-mobile-bff/subject-api/get?subjectId='+encodeURIComponent(id)),d=res.data;
 if(!d||!d.title)throw new Error(NAME+': title details missing');
 d.subjectId=String(d.subjectId||id);d.isSeries=Number(d.subjectType)===2||Number(d.subjectType)===7;d.seasons={};
 if(d.isSeries){
  var ids=unique([d.subjectId].concat((d.dubs||[]).map(function(x){return String(x.subjectId||'');}).filter(Boolean)),function(x){return x;});
  await Promise.all(ids.map(async function(sid){try{var s=await mbApi('/wefeed-mobile-bff/subject-api/season-info?subjectId='+encodeURIComponent(sid));
   (s.data&&s.data.seasons||[]).forEach(function(se){var n=Number(se.se)||1,max=Number(se.maxEp)||1;d.seasons[n]=Math.max(d.seasons[n]||0,max);});}catch(e){/* A dub without season data must not hide the others. */}}));
 }
 return d;
}
/** Episode entries; a movie is one entry with se=0, ep=0. */
function mbEpisodes(d){
 var base=mbUrl(d.subjectId);
 function ep(se,n,title){return {id:d.subjectId+':'+se+':'+n,title:title,number:d.isSeries?n:1,url:base+'#mb='+encodeURIComponent(JSON.stringify({se:se,ep:n})),date:d.releaseDate||null,thumbnail:d.cover&&d.cover.url||null};}
 if(!d.isSeries)return [ep(0,0,mbTitle(d.title))];
 var out=[];Object.keys(d.seasons).map(Number).sort(function(a,b){return a-b;}).forEach(function(se){for(var n=1;n<=d.seasons[se];n++)out.push(ep(se,n,'S'+se+'E'+n));});
 return out.length?out:[ep(1,1,'S1E1')];
}
/** Episode list for a title URL. */
async function getEpisodes(url){return mbEpisodes(await mbSubject(url));}
/** Title details with its episode list. */
async function getDetail(url){
 var d=await mbSubject(url),x=mbItem(Object.assign({},d,{subjectType:d.isSeries?2:1}))||item(mbUrl(d.subjectId),mbTitle(d.title),d.cover&&d.cover.url);
 x.description=d.description||'';x.genres=String(d.genre||'').split(',').map(function(g){return g.trim();}).filter(Boolean);x.studios=[];
 x.status=d.isSeries?'unknown':'completed';x.episodes=mbEpisodes(d);return x;
}
/** Audio language code for a MovieBox dub (lanCode first, then its name). */
function mbAudio(code,name){return languageCode(String(code||'').slice(0,2))||languageCode(String(name||'').replace(/\s*(dub|audio)\s*$/i,''))||null;}
var MB_WEB='https://movie-box.co',MB_WEB_UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36';
/** Website (h5) API call used for playback and captions. */
async function mbWeb(path,referer){
 var r=await fetch(MB_WEB+path,{headers:{'User-Agent':MB_WEB_UA,Referer:referer,Accept:'application/json'},timeoutMs:Number(setting('timeout'))||12000});
 if(r.status<200||r.status>=300)throw new Error(NAME+': HTTP '+r.status+' from the MovieBox website');
 var raw=r.body!=null?r.body:await r.text(),json;try{json=JSON.parse(raw);}catch(e){throw new Error(NAME+': MovieBox website returned invalid JSON');}
 if(Number(json.code)!==0)throw new Error(NAME+': '+(json.message||'MovieBox website refused the request'));return json.data||{};
}
/** Subtitle tracks for one website stream. */
async function mbCaptions(sid,streamId,path,referer){
 if(!setting('subtitles'))return [];
 try{var d=await mbWeb('/wefeed-h5api-bff/subject/caption?format=MP4&id='+encodeURIComponent(streamId)+'&subjectId='+encodeURIComponent(sid)+'&detailPath='+encodeURIComponent(path),referer);}catch(e){return [];}
 return unique((d.captions||[]).filter(function(c){return /^https?:\/\//i.test(c.url||'');}).map(function(c){var label=c.lanName||c.lan||'Unknown';
  return {url:c.url,lang:languageCode(c.lan||label)||'und',label:label,format:/\.vtt(?:[?#]|$)/i.test(c.url)?'vtt':'srt'};}),function(x){return x.url;});
}
/** Streams for one audio version (the original or a dub); empty when MovieBox hosts none. */
async function mbStreams(track,ep){
 var d=(await mbApi('/wefeed-mobile-bff/subject-api/get?subjectId='+encodeURIComponent(track.id))).data||{};
 var path=(String(d.detailUrl||'').match(/\/detail\/([^?#/]+)/)||[])[1];
 if(!path)try{var web=await mbWeb('/wefeed-h5api-bff/detail?subjectId='+encodeURIComponent(track.id),MB_WEB+'/');path=web.subject&&web.subject.detailPath;}catch(e){path=null;}
 if(!path)return [];
 var referer=MB_WEB+'/spa/videoPlayPage/movies/'+path+'?id='+track.id+'&type=/movie/detail&detailSe='+(ep.se||'')+'&detailEp='+(ep.ep||'')+'&lang=en';
 var play=await mbWeb('/wefeed-h5api-bff/subject/play?subjectId='+encodeURIComponent(track.id)+'&se='+ep.se+'&ep='+ep.ep+'&detailPath='+encodeURIComponent(path),referer);
 var streams=(play.streams||[]).filter(function(x){return /^https?:\/\//i.test(x.url||'')&&!x.vipLocked;});if(!streams.length)return [];
 var subs=await mbCaptions(track.id,streams[0].id,path,referer),audio=mbAudio(track.code,track.name),raw=String(track.name).replace(/\s*dub\s*$/i,'').replace(/\s*audio\s*$/i,'');
 var name=/^original$/i.test(raw)||!raw?'Original'+(audio?' ('+languageName(audio)+')':''):audio?languageName(audio)+(track.code&&String(track.code).length>2?' ('+String(track.code).slice(2).toUpperCase()+')':''):raw;
 return streams.map(function(x){
  var q=(String(x.resolutions||'').match(/2160|1440|1080|720|480|360|240/)||[])[0]||null,h={Referer:MB_WEB+'/'};
  if(x.signCookie)h[x.signHeaderKey||'Cookie']=x.signCookie;
  return {url:x.url,label:'MovieBox · '+name+(q?' · '+q+'p':''),quality:q,
   container:/\.m3u8(?:[?#]|$)/i.test(x.url)||/hls/i.test(x.format||'')?'hls':/\.mpd(?:[?#]|$)/i.test(x.url)?'dash':/\.(mp4|mkv)(?:[?#]|$)/i.test(x.url)||/mp4/i.test(x.format||'')?'mp4':'unknown',
   kind:'unknown',audioLang:audio,headers:h,subtitles:subs};
 }).sort(function(a,b){return (Number(b.quality)||0)-(Number(a.quality)||0);});
}
/** Playable streams for one episode across every hosted audio version. */
async function getVideoSources(url){
 var marker=String(url).split('#mb=')[1];if(!marker)throw new Error(NAME+': refresh the episode list');
 var ep=JSON.parse(decodeURIComponent(marker));if(!Number.isInteger(ep.se)||!Number.isInteger(ep.ep)||ep.se<0||ep.ep<0)throw new Error(NAME+': invalid episode');
 var id=mbId(url),subject=(await mbApi('/wefeed-mobile-bff/subject-api/get?subjectId='+encodeURIComponent(id))).data||{},tracks=[],own=null;
 (subject.dubs||[]).forEach(function(d){if(!d.subjectId)return;var t={id:String(d.subjectId),name:d.lanName||'Original',code:d.lanCode||null};if(t.id===id)own=t;else tracks.push(t);});
 tracks.unshift(own||{id:id,name:'Original',code:null});if(setting('dubs')==='original')tracks=tracks.slice(0,1);
 var failures=[],lists=await Promise.all(tracks.map(async function(t){try{return await mbStreams(t,ep);}catch(e){failures.push(e.message);return [];}}));
 var out=unique([].concat.apply([],lists),function(v){return v.url;});
 if(!out.length)throw new Error(failures[0]||NAME+': MovieBox has no playable version of this title'+(setting('dubs')==='original'?'. Try Original and dubbed in source settings.':''));
 return out;
}
