import numpy as np, cv2, json, math
W,H=1600,1066
def ell(cx,cy,rx,ry,a0=0,a1=360,n=60):
    return [(cx+rx*math.cos(math.radians(a)),cy+ry*math.sin(math.radians(a))) for a in np.linspace(a0,a1,n)]
OLD={
 'tub':[(527,692),(590,650),(600,640),(985,640),(1000,690),(1035,705),(1032,872),(880,872),(700,858),(535,825)],
 'toilet':[(263,712),(290,700),(380,678),(440,678),(450,720),(478,800),(478,850),(560,848),(640,862),(678,895),(676,930),(640,968),(580,990),(562,1066),(335,1066),(330,985),(350,960),(300,945),(268,930)],
 'vanity':[(1030,640),(1255,642),(1275,625),(1335,620),(1352,655),(1448,684),(1535,678),(1540,740),(1580,755),(1575,835),(1572,1066),(1100,1066),(1090,1000),(1040,930),(1032,700)],
 'curtain':[(1020,138),(1195,125),(1200,330),(1172,500),(1160,640),(1060,668),(1000,690),(1005,560),(1010,400),(1016,250)],
 'rod':[(500,155),(1200,118),(1203,138),(503,175)],
 'mirror':[(1253,128),(1290,95),(1330,60),(1400,0),(1595,0),(1595,512),(1255,500)],
}
STATIC_OLD={
 'window':[(200,0),(330,0),(492,150),(470,448),(330,442),(326,490),(200,490)],
 'door':[(0,0),(200,0),(200,490),(210,1066),(0,1066)],
}
NEW={
 'tub':[(632,660),(700,655),(1040,658),(1055,680),(1050,760),(1030,860),(1010,895),(900,897),(760,893),(695,893),(655,872),(640,820),(635,740)],
 'toilet':[(265,708),(300,685),(345,676),(430,672),(442,705),(460,790),(465,858),(520,848),(610,858),(665,880),(678,910),(670,940),(630,975),(590,990),(560,1000),(560,1066),(272,1066),(275,960),(268,935)],
 'vanity':[(1052,665),(1135,672),(1138,645),(1175,632),(1300,628),(1300,605),(1330,572),(1420,560),(1478,568),(1480,600),(1470,628),(1440,640),(1405,655),(1415,700),(1480,730),(1480,700),(1470,640),(1450,560),(1450,470),(1490,455),(1540,462),(1595,470),(1600,720),(1585,740),(1582,820),(1578,850),(1576,1066),(1130,1066),(1050,930)],
 '_unused_plant':[(1450,470),(1490,455),(1540,462),(1595,470),(1600,720),(1585,740),(1582,820),(1520,835),(1490,800),(1478,720),(1500,700),(1470,640),(1450,560)],
 'shelf':[(1120,320),(1203,250),(1308,248),(1310,445),(1268,490),(1120,490)],
 'mirror':ell(1500,225,227,277,0,360,72),
 'curtain':[(510,165),(600,158),(630,170),(632,330),(640,640),(645,850),(560,860),(515,855),(508,500)],
 'rod':[(510,158),(832,138),(832,60),(850,62),(850,132),(1205,115),(1207,130),(512,172)],
}
STATIC_NEW=STATIC_OLD
def polymask(pts,s=4):
    m=np.zeros((H*s//2,W*s//2),np.uint8) if False else np.zeros((H,W),np.uint8)
    cv2.fillPoly(m,[np.array(pts,np.int32)],255); return m
def refine(img,m,grow=6,shrink=10):
    # grabcut refinement inside a band around the polygon
    k=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
    fg=cv2.erode(m,k(shrink)); pb=cv2.dilate(m,k(grow))
    gc=np.full(m.shape,cv2.GC_BGD,np.uint8); gc[pb>0]=cv2.GC_PR_BGD; gc[m>0]=cv2.GC_PR_FGD; gc[fg>0]=cv2.GC_FGD
    bg=np.zeros((1,65));fgm=np.zeros((1,65))
    x,y,w,h=cv2.boundingRect(pb); 
    try:
        cv2.grabCut(img,gc,None,bg,fgm,3,cv2.GC_INIT_WITH_MASK)
    except Exception as e:
        return m
    r=np.where((gc==cv2.GC_FGD)|(gc==cv2.GC_PR_FGD),255,0).astype(np.uint8)
    # keep within slightly-grown polygon and not less than 85% of polygon area
    r=cv2.bitwise_and(r,pb)
    if (r>0).sum()<0.85*(m>0).sum(): return m
    r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,k(4)); r=cv2.morphologyEx(r,cv2.MORPH_OPEN,k(2))
    return r
def build(name,imgpath,objs,static,out):
    img=cv2.imread(imgpath); img=cv2.resize(img,(W,H),interpolation=cv2.INTER_AREA)
    masks={};
    for k,p in objs.items():
        m=polymask(p)
        masks[k]=m  # polygon-only masks (hand polygons); grabcut optional
    for k,p in static.items(): masks['s_'+k]=polymask(p)
    return img,masks
if __name__=='__main__':
    import sys
    for nm,path,objs in [('old','ph/old.png',OLD),('new','ph/new.png',NEW)]:
        img,masks=build(nm,path,objs,STATIC_OLD,None)
        ov=img.copy()
        cols=[(0,0,255),(0,255,0),(255,0,0),(0,255,255),(255,0,255),(255,255,0),(128,0,255),(0,128,255),(255,128,0),(0,0,128)]
        for i,(k,m) in enumerate(masks.items()):
            c=np.array(cols[i%len(cols)],np.uint8); ov[m>0]=(ov[m>0]*.5+c*.5).astype(np.uint8)
            cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); cv2.drawContours(ov,cs,-1,cols[i%len(cols)],2)
        cv2.imwrite(f'ph/{nm}_ov.png',ov)
