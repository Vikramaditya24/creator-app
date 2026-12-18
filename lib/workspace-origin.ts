// The public origin is configured by the host, never taken from a client-supplied forwarded header.
export function publicOrigin(requestUrl:string,configured?:string) {
  return new URL(configured || requestUrl).origin;
}

export function allowsWorkspaceWrite(headers:Headers,requestUrl:string,configured?:string) {
  const site=headers.get("sec-fetch-site");
  if(site&&site!=="same-origin"&&site!=="none")return false;
  const origin=headers.get("origin");
  if(!origin)return true; // Non-browser clients still require the workspace cookie.
  try {
    return origin===publicOrigin(requestUrl,configured);
  } catch {
    return false;
  }
}

export function workspaceCookieIsSecure(requestUrl:string,configured?:string) {
  return publicOrigin(requestUrl,configured).startsWith("https://");
}
