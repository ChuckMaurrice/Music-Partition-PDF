# Mes partitions

Lecteur de partitions PDF installable, sans pub, utilisable hors connexion. Ce dépôt ne contient aucune partition.

Chaque musicien colle le lien de son dossier Google Drive, partagé avec « Tous les utilisateurs disposant du lien » en lecteur. L'appli lit les PDF du dossier et de ses sous-dossiers, et suit les raccourcis Drive dont la cible est elle aussi partagée par lien.

`KEY` dans `index.html` est une clé d'API Google Drive publique par nature : elle doit être limitée à l'API Google Drive et à l'adresse du site.

Les annotations (surligneur, stylo, texte) sont posées par-dessus la page : les PDF ne sont jamais modifiés. Elles restent sur l'appareil et, avec les listes et l'identifiant du dossier, se synchronisent par l'espace que Google Drive réserve à l'appli (`drive.appdata`) quand `CLIENT` contient un identifiant client OAuth de type application Web, avec l'adresse du site en URI de redirection. L'appli y garde aussi une copie des PDF chargés : Google bloque parfois les téléchargements anonymes d'une connexion, jamais constaté pour ceux faits avec le compte. Si `CLIENT` est vide, la synchronisation est masquée.

Après une modification du code, changer `V` dans `sw.js`.
