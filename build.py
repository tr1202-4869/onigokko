# src/ をまとめて index.html を作る
import os
d=os.path.dirname(os.path.abspath(__file__));t=open(d+'/template.html',encoding='utf-8').read()
s='\n'.join(open(f'{d}/src/{n}.js',encoding='utf-8').read() for n in 'glsl data world shapes chars furnish interior tech site roads nav engine logic rules net versus audio people_data game qr vsui watch ruleui fp extra people'.split())
assert '</script' not in s;o=t.replace('/*SRC*/',s);open(d+'/index.html','w',encoding='utf-8').write(o);print(len(o.encode()),'bytes')
