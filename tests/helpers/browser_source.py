"""Load shipped client into a browser document when managed navigation is blocked.
Only external assets and explicit in-memory storage are substituted; game JS is
not replaced. Native site storage/public hosting are NOT covered by this model.
"""
from pathlib import Path
import base64,re

def load_source(root, storage=None):
    import json
    root=Path(root);public=root/'public'
    html=(public/'index.html').read_text()
    css=(public/'pixel-theme.css').read_text()
    art=(public/'pixel-art.js').read_text()
    rules=(public/'rules.js').read_text()
    def uri(match):
        path=public/match[0]
        if not path.is_file():return match[0]
        return 'data:image/png;base64,'+base64.b64encode(path.read_bytes()).decode()
    asset_pattern=r'assets/pixel/[\w/.-]+\.png'
    for_current=lambda text:re.sub(asset_pattern,uri,text)
    css=for_current(css);art=for_current(art);html=for_current(html)
    shim='''<script>window.__store='''+json.dumps(storage or {})+''';Object.defineProperty(window,'localStorage',{value:{getItem:k=>window.__store[k]??null,setItem:(k,v)=>{window.__store[k]=String(v)},removeItem:k=>{delete window.__store[k]}}});</script>'''
    html=html.replace('<link rel="stylesheet" href="pixel-theme.css?v=1.0.1" />','<style>'+css+'</style>')
    html=html.replace('<script src="rules.js"></script>',shim+'<script>'+rules+'</script>')
    html=html.replace('<script src="pixel-art.js?v=1.0.1"></script>','<script>'+art+'</script>')
    return html
