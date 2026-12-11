const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createHost}=require('./host.cjs');
test('panel and shell start before interpreter selection finishes; shell probe reused',async()=>{
 const h=createHost(), shells=require('../out/shells'), original=shells.probeShell;
 let opened=false,count=0;
 try {
 const uri=h.mock.Uri.file(h.root+'/example.py');
 uri.scheme='file';
 h.mock.workspace.openTextDocument=async()=>({uri,languageId:'python',isDirty:false});
 h.mock.workspace.getWorkspaceFolder=()=>({uri:h.mock.Uri.file(h.root)});
 h.mock.commands.executeCommand=async id=>{if(id==='persianTerminal.open')opened=true;};
 shells.probeShell=async spec=>{count++;return spec;};
 h.mock.extensions={getExtension:()=>({activate:async()=>{
   await new Promise(resolve=>setTimeout(resolve,60));
   assert.equal(opened,true);assert.equal(count,1);
   return {settings:{getExecutionDetails:async()=>({execCommand:['python3']})}};
 }})};
 h.provider.executeRun=async(_,tab)=>h.provider.ensureAvailable(tab);
 await h.provider.runPythonFile(uri);
 assert.equal(count,1);
 }finally{shells.probeShell=original;h.dispose();}
});
for(const [language,ext,exe] of [['python','py','python3'],['javascript','js','node'],['go','go','go'],['php','php','php'],['ruby','rb','ruby'],['java','java','java']]){
 test(language+' prepares shell while panel opens and uses one probe',async()=>{
  const h=createHost(), shells=require('../out/shells'), original=shells.probeShell;
  let probes=0, launched=false, overlap=false;
  try{
   const uri=h.mock.Uri.file(h.root+'/test.'+ext);uri.scheme='file';
   h.settings.pythonPath='python3';
   h.mock.workspace.openTextDocument=async()=>({uri,languageId:language,isDirty:false});
   h.mock.workspace.getWorkspaceFolder=()=>undefined;
   h.mock.commands.executeCommand=async id=>{
    if(id==='persianTerminal.open'){await Promise.resolve();overlap=probes===1;}
   };
   shells.probeShell=async spec=>{probes++;return spec;};
   h.provider.executeRun=async(_,tab,title,cwd,program)=>{
    await h.provider.ensureAvailable(tab);
    assert.equal(program.executable,exe);
    assert.equal(program.args.at(-1),uri.fsPath);
    launched=true;
   };
   await h.provider.runPythonFile(uri,true);
   assert.ok(launched && overlap);assert.equal(probes,1);
  }finally{shells.probeShell=original;h.dispose();}
 });
}
