const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
function load(file,handler){const calls=[],c={__SOURCE_ID:'installed-provider-id',__settings:{},fetch:async(u,o)=>{calls.push({u,o});const body=await handler(u,o);return {status:200,body:typeof body==='string'?body:JSON.stringify(body)};}};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),c);c.calls=calls;c.save=x=>{c.__settings[c.__SOURCE_ID]=x;};return c;}
async function main(){
for(const entry of require('../index.json').sources){const c=load(entry.file,()=>''),keys=new Set();for(const s of c.getSettings()){assert(!keys.has(s.key));keys.add(s.key);assert(s.label);assert(['enum','multiEnum','bool','text'].includes(s.type));if(s.options){assert(s.options.length);if(s.type==='enum')assert(s.options.some(x=>x.value===s.default));}assert.notEqual(c.setting(s.key),undefined);}if(!keys.has('timeout'))continue;c.save({timeout:'garbage'});assert.equal(c.setting('timeout'),'12000');c.save({timeout:'8000'});assert.equal(c.setting('timeout'),'8000');}
const a=load('serenity-anikoto.js',u=>{
  if(u.includes('/ajax/server/list'))return {result:'<div class="type"><label>Sub</label><li data-link-id="sub">HD-1</li></div><div class="type"><label>Dub</label><li data-link-id="dub">HD-1</li></div>'};
  if(u.includes('/ajax/server?'))return {result:{url:'https://video.example/'+(u.includes('get=dub')?'dub':'sub')+'.m3u8'}};
  return '';
});
const ep='https://anikototv.to/demo#zangetsu='+encodeURIComponent(JSON.stringify({ids:'sub,dub',epurl:'/demo/ep-1'}));
a.save({audio:'dub',timeout:'8000',subtitles:false});let out=await a.getVideoSources(ep);assert.equal(out.length,1);assert.equal(out[0].kind,'dub');assert(!a.calls.some(x=>x.u.includes('get=sub')));assert(a.calls.filter(x=>x.u.includes('/ajax/')).every(x=>x.o.timeoutMs===8000));
assert.equal(a.stream('https://video.example/test.m3u8',{name:'HD',kind:'sub'},'https://video.example/',[{kind:'captions',file:'/en.vtt'}]).subtitles.length,0);
a.save({audio:'sub',subtitles:true,homeOrder:'latest'});out=await a.getVideoSources(ep);assert.equal(out[0].kind,'sub');assert.equal(a.homeOrder([{title:'Popular'},{title:'Latest'}])[0].title,'Latest');assert.equal(a.stream('https://video.example/test.m3u8',{name:'HD',kind:'sub'},'https://video.example/',[{kind:'captions',file:'/en.vtt'}]).subtitles.length,1);
assert.equal(a.languageCode('English'),'en');assert.equal(a.languageCode('jpn'),'ja');assert.equal(a.languageCode('unknown'),null);
assert.equal(a.playlistLanguages('#EXTM3U\n#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="a",NAME="English",LANGUAGE="en"')[0],'en');
a.save({audioLanguage:'ja'});assert.equal((await a.audioMetadata([{url:'https://example.com/a.mp4',container:'mp4',label:'Test'}]))[0].audioLang,'ja');
a.save({audioLanguage:'auto'});assert.equal((await a.audioMetadata([{url:'https://example.com/a.mp4',container:'mp4',label:'Test'}]))[0].audioLang,null);
console.log('PASS: settings schema, runtime source ID, live setting changes, audio filtering, timeout, captions and home order.');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
