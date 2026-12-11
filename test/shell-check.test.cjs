const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createHost}=require('./host.cjs');
for(const scenario of ['disabled','default','workspace','error','cancel','busy','restore-error']){
 test('shell test: '+scenario,async()=>{
 delete require.cache[require.resolve('../out/native-session')];
 const h=createHost();
 try{
 h.settings.sessionBackend='native'; h.settings.shell='bash';
 await h.provider.receive({type:'newTab'});
 const tab=h.provider.active; tab.checked=true;
 let value=['disabled','restore-error'].includes(scenario)?false:scenario==='default'?undefined:true;
 const initial=value, writes=[];
 h.mock.ConfigurationTarget.Workspace=2;
 h.mock.workspace.getConfiguration=()=>({
   inspect:()=>scenario==='workspace'?{workspaceValue:value}:{globalValue:value},
   get:(k,d)=>k.startsWith('terminal.')?value??true:h.settings[k]??d,
   update:async(k,v,t)=>{assert.equal(t,scenario==='workspace'?2:1);writes.push(v);value=v;}
 });
 assert.ok(h.view.webview.html.includes('>'+require('../package.json').version+'</span>'));
 h.mock.window.createTerminal=()=>{
   if(scenario==='error')throw Error('Missing shell executable');
   if(scenario==='restore-error'){value=true;h.mock.workspace.getConfiguration=()=>({get:(k,d)=>d,inspect:()=>({globalValue:true}),update:async()=>{throw Error('locked')}});}
   return {shellIntegration:{},dispose(){}};
 };
 h.mock.window.onDidEndTerminalShellExecution=h.mock.window.onDidCloseTerminal=()=>({dispose(){}});
 tab.preparing=scenario==='busy';
 await h.provider.receive({type:'checkShell',tabId:tab.key,confirmed:scenario!=='cancel'});
 const end=h.sent.find(e=>e.type==='shellCheck'&&!e.pending);
 if(['busy','cancel'].includes(scenario)){assert.equal(writes.length,0);assert.equal(end,undefined);return;}
 assert.equal(end.tabId,tab.key);
 assert.equal(h.sent.find(e=>e.type==='shellCheck'&&e.pending).tabId,tab.key);
 assert.equal(end.success,!['error','restore-error'].includes(scenario));
 if(scenario==='restore-error'){assert.match(end.text,/locked/);return;}
 assert.equal(value,initial);
 assert.match(end.text,scenario==='error'?/Missing shell executable/:/برقرار شد/);
 assert.equal(tab.preparing,false);
 }finally{h.dispose();}
 });
}
