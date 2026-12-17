"use client";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { freshWorkspace, type Scope, type Workspace } from "../lib/workspace-model";

type Patch = Partial<Workspace> | ((current:Workspace)=>Partial<Workspace>);
type Service = {
  workspace:Workspace;
  change:(patch:Patch,confirmed?:boolean)=>Promise<boolean>;
  reset:()=>Promise<boolean>;
};
const Context=createContext<Service|null>(null);
export function useWorkspace(){
  const context=useContext(Context);
  if(!context)throw new Error("WorkspaceProvider is required");
  return context;
}

export function WorkspaceProvider({scope,volatile=false,children}:{scope:Scope;volatile?:boolean;children:ReactNode}){
  const [workspace,setWorkspace]=useState(freshWorkspace);
  const current=useRef(workspace);
  const [ready,setReady]=useState(volatile);
  const [error,setError]=useState("");
  const queue=useRef(Promise.resolve(true));
  const url="/api/workspace?scope="+scope;
  function assign(value:Workspace){current.current=value;setWorkspace(value)}
  async function load(signal?:AbortSignal){
    try{
      const response=await fetch(url,{cache:"no-store",signal});
      if(!response.ok)throw new Error();
      const result=await response.json();
      if(signal?.aborted)return;
      assign(result.workspace);setError("");setReady(true);
    }catch{if(!signal?.aborted)setError("Could not load your demo workspace.")}
  }
  useEffect(()=>{
    if(volatile)return;
    const controller=new AbortController();
    void load(controller.signal);
    return ()=>controller.abort();
    // The route owns a stable scope for the lifetime of this provider.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[scope,volatile]);
  function enqueue(action:()=>Promise<boolean>){
    const task=queue.current.then(action);
    queue.current=task.catch(()=>false);
    return task;
  }
  async function write(value:Workspace){
    if(volatile)return true;
    try{
      const response=await fetch(url,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(value)});
      if(!response.ok)throw new Error();
      setError("");return true;
    }catch{setError("Could not save your demo workspace.");return false}
  }
  function change(patch:Patch,confirmed=false){
    const resolve=()=>typeof patch==="function"?patch(current.current):patch;
    if(confirmed){
      return enqueue(async()=>{
        const delta=resolve();
        if(!await write({...current.current,...delta}))return false;
        assign({...current.current,...delta});return true;
      });
    }
    assign({...current.current,...resolve()});
    return enqueue(()=>write(current.current));
  }
  function reset(){
    return enqueue(async()=>{
      try{
        if(!volatile){
          const response=await fetch(url,{method:"DELETE"});
          if(!response.ok)throw new Error();
        }
        assign(freshWorkspace());setError("");return true;
      }catch{setError("Could not reset your demo workspace.");return false}
    });
  }
  return <Context.Provider value={{workspace,change,reset}}>
    <div style={{display:"contents"}} inert={!ready}>{children}</div>
    {error&&<div role="alert" className="fixed bottom-4 left-1/2 z-[100] -translate-x-1/2 max-w-[calc(100vw-24px)] w-max rounded-xl bg-[#18171d] text-white shadow-lg px-4 py-3 text-sm flex gap-3 items-center">
      {error}<button className="font-semibold underline shrink-0" onClick={()=>ready?void enqueue(()=>write(current.current)):void load()}>Retry</button>
    </div>}
  </Context.Provider>
}
