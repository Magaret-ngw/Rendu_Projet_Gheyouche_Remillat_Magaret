# Copropriété Blockchain — V1
Prototype pédagogique, non audité. 20 wallets fictifs, 3600 tantièmes, 1 jeton = 1 tantième. Quatre bibliothèques OpenZeppelin requises. Node 22 LTS recommandé pour Hardhat 2 (version 26 non validée ici).

Dans PowerShell, depuis ce dossier :
```
npm.cmd install
npm.cmd run compile
npm.cmd test
```
Pour déployer localement : premier terminal `npx.cmd hardhat node`, deuxième terminal `npm.cmd run deploy`. Ne jamais utiliser les clés de test sur un réseau réel.

## Hypothèses V1
Registre figé après initialisation, une résolution active à la fois, mandat par résolution à un copropriétaire autorisé. Le propriétaire des jetons doit approuver le contrat ERC20 avant le vote, même délégué. Le mandat ne transfère pas les jetons. Le syndic finalise puis clôture (restitution automatique dans la transaction de clôture). Les résultats restent consultables. Majorités pédagogiques, pas une implémentation juridique exhaustive. Pas de transferts libres. Les 20 comptes sont générés par Hardhat. Les rôles administratifs doivent être utilisés avec prudence : ne pas révoquer les droits des copropriétaires pendant une AG. Interface, budget gas, tests exhaustifs et déploiement public restent à faire. Aucun test de compilation exécuté lors de la création de cette archive. Après installation, partager package-lock.json sur GitHub, jamais node_modules.
