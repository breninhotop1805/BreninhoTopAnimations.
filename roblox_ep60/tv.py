# tv.py "names" "fracs": times of the named shots
import sys; from shotlist import shots
S=shots(); E=S+[(float(sys.argv[3]) if len(sys.argv)>3 else 152.25,'')]; D={n:(t,E[i+1][0]) for i,(t,n) in enumerate(S)}
print(','.join('%.2f'%(D[n][0]+(D[n][1]-D[n][0])*float(f)) for n in sys.argv[1].split() for f in sys.argv[2].split()))
