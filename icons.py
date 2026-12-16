import zlib,struct,math,shutil
def mix(a,b,t): return [a[i]+(b[i]-a[i])*t for i in range(3)]
def cov(d,w): return max(0,min(1,(w-abs(d))*400+.5))
def png(n,path):
  raw=bytearray()
  for y in range(n):
    raw.append(0)
    for x in range(n):
      u,v=(x+.5)/n,(y+.5)/n
      c=mix((27,40,74),(8,12,24),(u+v)/2)
      dx,dy=u-.34,v-.5
      r=math.hypot(dx,dy); a=abs(math.atan2(dy,dx))
      for R in (.14,.26,.38):
        if a<.85: c=mix(c,mix((120,200,255),(20,100,240),v),cov(r-R,.026))
      c=mix(c,mix((245,248,252),(140,152,172),v),cov(r,.055))
      raw+=bytes(int(k) for k in c)
  def ch(t,d): return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
  open(path,'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',n,n,8,2,0,0,0))+ch(b'IDAT',zlib.compress(bytes(raw),9))+ch(b'IEND',b''))
png(192,'public/icon-192.png'); png(512,'public/icon-512.png')
shutil.copy('public/icon-512.png','public/maskable-512.png')
open('public/icon.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1b284a"/><stop offset="1" stop-color="#080c18"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/><g fill="none" stroke="#3b9bff" stroke-width="5.2" stroke-linecap="round"><path d="M43 39a14 14 0 0 1 0 22M51 30a26 26 0 0 1 0 40M59 21a38 38 0 0 1 0 58"/></g><circle cx="34" cy="50" r="5.5" fill="#dfe5ee"/></svg>')
