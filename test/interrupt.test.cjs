const {test}=require('node:test');
const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync(require.resolve('../media/view.js'),'utf8');
test('Ctrl+C works with Persian and English layouts and respects copy',()=>{
 const sent=[], input={selectionStart:0,selectionEnd:0};
 let handler;
 const document={activeElement:input,addEventListener:(_,fn)=>handler=fn};
 require('node:vm').runInNewContext(source.slice(source.lastIndexOf("document.addEventListener('keydown'"),source.indexOf("send('ready')")),{resetDialog:{open:false},document,input,window:{getSelection:()=>''},busy:true,send:m=>sent.push(m)});
 const press=key=>handler({key,code:'KeyC',ctrlKey:true,preventDefault(){},stopPropagation(){}});
 press('ز');press('c');input.selectionEnd=1;press('c');
 assert.deepEqual(sent,['stop','stop']);
});
