"""Embed the same reader in the Android and desktop calendar shells."""
from pathlib import Path
import json,hashlib,base64,re
D=Path(__file__).resolve().parent
def portraits():
    manifest=json.loads((D/'anh-bao-sam.json').read_text(encoding='utf-8'))
    names=json.loads((D/'bao-sam.json').read_text(encoding='utf-8'))
    assert len(names)==len(manifest)==len(set(p['sha256'] for p in manifest))==90
    for n,p in enumerate(manifest,1):
        assert p['page']==n and p['name']==names[n-1]
        assert re.fullmatch(f'{n:03}'+r'[.](?:jpg|webp|png)',p['image'])
        data=(D/'bao-sam'/p['image']).read_bytes()
        assert hashlib.sha256(data).hexdigest()==p['sha256']
    return [p['image'] for p in manifest]

def embed(src):
    def edit(a,b):
        nonlocal src
        if src.count(a)!=1: raise ValueError('Template anchor '+a[:45])
        src=src.replace(a,b,1)
    books=json.loads((D/'bai.json').read_text(encoding='utf-8'))
    for key,count in [('phap-cu',26),('kinh-lang-nghiem',10),('duoc-su',17),('dia-tang',13)]:
        volume=json.loads((D/'tu-kinh'/f'{key}.json').read_text(encoding='utf-8'))
        assert volume['id']==key and len(volume['sections'])==count
        if key=='phap-cu':assert sum(len(p['lines']) for p in volume['sections'])==423
        books.append(volume)
    assert [len(sec['lines']) for sec in books[0]['sections']]==[187,45,131,71,120]
    assert len(books[1]['sections'][0]['lines'])==84
    assert len(set(b['id'] for b in books))==len(books)
    for book in books:
        assert re.fullmatch('[a-z-]+',book['id']) and book['url'].startswith('https://')
        for sec in book['sections']:
            assert all(l.strip() for l in sec['lines'])
    img=base64.b64encode((D/'phat.webp').read_bytes()).decode()
    js=(D/'reader.js').read_text(encoding='utf-8').replace('/*BOOKS*/',json.dumps(books,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c'))
    css=(D/'reader.css').read_text(encoding='utf-8').replace('__ART__',img)
    for tag,name in [('__DIA_TANG__','dia-tang.webp'),('__THIEN_THU__','thien-thu.webp')]:
        assert css.count(tag)==1
        css=css.replace(tag,base64.b64encode((D/name).read_bytes()).decode('ascii'))
    # The public site includes the traditional names and the existing shared illustration.
    names=json.loads((D/'danh-hieu.json').read_text(encoding='utf-8'))
    assert len(set(names))==len(names)==37 and all(n.endswith(" Phật") for n in names)
    data=json.dumps(names,ensure_ascii=False).replace('<',r'\u003c')
    camera='\n'.join((D/f).read_text(encoding='utf-8') for f in ('face-cycle.js','camera.js','album.js'))
    bows=(D/'bows.js').read_text(encoding='utf-8').replace('/*NAMES*/',data).replace('/*CAMERA*/',camera)
    bows=bows.replace('/*BELL*/',base64.b64encode((D/'chuong.mp3').read_bytes()).decode('ascii'))
    names88=json.loads((D/'bao-sam.json').read_text(encoding='utf-8'))
    assert len(set(names88))==len(names88)==90 and all(n.endswith(" Phật") for n in names88)
    bows=bows.replace('/*PORTRAITS*/',json.dumps(portraits(),separators=(',',':')))
    bows=bows.replace('/*BAOSAM*/',json.dumps(names88,ensure_ascii=False).replace('<',r'\u003c'))
    edit('img-src data:;', "img-src 'self' data:;")
    js=js.replace('/*LISTEN*/',(D/'listen.js').read_text(encoding='utf-8'))
    js=js.replace('/*BOWS*/',bows).replace('/*VERSE*/',(D/'verse.js').read_text(encoding='utf-8'))
    css+='\n'+(D/'verse.css').read_text(encoding='utf-8')
    edit("connect-src 'none';", "connect-src 'none'; worker-src 'self'; media-src 'self' blob:;")
    css+='\n'+(D/'bows.css').read_text(encoding='utf-8')
    edit('</style>',css+'\n</style>')
    src=src.replace('Phiên bản 1.1.1','Phiên bản 1.2.3').replace('Phiên bản 1.1.2','Phiên bản 1.2.3')
    edit('"Xây nhà"','"Kinh Phật"')
    pat=r"'<path d=\"M2 15L16 3l14 12[^\n]+"
    src,n=re.subn(pat,"""'<circle cx="16" cy="16" r="12.2"/><circle cx="16" cy="16" r="10"/><circle cx="16" cy="16" r="3.4"/><circle cx="16" cy="16" r="1.1" fill="currentColor" stroke="none"/><path transform="rotate(0 16 16)" d="M16 12.6V1.6M14.8 2.5h2.4"/><path transform="rotate(45 16 16)" d="M16 12.6V1.6M14.8 2.5h2.4"/><path transform="rotate(90 16 16)" d="M16 12.6V1.6M14.8 2.5h2.4"/><path transform="rotate(135 16 16)" d="M16 12.6V1.6M14.8 2.5h2.4"/><path transform="rotate(180 16 16)" d="M16 12.6V1.6M14.8 2.5h2.4"/><path transform="rotate(225 16 16)" d="M16 12.6V1.6M14.8 2.5h2.4"/><path transform="rotate(270 16 16)" d="M16 12.6V1.6M14.8 2.5h2.4"/><path transform="rotate(315 16 16)" d="M16 12.6V1.6M14.8 2.5h2.4"/>',""",src)
    assert n==1
    src=src[:src.index('const directions = [')]+src[src.index('const popup = $("popup"),'):]
    edit('  angle = 180,\n','')
    edit('  if (page === 4) {\n    $("angle").oninput = bearing;\n    bearing();\n  }','')
    edit('  } else if (t.direction != null) {\n    $("angle").value = (180 + 45 * +t.direction) % 360;\n    bearing();','')
    edit('function render() {',js+'\nfunction render() {\n  document.body.classList.toggle("scripture",page===4);')
    edit('zodiac, house][page]','zodiac, chant.library][page]')
    edit('window.lichBack=function(){','window.lichBack=function(){\n if(chant.back())return true;')
    edit('window.lichReady=true;','window.lichReady=true;\nchant.initialize();')
    edit('    page = +t.page;', '''    if(popup.open)popup.close();
    if(+t.page===4){chant.visit();return}
    if(page===4)chant.exit();
    page = +t.page;''')
    edit('function setCalMode(mode) {','function setCalMode(mode) {\n  if(page===4)chant.exit();')
    edit('function jump(id) {','function jump(id) {\n  if(page===4)chant.exit();')
    edit('$("today").onclick = () => {','$("today").onclick = () => {\n  if(page===4){chant.exit();page=0;vajra=false;}')
    edit('function setDate(x) {','function setDate(x) {\n  if(page===4){chant.exit();page=0;vajra=false;}')
    edit('      entries\n', '''      '<button class="menuItem" data-page="4">'+icons[4]+'<span>Kinh Phật</span><i>›</i></button>'+
      entries
''')
    src=src.replace("if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey","if(page===4||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey")
    src=src.replace("if(t.kdate) {","if(t.kdate) {")
    src=src.replace("if (t.kdate) {","if (t.kdate) {\n    if(page===4)chant.exit();")
    src=src.replace('if (popup.open) {\n      page = 0;','if (popup.open) {\n      if(page===4)chant.exit();\n      page = 0;')
    code=re.findall('<script>(.*?)</script>',src,re.S)
    assert len(code) in (2,3)
    hashes=["'sha256-"+base64.b64encode(hashlib.sha256(c.encode()).digest()).decode()+"'" for c in code]
    return re.sub('script-src [^"]+','script-src '+' '.join(hashes),src)


def camera_worker():
    # Only the optional camera mode needs this worker. All dependencies are local.
    vendor=D/'vendor'
    runtime=(vendor/'face-api-1.7.15.js').read_text(encoding='utf8')
    manifest=json.loads((vendor/'tiny-face.json').read_text(encoding='utf8'))[0]['weights']
    def binary(name):
        return json.dumps(base64.b64encode((vendor/name).read_bytes()).decode('ascii'))
    return '\n'.join([
        '/* Libraries and licenses in /giay-phep.txt */',
        runtime,
        ';const wManifest='+json.dumps(manifest)+';',
        'const wasmBinary='+binary('tfjs-backend-wasm-4.22.0.wasm')+';',
        'const data='+binary('tiny-face.bin')+';',
        (D/'detect.js').read_text(encoding='utf8'),
    ])
