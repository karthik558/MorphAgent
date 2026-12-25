import test from 'node:test';
import assert from 'node:assert/strict';
import engine from '../js/adblock-rules.js';
import {compileList,selectRules} from '../js/filter-lists.mjs';
import {encryptSettings,decryptSettings} from '../js/backup.mjs';
import {cleanLink,retainedEvents} from '../js/site-data.mjs';

test('domain packing preserves exceptions, resource types and initiator restrictions',()=>{
  const result = compileList([
    '||ads.example^','||ads.example^','||banner.example^','||video.example^$media',
    '@@||ok.example^','||target.example^$domain=news.example','||broad.example^$unknown',
    'site.example##.ad-box','site.example##+js(set-constant,a,b)'
  ].join('\n'),engine.compileFilterRules);
  const {dnrRules:rules} = result.cache;
  assert.equal(result.stats.grouped,1);
  assert.equal(result.stats.duplicates,1);
  assert.equal(result.stats.skipped,2);
  assert.equal(rules[0].action.type,'allow');
  assert.deepEqual(rules.find(r=>r.condition.requestDomains?.length===2).condition.requestDomains,['ads.example','banner.example']);
  assert.deepEqual(rules.find(r=>r.condition.requestDomains?.includes('video.example')).condition.resourceTypes,['media']);
  assert.deepEqual(rules.find(r=>r.condition.initiatorDomains).condition.initiatorDomains,['news.example']);
  assert.ok(engine.cosmeticSelectors({activeCosmeticLists:[result.cache]},'site.example').includes('.ad-box'));
  assert.ok(!engine.cosmeticSelectors({activeCosmeticLists:[result.cache]},'other.example').includes('.ad-box'));
  assert.throws(()=>compileList('<html>error',engine.compileFilterRules));
  assert.throws(()=>compileList('! empty list',engine.compileFilterRules));
});
test('fair scheduling favors exceptions, removes duplicates and ignores paused lists',()=>{
  const list = text=>engine.compileFilterRules(text);
  const cache = {a:list('a1\na2\na3'), b:list('b1\na1\n@@b2'), c:list('c1')};
  const selected = selectRules([{id:'a'},{id:'b'},{id:'c',enabled:false}],cache,3);
  assert.deepEqual(selected.rules.map(r=>r.condition.urlFilter),['b2','a1','b1']);
  assert.equal(selected.duplicates,1);
  assert.equal(selected.overLimit,2);
});
test('URL cleaning preserves encoded values, repeated fields and fragments',()=>{
  assert.equal(cleanLink('https://shop.example/?utm_ref=1&q=a%20b&q=c&gclid=3#here',engine.TRACKING_URL_PARAMS),'https://shop.example/?q=a%20b&q=c#here');
  assert.throws(()=>cleanLink('javascript:void(0)',[]));
});
test('activity retention clears disabled history and respects expiry and count',()=>{
  const entries = [{timestamp:100000000},{timestamp:1}];
  assert.deepEqual(retainedEvents(entries,1,100000000),entries.slice(0,1));
  assert.deepEqual(retainedEvents(entries,-1),[]);
  assert.equal(retainedEvents(Array(600).fill(entries[0]),0).length,500);
});
test('encrypted settings round-trip and reject incorrect passwords and changed files',async()=>{
  const data = {globalSettings:{theme:'dark'}}, password='test backup phrase';
  const file = await encryptSettings(data,password);
  assert.deepEqual(await decryptSettings(file,password),data);
  await assert.rejects(decryptSettings(file,'wrong password'));
  await assert.rejects(decryptSettings(new Blob([file,'x']),password));
  await assert.rejects(encryptSettings(data,'short'));
});

test('invalid responses and unsupported domain constraints cannot become universal filters',()=>{
  for (const text of ['service unavailable','<p>Oops.</p>','{"error":"server.example"}',
    'example.*##.advert','||ads.example^$domain=ok.example|~bad.*']) {
    assert.throws(()=>compileList(text,engine.compileFilterRules));
  }
});

test('failed rule installation restores the previous subscription and rebuilds',async()=>{
  const {filterManager} = await import('../js/filter-lists.mjs');
  const state = {filterSubscriptions:[{id:'one',enabled:true}],subscriptionCompiledCache:{one:{dnrRules:[]}}};
  const original = structuredClone(state);
  const event = {addListener(){}};
  const api = {runtime:{onInstalled:event,onStartup:event},alarms:{onAlarm:event},
    storage:{onChanged:event,local:{get:async()=>structuredClone(state),set:async data=>Object.assign(state,data)}}};
  const changes = [];
  const manager = filterManager(api,async()=>{
    changes.push(state.filterSubscriptions.length);
    if (!state.filterSubscriptions.length) throw Error('installation failed');
  },engine.compileFilterRules);
  await assert.rejects(manager.change('remove',{id:'one'}),/installation failed/);
  assert.deepEqual(changes,[0,1]);
  assert.deepEqual(state,original);
});

test('cookie cleanup excludes shared, partitioned, child and shadowed cookies',async()=>{
  const {hostCookies,removeCookie} = await import('../js/site-data.mjs');
  const cookie = {domain:'shop.example',hostOnly:true,name:'item',path:'/',secure:true,storeId:'2'};
  const others = [{...cookie,hostOnly:false},{...cookie,partitionKey:{topLevelSite:'https://example'}},
    {...cookie,domain:'child.shop.example'}];
  const removed = [];
  const api = {cookies:{getAll:async()=>[cookie,...others],get:async()=>others[0],remove:async item=>removed.push(item)}};
  assert.deepEqual(await hostCookies(api,cookie.domain,'2'),[cookie]);
  await assert.rejects(removeCookie(api,cookie));
  assert.equal(removed.length,0);
  api.cookies.get=async()=>cookie;
  await removeCookie(api,cookie);
  assert.deepEqual(removed,[{url:'https://shop.example/',name:'item',storeId:'2'}]);
});

test('project feed validates entire lists and normalizes duplicate domain names',async()=>{
  const {projectDomains}=await import('../js/project-feed.mjs');
  const {readFileSync}=await import('node:fs');
  const feed=readFileSync(new URL('../../filters/morphagent.txt',import.meta.url),'utf8');
  assert.ok(projectDomains(feed).length);
  const header='! MorphAgent domains v1\n';
  assert.deepEqual(projectDomains(header+'Ad.example\r\nad.example\n! skipped'),['ad.example']);
  for(const item of ['','*','com','-ads.example','host.example/path','one.example\n@@||two.example^','127.0.0.1','site.example##.ads']) {
    assert.throws(()=>projectDomains(header+item));
  }
  assert.throws(()=>projectDomains('ads.example'));
});

test('bundled and OTA snapshots use distinct hostnames and stay within quotas',async()=>{
  const {readFileSync}=await import('node:fs');
  const {projectDomains}=await import('../js/project-feed.mjs');
  const read=file=>readFileSync(new URL(file,import.meta.url),'utf8');
  const counts=JSON.parse(read('../rules/counts.json'));
  const seen=new Set();
  for(const group of ['ads','trackers','miners']){
    const rules=JSON.parse(read('../rules/'+group+'.json'));
    assert.equal(rules.length,counts[group]);
    for(const rule of rules){
      const host=rule.condition.urlFilter.slice(2,-1);
      assert.ok(!seen.has(host),host);
      seen.add(host);
    }
  }
  assert.equal(seen.size,counts.total);
  assert.ok(counts.total<=30000);
  const feed=read('../../filters/morphagent.txt');
  const generated=feed.split('! BEGIN GENERATED DOMAINS')[1].split('! END GENERATED DOMAINS')[0];
  const domains=projectDomains('! MorphAgent domains v1\n'+generated);
  for(const host of domains) assert.ok(!seen.has(host),host);
  assert.ok(domains.length>=10000 && domains.length<=48000);
});

test('browser regex validation retains supported rules and counts rejected expressions', async()=>{
  const {checkRegexRules}=await import('../js/filter-lists.mjs');
  const result=compileList('||ads.example^\n/first/$match-case\n/bad(?=pattern)/\n/third/',engine.compileFilterRules);
  const dnr={async isRegexSupported({regex,isCaseSensitive}){
    if(regex==='third') throw Error('unsupported');
    return {isSupported:regex==='first' && isCaseSensitive};
  }};
  await checkRegexRules(result,dnr);
  assert.equal(result.stats.network,2);
  assert.equal(result.stats.skipped,2);
  assert.ok(result.cache.dnrRules.some(r=>r.condition.regexFilter==='first'));
  await assert.rejects(checkRegexRules(compileList('/unsupported/',engine.compileFilterRules),{}));
  assert.throws(()=>compileList('||*invalid.example^',engine.compileFilterRules));
});

test('subscribe all preserves paused and existing lists, retries failures and applies once',async t=>{
  const {filterManager,unpackLists}=await import('../js/filter-lists.mjs');
  const preset=id=>({id,name:id,url:'https://'+id+'.example/list'});
  const presets=['one','paused','new','broken'].map(preset);
  const state={filterSubscriptions:[presets[0],{...presets[1],enabled:false}],
    subscriptionCompiledCache:{one:{...engine.compileFilterRules('||old.example^'),url:presets[0].url}}};
  const event={addListener(){}};
  const api={runtime:{onInstalled:event,onStartup:event},alarms:{onAlarm:event},
    storage:{onChanged:event,local:{get:async()=>structuredClone(state),set:async data=>Object.assign(state,data)}}};
  let reject=true,applied=0;
  const urls=[];
  t.mock.method(globalThis,'fetch',async url=>{
    urls.push(url.href);
    if(reject && url.hostname==='broken.example') return new Response(null,{status:503});
    const response=new Response('||'+url.hostname+'^');
    Object.defineProperty(response,'url',{value:url.href});
    return response;
  });
  const manager=filterManager(api,async()=>{applied++},engine.compileFilterRules);
  const first=manager.subscribeAll(presets);
  assert.equal(first,manager.subscribeAll(presets));
  const report=await first;
  assert.equal(report.added,1);
  assert.equal(report.skipped,2);
  assert.match(report.failed[0],/broken.*503/);
  assert.equal(applied,1);
  assert.equal(state.filterSubscriptions[1].enabled,false);
  assert.ok(state.subscriptionCompiledCache.new.gzip);
  const unpacked=await unpackLists(state.subscriptionCompiledCache,state.filterSubscriptions);
  assert.equal(unpacked.one.dnrRules[0].condition.urlFilter,'||old.example^');
  assert.equal(unpacked.new.dnrRules[0].condition.requestDomains[0],'new.example');
  reject=false;
  assert.equal((await manager.subscribeAll(presets)).added,1);
  assert.equal((await manager.subscribeAll(presets)).added,0);
  assert.deepEqual(urls,[presets[2].url,presets[3].url,presets[3].url]);
  assert.equal(applied,2);
  const result=await manager.change('add',{url:'https://small.oisd.nl/adblock'});
  assert.equal(result.subscription.url,'https://small.oisd.nl/');
  assert.equal(urls.at(-1),'https://small.oisd.nl/');
  while(state.filterSubscriptions.length<25) state.filterSubscriptions.push(preset('extra-'+state.filterSubscriptions.length));
  const full=await manager.subscribeAll([preset('overflow')]);
  assert.match(full.failed[0],/Remove a list/);
  assert.equal(urls.at(-1),'https://small.oisd.nl/');
});
