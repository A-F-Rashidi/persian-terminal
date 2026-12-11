const {test}=require('node:test');
const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync(require.resolve('../media/view.js'),'utf8');
test('confirm only on current tab; fade success without hiding later errors',()=>{
 const nodes={},timers=new Map(),sent=[];
 const $=id=>nodes[id]??={classList:{remove(){},add(){}},setAttribute(){},showModal(){this.open=true},close(){this.open=false},addEventListener(_,fn){this.click=fn}};
 const scope={$,resultTimer:undefined,activeTab:1,busy:false,checkingShell:false,tabName:'A',send:(...args)=>sent.push(args),setTimeout:(fn,t)=>{timers.set(t,fn);return t},clearTimeout:t=>timers.delete(t)};
 require('node:vm').runInNewContext(source.slice(source.indexOf('function showShellTools'),source.indexOf("  $('settings-toggle').addEventListener")),scope);
 $('shell-check').click();$('reset-no').click();assert.equal(sent.length,0);
 $('shell-check').click();scope.activeTab=2;$('reset-yes').click();assert.equal(sent.length,0);
 $('shell-check').click();$('reset-yes').click();assert.equal(sent[0][1].confirmed,true);
 scope.showShellTools('ok',true);timers.get(3000)();timers.get(180)();assert.equal($('shell-result').textContent,'');
 timers.clear();scope.showShellTools('ok',true);scope.showShellTools('error');assert.equal(timers.size,0);assert.equal($('shell-result').textContent,'error');
});
