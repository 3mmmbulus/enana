'use strict';
// Unprivileged supervisor. It never launches a privileged command or a TUN core.
const fs=require('node:fs'),path=require('node:path'),net=require('node:net'),crypto=require('node:crypto');
const {spawn,execFileSync}=require('node:child_process');
const {atomic,settings,state,probe,requestSize}=require('./helper.js');
function workerLog(home,event,error){
  // A scheduled task has no visible console. Keep startup failures on disk,
  // including failures before the HTTP/Bash bridge has opened api.log.
  const file=path.join(home,'worker.log');
  try{
    if(fs.existsSync(file)&&fs.statSync(file).size>1048576)fs.renameSync(file,file+'.previous');
    const raw=error?.name==='SyntaxError'?'Invalid JSON configuration; run enana doctor':error?.message;
    const message=raw?.replace(/https?:\/\/[^\s]+/g,'[URL redacted]').replace(/(password|token|secret|authorization|cookie)([=: ]+)\S+/gi,'$1$2[redacted]').replace(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g,'[token redacted]').slice(0,1000);
    fs.appendFileSync(file,JSON.stringify({at:new Date().toISOString(),event,...(error?{error:message,code:error.code||error.name}: {})})+'\n',{mode:0o600});
  }catch(_){} // Preserve the original startup error when storage also fails.
}
function logStamp(date){
  const d=date||new Date(),p=n=>String(n).padStart(2,'0');
  return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds());
}
function requestLine(buffer){
  const end=buffer.indexOf('\r\n');if(end<0)return null;
  const m=/^(GET|HEAD|POST|PUT|PATCH|DELETE|OPTIONS) (\S+) HTTP\/1\.[01]$/.exec(buffer.subarray(0,end).toString('latin1'));
  if(!m)return null;const raw=m[2],q=raw.indexOf('?'),path=q<0?raw:raw.slice(0,q);
  return {method:m[1],path:path.slice(0,200)};
}
function isJobCmd(cmd){return /(?:^|[\s"'\\])_job(?:\s|$)/.test(String(cmd||''));}
function isApiCmd(cmd){return String(cmd||'').includes('api.sh');}
function isUserCli(cmd){
  const c=String(cmd||'');
  if(isApiCmd(c)||isJobCmd(c))return false;
  // tick / maintain are worker-owned bashes, not the interactive console.
  if(/(?:^|[\s"'\\])enana(?:[\s"']+)(?:tick|maintain)(?:[\s"']|$)/.test(c))return false;
  return /(?:^|[\s"'\\])enana(?:[\s"']|$)/.test(c);
}
function normWin(p){return String(p||'').replace(/\//g,'\\').toLowerCase();}
function underRuntime(exe,prefix){const pre=normWin(prefix).replace(/\\+$/,'');return normWin(exe).startsWith(pre+'\\');}
// Descendants of a spawned bash. spareJobs keeps a detached `enana _job` (and its children) when the HTTP bash exits normally.
function selectKillPids(procs,rootPid,spareJobs){
  const byParent=new Map();
  for(const p of procs){const ppid=Number(p.ppid);if(!byParent.has(ppid))byParent.set(ppid,[]);byParent.get(ppid).push(p);}
  const kill=[],seen=new Set();const stack=[...(byParent.get(Number(rootPid))||[])];
  while(stack.length){
    const p=stack.pop();const pid=Number(p.pid);if(seen.has(pid))continue;seen.add(pid);
    if(spareJobs&&isJobCmd(p.cmd))continue;
    kill.push(pid);
    for(const child of byParent.get(pid)||[])stack.push(child);
  }
  return kill;
}
// Helper shutdown. Kills api.sh / _job Git Bash under this install, including usr\bin\bash.exe orphans whose parent already exited.
// A user console (`enana restart`) is not selected, even when its parent pid is absent from the snapshot.
function selectShutdownPids(procs,opts){
  const alive=new Set(procs.map(p=>Number(p.pid))),selected=new Set();
  for(const p of procs){
    if(!underRuntime(p.exe,opts.runtimePrefix))continue;
    const cmd=String(p.cmd||''),exe=normWin(p.exe);
    const tracked=isApiCmd(cmd)||isJobCmd(cmd);
    const workerChild=Number(p.ppid)===Number(opts.workerPid);
    const parentAlive=alive.has(Number(p.ppid));
    const orphanBash=!parentAlive&&exe.endsWith('\\bash.exe')&&!isUserCli(cmd);
    if(tracked||workerChild||orphanBash)selected.add(Number(p.pid));
  }
  let grew=true;
  while(grew){
    grew=false;
    for(const p of procs){
      const pid=Number(p.pid);
      if(selected.has(pid)||!selected.has(Number(p.ppid))||!underRuntime(p.exe,opts.runtimePrefix))continue;
      selected.add(pid);grew=true;
    }
  }
  return [...selected];
}
function parseProcessJson(text){
  const raw=String(text||'').trim();if(!raw)return [];
  let parsed;try{parsed=JSON.parse(raw);}catch(_){return [];}
  return (Array.isArray(parsed)?parsed:[parsed]).filter(Boolean).map(p=>({pid:Number(p.ProcessId),ppid:Number(p.ParentProcessId),exe:p.ExecutablePath||'',cmd:p.CommandLine||''})).filter(p=>Number.isInteger(p.pid)&&p.pid>0);
}
async function serve(home) {
  workerLog(home,'worker.start');
  const runtime=path.join(home,'runtime');fs.mkdirSync(runtime,{recursive:true});
  if(state(home))throw Error('enana dashboard is already running');
  const boot=crypto.randomUUID(), logfile=fs.openSync(path.join(home,'api.log'),'a');
  const bash=path.join(runtime,'git','bin','bash.exe'), cygpath=path.join(runtime,'git','usr','bin','cygpath.exe');
  const posix=p=>execFileSync(cygpath,['-u',p],{encoding:'utf8',windowsHide:true}).trim();
  const sid=execFileSync('powershell.exe',['-NoProfile','-Command','[Security.Principal.WindowsIdentity]::GetCurrent().User.Value'],{encoding:'utf8',windowsHide:true}).trim();
  const env={...process.env,ENANA_HOME:posix(home),ENANA_WINDOWS_HOME:home,ENANA_API_PIPE:'1',ENANA_WINDOWS_SID:sid,ENANA_WINDOWS_PROGRAMDATA:process.env.ProgramData||process.env.PROGRAMDATA,ENANA_WINDOWS_ARCH:process.arch==='arm64'?'arm64':'amd64',
    PATH:[path.join(runtime,'node'),path.join(runtime,'git','usr','bin'),...['ucrt64','mingw64','mingw32','clangarm64'].map(d=>path.join(runtime,'git',d,'bin')),process.env.PATH].join(path.delimiter)};
  const api=posix(path.join(home,'lib','api.sh')),entry=posix(path.join(home,'enana'));
  execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',path.join(home,'windows','platform.ps1'),'-Action','cleanup-core','-HomeDir',home],{windowsHide:true,stdio:['ignore','ignore','inherit']});
  let core=null,coreError=null,desired=settings(home).AUTOSTART==='1',closing=false,commandsBusy=false,active=0,restartAt=0;
  const tasks=new Map(),children=new Set(),sockets=new Set();
  function publish(){atomic(path.join(runtime,'service.json'),JSON.stringify({pid:process.pid,corePid:core?.pid||null,coreError,boot,updated:Date.now()}));}
  const psPrefix='[Console]::OutputEncoding=New-Object System.Text.UTF8Encoding $false; ';
  function psJson(script){
    try{return parseProcessJson(execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',psPrefix+script],{encoding:'utf8',windowsHide:true,timeout:20000}));}
    catch(_){return [];}
  }
  function loadTree(rootPid){
    const all=[],queue=[Number(rootPid)],seen=new Set(queue);let guard=0;
    while(queue.length&&guard++<64){
      const pid=queue.shift();
      for(const kid of psJson(`Get-CimInstance Win32_Process -Filter "ParentProcessId=${pid}" | Select-Object ProcessId,ParentProcessId,ExecutablePath,CommandLine | ConvertTo-Json -Compress`)){
        if(seen.has(kid.pid))continue;seen.add(kid.pid);all.push({pid:kid.pid,ppid:pid,exe:kid.exe,cmd:kid.cmd});queue.push(kid.pid);
      }
    }
    return all;
  }
  function terminate(pid){try{execFileSync('taskkill.exe',['/PID',String(pid),'/F'],{windowsHide:true,stdio:'ignore'});}catch(_){}}
  function kill(child){
    if(!child||!child.pid)return;
    // Only Bash needs a process-tree walk. The proxy core has no MSYS children; taskkill /T is enough.
    const bash=/bash\.exe$/i.test(String(child.spawnfile||''));
    const pids=new Set(bash?selectKillPids(loadTree(child.pid),child.pid,false):[]);
    if(child.exitCode===null){
      pids.add(child.pid);
      // /T covers children when the process snapshot fails. Orphans whose parent already exited are handled by reapExited / reapInstall.
      try{execFileSync('taskkill.exe',['/PID',String(child.pid),'/T','/F'],{windowsHide:true,stdio:'ignore'});}catch(_){}
    }
    for(const pid of pids)terminate(pid);
    try{child.kill();}catch(_){}
  }
  function reapExited(child){
    // A clean exit already waited for its own children. A non-zero exit (or a signal) is how a failed
    // MSYS fork leaves usr\bin\bash.exe behind after git\bin\bash.exe is gone. Skip the process
    // snapshot on success so a normal API call does not start PowerShell.
    // A detached `_job` is spared: the HTTP bash is allowed to exit while that job keeps running.
    if(!child||!child.pid||!child.trackTree)return;
    if(child.exitCode===0&&!child.signalCode)return;
    for(const pid of selectKillPids(loadTree(child.pid),child.pid,true))terminate(pid);
  }
  function reapInstall(){
    const procs=psJson('Get-CimInstance Win32_Process | Select-Object ProcessId,ParentProcessId,ExecutablePath,CommandLine | ConvertTo-Json -Compress');
    for(const pid of selectShutdownPids(procs,{runtimePrefix:path.join(home,'runtime','git'),workerPid:process.pid}))terminate(pid);
  }
  async function stopCore(){desired=false;const c=core;core=null;if(c){kill(c);for(let i=0;i<50&&c.exitCode===null;i++)await new Promise(r=>setTimeout(r,100));if(c.exitCode===null)throw Error('Could not stop the owned core');}publish();}
  async function startCore(){
    if(core)return;
    const file=path.join(home,'config.json');const j=JSON.parse(fs.readFileSync(file,'utf8'));
    if(j.inbounds.some(b=>b.type==='tun'))throw Error('Enhanced/TUN must be started by the administrator helper');
    const fd=fs.openSync(path.join(home,'sing-box.log'),'a');
    const c=spawn(path.join(home,'sing-box.exe'),['run','-c',file,'-D',home],{cwd:home,env,windowsHide:true,stdio:['ignore',fd,fd]});fs.closeSync(fd);core=c;
    c.on('error',e=>{fs.writeSync(logfile,'core.start='+e.message+'\n');if(core===c)core=null;});
    c.on('exit',()=>{if(core===c)core=null;restartAt=Date.now()+3000;publish();});
    desired=true;publish();
    const p=Number(settings(home).PORT);
    for(let i=0;i<100;i++){if(c.exitCode!==null||!core)break;if(await probe('127.0.0.1',p,150)){coreError=null;publish();workerLog(home,'core.ready');return;}await new Promise(r=>setTimeout(r,100));}
    await stopCore();throw Error('Proxy did not become ready; see sing-box.log');
  }
  function coreFailed(e){
    coreError='Proxy startup failed; see worker.log and sing-box.log';
    workerLog(home,'core.failed',e);publish();
  }
  function runPeriodic(cmd,file,limit){if(tasks.has(cmd)||closing)return;
    const fd=fs.openSync(path.join(home,file),'a');const c=spawn(bash,[entry,cmd,'--quiet'],{cwd:home,env,windowsHide:true,stdio:['ignore',fd,fd]});fs.closeSync(fd);tasks.set(cmd,c);
    const timer=setTimeout(()=>kill(c),limit);const finish=()=>{clearTimeout(timer);tasks.delete(cmd);};c.on('exit',finish);c.on('error',finish);
  }
  // Two concurrent Git Bash processes, not 32. MSYS fork (WFSO / child_copy / signal pipe) fails when many bashes fork at once.
  let slotTurn=0;const slotWait=[Promise.resolve(),Promise.resolve()];
  function takeSlot(){const i=slotTurn++%2;let release;const prev=slotWait[i];slotWait[i]=new Promise(r=>{release=r;});return prev.then(()=>release);}
  const server=net.createServer(socket=>{
    if(active>=32){socket.end('HTTP/1.1 503 Busy\r\nContent-Length: 0\r\nConnection: close\r\n\r\n');return;}
    active++;sockets.add(socket);let chunks=[],bytes=0,dispatched=false,child=null,timer;
    socket.setTimeout(15000);socket.on('timeout',()=>socket.destroy());socket.on('error',()=>{});
    socket.on('close',()=>{active--;sockets.delete(socket);if(timer)clearTimeout(timer);if(child&&child.exitCode===null)kill(child);});
    socket.on('data',data=>{
      if(dispatched){socket.destroy();return;}chunks.push(data);bytes+=data.length;
      if(bytes>4194304+32772){socket.destroy();return;}
      const input=Buffer.concat(chunks);let length;
      try{length=requestSize(input);}catch(_){socket.end('HTTP/1.1 400 Bad Request\r\nContent-Length: 0\r\nConnection: close\r\n\r\n');return;}
      if(length===null||bytes<length)return;
      if(bytes!==length){socket.destroy();return;}dispatched=true;chunks=[];socket.setTimeout(0);
      const line=requestLine(input);
      if(line&&line.path.startsWith('/api/')){try{fs.writeSync(logfile,logStamp()+' '+line.method+' '+line.path+'\n');}catch(_){}}
      // One fresh Git Bash per request is what makes MSYS fork fail under load. Keep at most two of those bashes alive.
      takeSlot().then(release=>{
        if(socket.destroyed){release();return;}
        let released=false;const done=()=>{if(released)return;released=true;release();};
        try{
          child=spawn(bash,[api],{cwd:home,env,windowsHide:true,stdio:['pipe','pipe',logfile]});children.add(child);child.trackTree=!!(line&&line.path.startsWith('/api/'));
          timer=setTimeout(()=>{kill(child);socket.destroy();},180000);
          child.stdin.on('error',()=>{});child.stdin.end(input);
          child.stdout.pipe(socket,{end:false});
          child.on('error',()=>{done();socket.destroy();});
          child.on('close',()=>{children.delete(child);clearTimeout(timer);reapExited(child);done();socket.end();});
        }catch(_){done();socket.destroy();}
      });
    });
  });
  const apiPort=Number(settings(home).API_PORT);if(!Number.isInteger(apiPort)||apiPort<1||apiPort>65535)throw Error('Invalid API port');
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen({host:'127.0.0.1',port:apiPort,exclusive:true},resolve);});
  publish();
  const commandDir=path.join(runtime,'commands');fs.mkdirSync(commandDir,{recursive:true});
  async function commands(){if(commandsBusy||closing)return;commandsBusy=true;
    try{for(const f of fs.readdirSync(commandDir).filter(f=>/^[a-f0-9-]{73}\.json$/.test(f))){
      const file=path.join(commandDir,f);let r={ok:false,error:'Invalid command'},action='';
      try{const req=JSON.parse(fs.readFileSync(file,'utf8'));if(req.boot!==boot)throw Error('Stale worker command');action=req.action;
        if(req.action==='stop')await stopCore();else if(req.action==='start')await startCore();else if(req.action==='restart'){await stopCore();await startCore();}
        else if(req.action==='shutdown'){await stopCore();setTimeout(shutdown,500);}else throw Error('Invalid command');r={ok:true};
      }catch(e){if(['start','restart'].includes(action))coreFailed(e);r={ok:false,error:e.message};}
      fs.unlinkSync(file);atomic(file.replace(/\.json$/,'.reply'),JSON.stringify(r));
    }}finally{commandsBusy=false;}
  }
  const cursorFile=path.join(runtime,'tun-log-cursor.json');let cursor={offset:0,key:''};
  try{const saved=JSON.parse(fs.readFileSync(cursorFile,'utf8'));if(Number.isSafeInteger(saved.offset)&&saved.offset>=0&&typeof saved.key==='string')cursor=saved;}catch(_){}
  function mirrorRootLog(){
    if(settings(home).NETWORK_MODE!=='tun')return;
    const file=path.join(process.env.ProgramData,'enana',sid,'sing-box.log');
    try{const st=fs.statSync(file),size=st.size,key=st.ino+':'+st.birthtimeMs;if(size<cursor.offset||key!==cursor.key)cursor={offset:0,key};
      if(size>cursor.offset){const fd=fs.openSync(file,'r'),length=Math.min(size-cursor.offset,1048576),b=Buffer.alloc(length);
        const read=fs.readSync(fd,b,0,length,cursor.offset);fs.closeSync(fd);fs.appendFileSync(path.join(home,'sing-box.log'),b.subarray(0,read));cursor.offset+=read;atomic(cursorFile,JSON.stringify(cursor));}
    }catch(e){if(e.code!=='ENOENT'&&e.code!=='EACCES')fs.writeSync(logfile,'worker.log='+e.message+'\n');}
  }
  const timer=setInterval(()=>{publish();mirrorRootLog();commands().catch(e=>fs.writeSync(logfile,'worker.command='+e.message+'\n'));
    if(desired&&!core&&!commandsBusy&&Date.now()>restartAt&&settings(home).NETWORK_MODE!=='tun') {restartAt=Date.now()+30000;startCore().catch(e=>{coreFailed(e);desired=true;});}
  },500);
  const tick=setInterval(()=>runPeriodic('tick','tick.log',55000),60000);
  const maintain=setInterval(()=>{const day=new Date().toISOString().slice(0,10);let old='';try{old=fs.readFileSync(path.join(runtime,'maintained-day'),'utf8');}catch(_){}
    if(old!==day){runPeriodic('maintain','update.log',600000);atomic(path.join(runtime,'maintained-day'),day);}
  },3600000);
  async function shutdown(){if(closing)return;closing=true;clearInterval(timer);clearInterval(tick);clearInterval(maintain);server.close();
    for(const s of sockets)s.destroy();for(const c of [...children,...tasks.values()])kill(c);reapInstall();await stopCore();
    try{fs.unlinkSync(path.join(runtime,'service.json'));}catch(_){}fs.closeSync(logfile);process.exit(0);
  }
  process.once('SIGTERM',shutdown);process.once('SIGINT',shutdown);
  // Keep the dashboard available for diagnostics and recovery even if the
  // saved proxy configuration cannot start. A failed core must not terminate
  // the HTTP supervisor or leave the browser at ERR_CONNECTION_REFUSED.
  if(desired&&settings(home).NETWORK_MODE!=='tun'){
    commandsBusy=true;
    try{await startCore();}catch(e){coreFailed(e);desired=true;restartAt=Date.now()+30000;}
    finally{commandsBusy=false;}
  }
  runPeriodic('tick','tick.log',55000);
}
if(require.main===module){if(process.platform!=='win32')throw Error('The Windows worker must run on Windows');const home=path.resolve(process.argv[2]);serve(home).catch(e=>{workerLog(home,'worker.fatal',e);console.error(e.message);process.exit(1);});}
module.exports={serve,workerLog,logStamp,requestLine,selectKillPids,selectShutdownPids,parseProcessJson,isUserCli};
