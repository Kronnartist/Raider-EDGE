const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const file=path.join(process.env.LOCALAPPDATA||require('node:os').homedir(),'Raider EDGE','tracker.dpapi');
function crypt(text,seal){
 // Only the fixed script goes on the command line. Payloads use private pipes.
 const script=`$ErrorActionPreference='Stop'
 Add-Type -AssemblyName System.Security
 $data=[Convert]::FromBase64String([Console]::In.ReadToEnd())
 $bytes=[Security.Cryptography.ProtectedData]::${seal?'Protect':'Unprotect'}($data,[Text.Encoding]::UTF8.GetBytes('RaiderEDGE:tracker:v1'),[Security.Cryptography.DataProtectionScope]::CurrentUser)
 [Console]::Out.Write([Convert]::ToBase64String($bytes))`;
 return new Promise((resolve,reject)=>{
  const exe=path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe');
  const child=spawn(exe,['-NoProfile','-NonInteractive','-Command',script],{windowsHide:true,timeout:12000,stdio:['pipe','pipe','ignore']});
  let out='';
  const fail=()=>reject(Error('Windows key storage unavailable.'));
  child.on('error',fail);child.stdin.on('error',fail);
  child.stdout.on('data',buf=>out+=buf);
  child.on('close',code=>code===0&&out?resolve(out):fail());
  child.stdin.end(text)
 })
}
function vault(target=file){
 return {
  exists:()=>fs.existsSync(target),
  async read(){
   const bytes=await crypt(fs.readFileSync(target,'ascii'),false);
   return JSON.parse(Buffer.from(bytes,'base64').toString('utf8'))
  },
  async write(keys){
   const blob=await crypt(Buffer.from(JSON.stringify(keys)).toString('base64'),true);
   fs.mkdirSync(path.dirname(target),{recursive:true});
   const temp=target+'.'+require('node:crypto').randomUUID();
   try{fs.writeFileSync(temp,blob,{flag:'wx'});fs.renameSync(temp,target)}
   finally{fs.rmSync(temp,{force:true})}
  },
  remove(){fs.rmSync(target,{force:true})}
 }
}
module.exports=vault;
