import { useEffect, useRef, useState } from "react";
import { cropGeometry } from "./profile";

type Props = {
  image: HTMLImageElement | null;
  cancel: () => void;
  retry: () => void;
  save: (photo: string) => void;
};

export function CropDialog({image, cancel, retry, save}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const drag = useRef<{x:number; y:number} | null>(null);
  const [position, move] = useState({x:0,y:0});
  const [zoom, setZoom] = useState(1);
  const [failed, fail] = useState(false);
  const w = image?.naturalWidth || 1, h = image?.naturalHeight || 1;
  const g = cropGeometry(w,h,zoom,position.x,position.y);

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  function pan(x:number,y:number) {
    const {dx,dy} = cropGeometry(w,h,zoom,x,y);
    move({x:dx,y:dy});
  }

  function commit() {
    if (!image) return;
    try {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 512;
      const ctx = canvas.getContext("2d")!;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(image,g.left,g.top,g.side,g.side,0,0,512,512);
      save(canvas.toDataURL("image/png"));
    } catch { fail(true); }
  }

  const error = failed || !image;
  return <dialog ref={dialog} onCancel={cancel} className="crop" aria-labelledby="crop-title">
    <h2 id="crop-title">Crop your photo</h2>
    <p>For best results, use a PNG or JPG image at least 300 × 300px.</p>
    {error ? <div className="upload-failed" role="alert"><span>⚠</span>Upload failed</div> :
      <>
        <div className="stage" tabIndex={0} role="group" aria-label="Drag or use arrow keys to position photo"
          onPointerDown={e => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = {x:e.clientX,y:e.clientY};
          }}
          onLostPointerCapture={() => {drag.current = null;}}
          onPointerMove={e => {
            if (!drag.current) return;
            const size = e.currentTarget.clientWidth;
            pan(g.dx+(e.clientX-drag.current.x)/size,g.dy+(e.clientY-drag.current.y)/size);
            drag.current = {x:e.clientX,y:e.clientY};
          }}
          onKeyDown={e => {
            if (!e.key.startsWith("Arrow")) return;
            e.preventDefault();
            pan(g.dx+(e.key==="ArrowLeft"?-.02:e.key==="ArrowRight" ? 0.02 : 0),
                g.dy+(e.key==="ArrowUp"?-.02:e.key==="ArrowDown" ? 0.02 : 0));
          }}>
          <img src={image.src} draggable={false} alt="" style={{
            width:w*g.scale*100+"%",left:(.5+g.dx)*100+"%",top:(.5+g.dy)*100+"%"
          }}/>
        </div>
        <div className="zoom">
          {[16,20].map(size=><svg key={size} width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true">
            <path d="M2 3h16v14H2zM2 13l5-5 9 9m-5-5 3-3 4 4"/><circle cx="13" cy="6" r="1"/>
          </svg>)}
          <input type="range" aria-label="Zoom" min={0.75} max={1.75} step={0.01} value={zoom}
            onChange={e=>setZoom(Number(e.target.value))}/>
        </div>
      </>}
    <div className="crop-actions">
      <button onClick={cancel}>Cancel</button>
      <button className="primary" onClick={error?retry:commit}>{error?"Try Again":"Save Photo"}</button>
    </div>
  </dialog>;
}
