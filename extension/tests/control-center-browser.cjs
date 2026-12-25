const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const puppeteer = require('puppeteer');
(async () => {
  let list = '||ads.example^\n||ads.example^\n||tracker.example^\n127.0.0.1##.sponsor';
  const server = http.createServer((req,res)=>{
    if (req.url === '/list') return res.end(list);
    res.setHeader('Content-Type','text/html');
    res.end('<!doctype html><body><p class="sponsor">Test</p><div id="onetrust-banner-sdk"><button id="onetrust-reject-all-handler" onclick="this.remove()">Reject all</button></div><button id="other">Accept</button>');
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const root = 'http://127.0.0.1:' + server.address().port;
  const output = fs.mkdtempSync(path.join(os.tmpdir(),'morph-control-'));
  let b;
  try {
    b = await puppeteer.launch({headless:true,executablePath:process.env.CHROME_PATH,enableExtensions:[path.resolve(__dirname,'..')]});
    const worker = await b.waitForTarget(t=>t.type()==='service_worker');
    const origin = 'chrome-extension://' + new URL(worker.url()).host;
    const fixture = await b.newPage(), settings = await b.newPage(), popup = await b.newPage();
    const errors=[];
    for(const p of [fixture,settings,popup]) {
      p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
      p.setDefaultTimeout(7000);
    }
    await fixture.goto(root+'/page?utm_source=test');
    await settings.setViewport({width:1280,height:880});
    await settings.goto(origin+'/advanced-settings.html#section-updates');
    const click = id => settings.$eval(id,e=>e.click());
    const send = (type,data) => settings.evaluate((type,data)=>chrome.runtime.sendMessage({type,data}),type,data);
    await click('#lists-open');
    await settings.waitForSelector('#customFilterUrlInput',{visible:true});
    const add = await send('add-filter-subscription',{url:root+'/list'});
    assert.ok(add.success,JSON.stringify(add));
    assert.equal(add.subscription.duplicates,1);
    await fixture.waitForFunction(()=>getComputedStyle(document.querySelector('.sponsor')).display==='none');
    await click('#reject-cookies');
    await fixture.waitForFunction(()=>!document.querySelector('#onetrust-reject-all-handler'));
    assert.ok(await fixture.$('#other'));
    await settings.select('#list-hours','6');
    await settings.waitForFunction(async()=> (await chrome.alarms.get('refreshFilterLists'))?.periodInMinutes===360);
    list='<html>maintenance</html>';
    assert.equal((await send('refresh-filter-lists')).failed.length,1);
    assert.ok(await settings.evaluate(async()=> (await chrome.declarativeNetRequest.getDynamicRules()).some(r=>r.condition.requestDomains?.includes('ads.example'))));
    list='||replacement.example^';
    assert.equal((await send('refresh-filter-lists')).updated,1);
    await fixture.waitForFunction(()=>getComputedStyle(document.querySelector('.sponsor')).display!=='none');
    await settings.select('#list-hours','0');
    await settings.waitForFunction(async()=> !(await chrome.alarms.get('refreshFilterLists')));
    console.log('PASS: subscriptions, scheduling, retention on failed download, live cosmetics and cookie rejection');
    await settings.bringToFront();
    const background=await worker.worker();
    await background.evaluate(()=>{
      const original=self.fetch;
      let fail=true;
      self.fetch=async (input,options)=>{
        const url=String(input);
        const item=MorphAgentAdBlock.PRESET_SUBSCRIPTIONS.find(p=>p.url===url);
        if(!item) return original(input,options);
        if(item.id==='oisd-small' && fail){
          fail=false;
          return new Response(null,{status:503});
        }
        const response=new Response('||'+item.id+'.example^\n/invalid(?=lookahead)/');
        Object.defineProperty(response,'url',{value:url});
        return response;
      };
    });
    await settings.$eval('#customFilterRulesTextarea',el=>el.value='||draft.example^');
    await click('#subscribe-all');
    await settings.waitForFunction(()=>!document.querySelector('#subscribe-all').hasAttribute('aria-busy'),{polling:100});
    assert.match(await settings.$eval('#subscription-status',e=>e.textContent),/503/);
    assert.match(await settings.$eval('#subscription-status',e=>e.textContent),/OISD/);
    assert.equal(await settings.$eval('#customFilterRulesTextarea',e=>e.value),'||draft.example^');
    await click('#subscribe-all');
    await settings.waitForFunction(()=>document.querySelector('#subscribe-all').textContent==='All subscribed');
    assert.ok(await settings.$eval('#subscribe-all',e=>e.disabled));
    assert.ok(await settings.evaluate(async()=>{
      const {filterSubscriptions:subs}=await chrome.storage.local.get('filterSubscriptions');
      const rules=await chrome.declarativeNetRequest.getDynamicRules();
      return subs.length===MorphAgentAdBlock.PRESET_SUBSCRIPTIONS.length+1 &&
        subs.some(s=>s.url==='https://small.oisd.nl/') &&
        rules.some(r=>r.condition.requestDomains?.includes('ubo-privacy.example'));
    }));
    console.log('PASS: subscribe all, partial failure, retry, unsupported regex filtering and draft retention');
    await fixture.bringToFront();
    await popup.setViewport({width:400,height:600});
    await popup.goto(origin+'/popup.html');
    await popup.waitForFunction(()=>!document.querySelector('#site-profile').disabled,{polling:100});
    await popup.select('#site-profile','strict');
    await popup.waitForFunction(()=>document.querySelector('[data-matrix-key="block3pFrames"]').getAttribute('aria-pressed')==='true',{polling:100});
    await popup.$eval('#pause-filters',e=>e.click());
    await popup.waitForFunction(()=>document.querySelector('#pause-filters').textContent==='End pause',{polling:100});
    await popup.select('#jump','shield');
    await popup.screenshot({path:path.join(output,'shield.png')});
    await popup.$eval('#pause-filters',e=>e.click());
    await popup.waitForFunction(()=>document.querySelector('#pause-filters').textContent==='Pause 10 min',{polling:100});
    await settings.bringToFront();
    await click('[data-target="section-inspector"]');
    await settings.waitForFunction(()=>document.getElementById('inspect-tabs').options.length);
    await click('#inspect-run');
    await settings.waitForFunction(()=>!document.getElementById('inspect-report').hidden);
    await settings.type('#inspect-url','https://replacement.example/file.js');
    await click('#inspect-test');
    await settings.waitForFunction(()=>document.querySelector('#inspect-match').textContent);
    assert.match(await settings.$eval('#inspect-match',e=>e.textContent),/410000/);
    await settings.screenshot({path:path.join(output,'inspector.png')});
    await click('#find-setting');
    await settings.type('#find-query','encrypted backup');
    await settings.keyboard.press('Enter');
    await settings.waitForSelector('#section-import-export.active-section');
    for (const width of [1280,390,320]) {
      await settings.setViewport({width,height:840});
      const issues = await settings.evaluate(()=>[...document.querySelectorAll('[data-target^="section-"].sidebar-link')].filter(el=>{
        el.click();
        const m=document.querySelector('main');
        return m.scrollWidth > m.clientWidth+1;
      }).map(el=>el.dataset.target));
      assert.deepEqual(issues,[],String(width)+' overflow: '+issues);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS: popup profiles, temporary pause, inspector, settings search, mobile layout',output);
  } finally { await b?.close();server.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
