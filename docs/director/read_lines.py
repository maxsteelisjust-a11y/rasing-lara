import re,glob,sys
R=__file__.rsplit('/director/',1)[0]+'/voices/'  # reads every final line of a friend: python3 docs/director/read_lines.py 01_mahito.md mahito (star = new)
new={}
for f in glob.glob(R+'ready/*.md'):
    for l in open(f):
        m=re.match(r'^([A-Z]{3}\d{3}w?): (.*)',l)
        if m:new[m[1]]=m[2].strip()
def show(f):
    out=[]
    for l in open(R+'script/'+f):
        l=l.rstrip('\n')
        m=re.match(r'^- `([A-Z]{3}\d{3}w?)` ?(\*\*[^*]+:\*\* )?(\(alone with Lara, he says instead\) )?(.*)',l)
        if m:
            t=m[4];cond=re.search(r' _\(((?:needs|from|if|met).*?)\)_',t)
            if m[1] in new:
                c=' '.join(re.findall(r'_\(.*?\)_',t));t='★ '+new[m[1]]+(' '+c if c else '')
            out.append(f"{m[1]} {(m[2] or '').replace('*','')}{t}")
        elif l.startswith('#'): out.append(re.sub(r' _\(.*','',l) if not l.startswith('### Quest') else l)
        elif 'hint for Daddy' in l or 'she gets' in l: out.append('   '+l[4:])
        elif re.match(r'- _[a-z0-9 ]+:_',l): out.append('   '+l[2:])
    print('\n'.join(out))
def extra(n):
    s=open(R+'ready/'+n+'.md').read()
    i=s.find('\nSTAGE');i=i if i>=0 else s.find('\nTALK')
    print('\n=== EXTRA '+n+'\n'+re.sub(r'\n\n+','\n',s[i:]))
show(sys.argv[1])
for n in sys.argv[2:]: extra(n)
