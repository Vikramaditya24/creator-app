import test from "node:test";
import assert from "node:assert/strict";
import {allowsWorkspaceWrite,workspaceCookieIsSecure} from "../lib/workspace-origin.ts";

const internal="http://localhost:10000/api/workspace?scope=sample";
const publicUrl="https://creator-app.example.com";
function headers(origin,site="same-origin") {return new Headers({origin,"sec-fetch-site":site})}

test("workspace writes use the configured public origin behind a reverse proxy",()=>{
  assert.equal(allowsWorkspaceWrite(headers(publicUrl),internal,publicUrl),true);
  assert.equal(allowsWorkspaceWrite(headers("http://localhost:10000"),internal,publicUrl),false);
  assert.equal(allowsWorkspaceWrite(headers("https://other.example.com"),internal,publicUrl),false);
  assert.equal(allowsWorkspaceWrite(headers(publicUrl,"cross-site"),internal,publicUrl),false);
  assert.equal(allowsWorkspaceWrite(headers("null"),internal,publicUrl),false);
  assert.equal(allowsWorkspaceWrite(headers(publicUrl+".invalid"),internal,publicUrl),false);
  assert.equal(workspaceCookieIsSecure(internal,publicUrl),true);
});

test("local origins and cookie security remain consistent without a public URL",()=>{
  assert.equal(allowsWorkspaceWrite(headers("http://localhost:10000"),internal),true);
  assert.equal(allowsWorkspaceWrite(headers("https://localhost:10000"),internal),false);
  assert.equal(allowsWorkspaceWrite(new Headers(),internal),true);
  assert.equal(workspaceCookieIsSecure(internal),false);
  assert.equal(workspaceCookieIsSecure(publicUrl),true);
});
