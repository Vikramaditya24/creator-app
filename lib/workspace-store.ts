import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import type { Scope, Workspace } from "./workspace-model";

export class WorkspaceStore {
  private db:DatabaseSync;
  constructor(path:string) {
    this.db=new DatabaseSync(path);
    this.db.exec("PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS workspaces (id TEXT NOT NULL, scope TEXT NOT NULL, data TEXT NOT NULL, updated_at INTEGER NOT NULL, PRIMARY KEY (id,scope))");
  }
  get(id:string,scope:Scope):Workspace|null {
    this.db.prepare("DELETE FROM workspaces WHERE updated_at < ?").run(Date.now()-30*24*60*60*1000);
    const row=this.db.prepare("SELECT data FROM workspaces WHERE id=? AND scope=?").get(id,scope);
    return row?JSON.parse(String(row.data)):null;
  }
  put(id:string,scope:Scope,value:Workspace) {
    this.db.prepare("INSERT INTO workspaces (id,scope,data,updated_at) VALUES (?,?,?,?) ON CONFLICT(id,scope) DO UPDATE SET data=excluded.data,updated_at=excluded.updated_at").run(id,scope,JSON.stringify(value),Date.now());
  }
  delete(id:string,scope:Scope){this.db.prepare("DELETE FROM workspaces WHERE id=? AND scope=?").run(id,scope)}
  close(){this.db.close()}
}

let store:WorkspaceStore|undefined;
export function workspaceStore() {
  if(!store){
    const dir=process.env.CREATORS_DATA_DIR||join(process.cwd(),".data");
    mkdirSync(dir,{recursive:true});
    store=new WorkspaceStore(join(dir,"workspaces.sqlite"));
  }
  return store;
}
