# Mes partitions

Lecteur de partitions PDF installable, sans pub, utilisable hors connexion. Les PDF restent dans un dossier Google Drive privé : ce dépôt ne contient aucune partition ni aucune clé.

Chaque musicien relie son propre Drive avec son propre script. L'appli guide l'installation à la première ouverture :

1. Sur script.google.com, créer un projet et y coller `google/Code.gs`.
2. Exécuter `installer`, autoriser l'accès, copier la clé affichée dans le journal.
3. Déployer > Nouveau déploiement > Application Web. Exécuter en tant que : moi. Accès : tout le monde. Copier l'adresse en `/exec`.
4. Dans l'appli, coller l'adresse et la clé, puis choisir le dossier de partitions.

Le dossier se choisit dans les 30 minutes qui suivent `installer`, puis le choix se verrouille : la clé n'ouvre ensuite que ce dossier. Relancer `installer` pour en changer.

L'adresse seule ne donne accès à rien : chaque demande doit porter la clé. Pour couper tous les accès, supprimer le déploiement.
Après une modification du code, changer `V` dans `sw.js`.
