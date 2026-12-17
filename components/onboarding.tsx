import { useEffect, useRef, useState } from "react";
import { alternatives, usernameError, type Profile } from "./profile";
import { CropDialog } from "./crop-dialog";
import { useWorkspace } from "./workspace-provider";
import { Website } from "./website";
import "./onboarding.css";
import { FormShell } from "./form-shell";

export function Onboarding({exit}:{exit:()=>void}) {
  const {workspace,change}=useWorkspace();
  const [data, setData] = useState<Profile>(workspace.profile??{first:"",last:"",username:"",photo:""});
  const theme=workspace.theme;
  const preview=workspace.stage!=="profile";
  const [error, setError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [image, setImage] = useState<HTMLImageElement|null>();
  const [loading,setLoading] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const {first,last,username,photo} = data;
  const ready = first.trim() && last.trim() && username.trim();

  useEffect(()=>{ heading.current?.focus(); },[preview]);

  async function upload(file:File) {
    if (!["image/png","image/jpeg"].includes(file.type)) {
      setPhotoError("Please upload a PNG or JPG image.");
      return;
    }
    setLoading(true);
    setPhotoError("");
    const source = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = source;
      await img.decode();
      setImage(img);
    } catch {
      URL.revokeObjectURL(source);
      setImage(null);
    } finally { setLoading(false); }
  }

  useEffect(()=>()=>{if(image) URL.revokeObjectURL(image.src);},[image]);

  function field(id:"first"|"last"|"username", label:string, placeholder:string) {
    return <label>{label}
      <input value={data[id]} maxLength={id==="username"?30:60} placeholder={placeholder}
        aria-invalid={id==="username" && !!error}
        onChange={e=>{
          setData({...data,[id]:e.target.value});
          if(id==="username") setError("");
        }}/>
    </label>;
  }

  if(preview&&workspace.profile) return <Website data={workspace.profile} theme={theme} update={theme=>{void change({theme})}} edit={()=>{void change({stage:"profile"})}} exit={exit}/>;
  return <FormShell><section className="onboarding" aria-labelledby="profile-title">
    <form onSubmit={async e=>{
      e.preventDefault();
      const problem = usernameError(username);
      if(problem) return setError(problem);
      if(!photo) return setPhotoError("A profile photo is required");
      const profile={...data,first:first.trim(),last:last.trim(),username:username.toLowerCase()};
      setLoading(true);
      if(await change({profile,stage:"preview"},true))setData(profile);
      setLoading(false);
    }}>
      <h1 ref={heading} tabIndex={-1} id="profile-title">Complete your profile</h1>
      <p>This is how fans will see you.</p>
      <input ref={file} hidden type="file" accept="image/png,image/jpeg" onChange={e=>{
        const selected = e.target.files?.[0];
        e.target.value="";
        if(selected) void upload(selected);
      }}/>
      <button type="button" className="photo" aria-label={photo?"Replace Photo":"Upload photo"}
        disabled={loading} onClick={()=>file.current?.click()}>
        {photo ? <><img src={photo} alt=""/><u>Replace Photo</u></> :
          <span className={photoError?"avatar invalid":"avatar"}>
            <svg viewBox="0 0 48 48" width="48" height="48" stroke="#808080" fill="none" strokeWidth="3.6">
              <circle cx="24" cy="15" r="8"/><path d="M11 41v-4c0-14 26-14 26 0v4Z" strokeLinejoin="round"/>
            </svg><b>{loading?"…":"+"}</b>
          </span>}
      </button>
      {photoError && <div role="alert" className="warning justify-center">⚠ {photoError}</div>}
      <div className="names">{field("first","First Name","First name")}{field("last","Last Name","Last name")}</div>
      <div>
        {field("username","Username","Choose a username")}
        {error && <div role="alert" className="warning mt-2">⚠ {error}</div>}
        {error.includes("taken") && <div className="suggestions">Try:
          {alternatives(first,last).map(name=><button type="button" key={name}
            onClick={()=>{setData({...data,username:name});setError("");}}>{name}</button>)}
        </div>}
      </div>
      <small>creators.app/{username || "username"}</small>
      <button disabled={!ready || loading || (!!photoError && !photo)}
        className={"primary"+(photo?" purple":"")}>Continue</button>
    </form>
    {image!==undefined && <CropDialog image={image} cancel={()=>setImage(undefined)}
      retry={()=>{setImage(undefined);file.current?.click();}}
      save={src=>{setData({...data,photo:src});setImage(undefined);setPhotoError("");}}/>}
  </section></FormShell>;
}
