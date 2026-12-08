const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
function load(handler,settings={}){const calls=[],c={__SOURCE_ID:'installed-moviebox',__settings:{'installed-moviebox':settings},fetch:async(u,o={})=>{calls.push({u,o});const r=await handler(u,o);return {status:r.status||200,body:JSON.stringify(r.json),headers:r.headers||{}};}};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(__dirname,'..','serenity-moviebox.js'),'utf8'),c);c.calls=calls;return c;}
const ok=data=>({json:{code:0,message:'ok',data}});
(async()=>{
 const c=load(()=>ok({}));
 // Crypto primitives against published vectors (RFC 1321, RFC 2202).
 assert.equal(c.mbHex(c.mbMd5(c.mbUtf8('abc'))),'900150983cd24fb0d6963f7d28e17f72');
 assert.equal(c.mbHex(c.mbMd5([])),'d41d8cd98f00b204e9800998ecf8427e');
 assert.equal(c.mbHex(c.mbHmacMd5(new Array(16).fill(11),c.mbUtf8('Hi There'))),'9294727a3638bb1c13f48ef8158bfc9d');
 assert.equal(c.mbBase64(c.mbBase64Bytes('aGVsbG8=')),'aGVsbG8=');
 assert.equal(c.mbCanonicalUrl('https://x.example/a/b?z=2&a=1&m=x%20y'),'/a/b?a=1&m=x y&z=2');
 assert.match(c.mbSignature('GET','application/json','application/json','https://x.example/p?a=1',null,1700000000000),/^1700000000000\|2\|[A-Za-z0-9+/]{22}==$/);
 assert.equal(c.mbClientToken(1234),'1234,'+c.mbHex(c.mbMd5(c.mbUtf8('4321'))));

 // Playback: guest token, original plus dubs, website path fallback, headers and captions.
 const ep='https://api3.aoneroom.com/wefeed-mobile-bff/subject-api/get?subjectId=100#mb='+encodeURIComponent(JSON.stringify({se:1,ep:2}));
 const p=load(u=>{
  if(u.includes('/tab/ranking-list'))return {json:{code:0,data:{items:[]}},headers:{'x-user':JSON.stringify({token:'guest'})}};
  if(u.includes('subject-api/get?subjectId=100'))return ok({subjectId:'100',detailUrl:'https://movie-box.co/detail/show-abc',dubs:[{subjectId:'100',lanName:'Original Audio',lanCode:'ko'},{subjectId:'200',lanName:'Hindi dub',lanCode:'hi'},{subjectId:'300',lanName:'ptbr dub',lanCode:'ptbr'}]});
  if(u.includes('subject-api/get?subjectId=200'))return ok({subjectId:'200',detailUrl:''});
  if(u.includes('subject-api/get?subjectId=300'))return ok({subjectId:'300',detailUrl:''});
  if(u.includes('h5api-bff/detail?subjectId=200'))return ok({subject:{detailPath:'show-hindi'}});
  if(u.includes('h5api-bff/detail?subjectId=300'))return {json:{code:404,message:'subject not found'}};
  if(u.includes('subject/play?subjectId=100'))return ok({streams:[{id:'s1',format:'MP4',url:'https://cdn.example/a.mp4?sign=1',resolutions:'720'},{id:'s2',format:'MP4',url:'https://cdn.example/b.mp4',resolutions:'1080',signCookie:'k=v'}]});
  if(u.includes('subject/play?subjectId=200'))return ok({streams:[{id:'s3',format:'MP4',url:'https://cdn.example/c.mp4',resolutions:'480'},{id:'s4',url:'https://cdn.example/locked.mp4',resolutions:'1080',vipLocked:true}]});
  if(u.includes('subject/caption'))return ok({captions:[{lan:'en',lanName:'English',url:'https://sub.example/en.srt'},{lan:'en',url:'javascript:bad'}]});
  throw Error('unexpected '+u);
 });
 const out=await p.getVideoSources(ep);
 assert.deepEqual([...out.map(x=>x.label)],['MovieBox · Original (Korean) · 1080p','MovieBox · Original (Korean) · 720p','MovieBox · Hindi · 480p']);
 assert.equal(out[0].headers.Referer,'https://movie-box.co/');assert.equal(out[0].headers.Cookie,'k=v');assert.equal(out[1].headers.Cookie,undefined);
 assert.equal(out[0].audioLang,'ko');assert.equal(out[2].audioLang,'hi');assert.equal(out[0].container,'mp4');
 assert.equal(out[0].subtitles.length,1);assert.equal(out[0].subtitles[0].format,'srt');
 assert(p.calls.some(x=>x.u.includes('subject/play?subjectId=100&se=1&ep=2&detailPath=show-abc')));
 assert(p.calls.filter(x=>x.u.includes('aoneroom')&&!x.u.includes('ranking')).every(x=>x.o.headers.Authorization==='Bearer guest'));
 assert(p.calls.filter(x=>x.u.includes('aoneroom')).every(x=>/^\d+\|2\|/.test(x.o.headers['x-tr-signature'])));

 // "Original only" skips dub lookups; an empty title reports a clear error.
 const only=load((u=>{if(u.includes('/tab/ranking-list'))return {json:{code:0,data:{}},headers:{'x-user':'{"token":"t"}'}};if(u.includes('subject-api/get'))return ok({detailUrl:'https://movie-box.co/detail/x',dubs:[{subjectId:'9',lanName:'Hindi dub'}]});if(u.includes('subject/play'))return ok({streams:[]});return ok({});}),{dubs:'original'});
 await assert.rejects(()=>only.getVideoSources(ep),/no playable version.*Original and dubbed/);
 assert(!only.calls.some(x=>x.u.includes('subjectId=9')));
 await assert.rejects(()=>only.getVideoSources(ep.split('#')[0]),/refresh the episode list/);

 // Expired guest token is renewed once.
 let refused=false;const renew=load(u=>{if(u.includes('/tab/ranking-list'))return {json:{code:0,data:{items:[]}},headers:{'x-user':JSON.stringify({token:refused?'new':'old'})}};
  if(u.includes('search/v2')){if(!refused){refused=true;return {status:441,json:{code:441,message:'miss token'}};}return ok({results:[{subjects:[{subjectId:'5',title:'Demo [Hindi]',subjectType:2,cover:{url:'https://img.example/p.jpg'}}]}]});}throw Error(u);});
 const found=await renew.search('demo',1);assert.equal(found[0].title,'Demo');assert.equal(found[0].tmdbIsTv,true);
 assert.equal(renew.calls.filter(x=>x.u.includes('search/v2')).at(-1).o.headers.Authorization,'Bearer new');
 console.log('PASS: MovieBox signing, guest token renewal, dubbed audio, website playback, path fallback, captions and settings.');
})().catch(e=>{console.error(e);process.exitCode=1;});
