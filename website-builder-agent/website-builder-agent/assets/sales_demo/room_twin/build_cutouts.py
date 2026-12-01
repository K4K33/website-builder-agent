import numpy as np, cv2, json, os
from cutout_masks import *
OUT='../site9/rt'; os.makedirs(OUT,exist_ok=True)
SC=.8; Q=[int(cv2.IMWRITE_WEBP_QUALITY),86]
meta={'W':W,'H':H,'old':{},'new':{},'static':{}}
def save(name,rgb,alpha,box=None):
    if box:
        x0,y0,x1,y1=box; rgb=rgb[y0:y1,x0:x1]; alpha=alpha[y0:y1,x0:x1]
    a=cv2.resize(np.dstack([rgb,alpha]),None,fx=SC,fy=SC,interpolation=cv2.INTER_AREA)
    from PIL import Image
    Image.fromarray(np.dstack([a[...,2],a[...,1],a[...,0],a[...,3]]),'RGBA').save(f'{OUT}/{name}.webp',quality=88,exact=True,method=4)
for nm,path,objs in [('old','ph/old.png',OLD),('new','ph/new.png',NEW)]:
    img,masks=build(nm,path,objs,STATIC_OLD,None)
    k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3))
    union=np.zeros((H,W),np.uint8)
    for kk,m in masks.items():
        if not kk.startswith('_unused'): union=cv2.bitwise_or(union,cv2.dilate(m,k))
    wall=255-cv2.GaussianBlur(cv2.erode(union,np.ones((3,3),np.uint8)),(3,3),0)
    wimg=img
    if False:  # (inpaint smears; disabled) tilers finish the wall behind fixtures: inpaint fixture holes, keep static strips cut
        fx=np.zeros((H,W),np.uint8)
        for kk,m in masks.items():
            if not kk.startswith('s_') and not kk.startswith('_unused'): fx=cv2.bitwise_or(fx,cv2.dilate(m,np.ones((5,5),np.uint8)))
        sm=cv2.resize(img,(W//2,H//2),interpolation=cv2.INTER_AREA); fm=cv2.resize(fx,(W//2,H//2),interpolation=cv2.INTER_NEAREST)
        ip=cv2.inpaint(sm,fm,7,cv2.INPAINT_TELEA); ip=cv2.resize(ip,(W,H),interpolation=cv2.INTER_CUBIC)
        wimg=img.copy(); wimg[fx>0]=ip[fx>0]
        st=np.zeros((H,W),np.uint8)
        for kk,m in masks.items():
            if kk.startswith('s_'): st=cv2.bitwise_or(st,m)
        wall=255-cv2.GaussianBlur(cv2.erode(st,np.ones((3,3),np.uint8)),(3,3),0)
    save(f'{nm}_wall',wimg,wall)
    for key,m in masks.items():
        if key.startswith('_unused'): continue
        a=cv2.GaussianBlur(cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(27,27) if key=='s_door' else (3,3))),(3,3),0)
        ys,xs=np.where(m>0); box=(max(xs.min()-4,0),max(ys.min()-4,0),min(xs.max()+5,W),min(ys.max()+5,H))
        fn=f'{nm}_{key}'; save(fn,img,a,box)
        meta[nm][key]={'file':fn+'.webp','box':[int(v) for v in box]}
json.dump(meta,open(f'{OUT}/meta.json','w'))
print(sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT))//1024,'KB',len(os.listdir(OUT)),'files')
