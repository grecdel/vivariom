"""Associe les sondes de rendu et les observations du lot familles."""
import csv, os, shutil
from pathlib import Path
d = Path(os.environ['REPORT_DIR'])
def rows(n):
    with (d / (n+'.csv')).open(encoding='utf8') as f:
        return list(csv.reader(f, delimiter=';'))[1:]
catalogue, poses = rows('catalogue'), rows('poses')
assert len(catalogue)==59 and len(poses)==76
observations = {
 'araignee:loup': 'Cocon, naissance, dos, dispersion. Durée condensée, positions physiques des petits autonomes.',
 'araignee': 'Tisse, attend et capture. Gain d’énergie.',
 'araignee:sauteuse': 'Approche, saut, repas. Après éclosion aucun jeune porté.',
 'araignee:mygale': 'Démarche commune conservée. Aucune comparaison locomotrice autonome.',
 'araignee:mygale_bleue': 'Démarche commune conservée. Aucune comparaison locomotrice autonome.',
 'fourmi:atta': 'Coupe, charge, dépôt. Pas de transport du couvain.',
 'reine:atta': 'Ponte puis nouvelle ouvrière dans la colonie. Pas de nourrice filmée.',
 'coccinelle': 'Une proie en moins et énergie accrue.',
 'puceron': 'Proie de la coccinelle. Pas de test de fuite.',
 'abeille': 'Prise de nectar, gain d’énergie et pollinisation. Art conservé.',
 'phasme': 'Art conservé. Aucun parcours alimentaire testé ici.',
 'luciole': 'Halo nocturne dessiné, absent le jour. Pas de réponse d’un partenaire vérifiée.',
 'grillon': 'État de chant nocturne adulte, absent chez le jeune. Ni écoute ni duo vérifiés.',
 'lombric': 'Souterrain. Pas de projection dorsale dans ce montage.',
 'lombric:compost': 'Souterrain. Pas de projection dorsale dans ce montage.'
}
with (d.parent/'Vivariom-Gestes.csv').open('w', encoding='utf-8-sig', newline='') as f:
    w=csv.writer(f,delimiter=';')
    w.writerow(['Planche','Forme','mm du jeu','Gauche 41150bf','Droite lot familles','Geste observé ou limite','Poses distinctes sur 12 par état (profil / dessus)','Identifiant'])
    for i,(key,name,mm,*_) in enumerate(catalogue):
        left,right={'araignee:loup':('Jeunes au sol','Portage puis dispersion'),'fourmi:atta':('Charge non visible','Feuille aux mandibules')}.get(key,('Existant','Dessin conservé'))
        detail=' · '.join(f'{st} {a}/{b}' for k,st,a,b,_ in poses if k==key)
        assert detail
        w.writerow([1+i//10,name,mm,left,right,observations.get(key,'Rendu sondé, geste autonome non vérifié dans ce lot.'),detail,key])
for i in range(6):
    shutil.copyfile(d / f'apres-serie{i*10}.png', d.parent / f'Vivariom-Formes-{i+1}.png')
