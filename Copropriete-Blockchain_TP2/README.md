# CoproVote — Application décentralisée de gestion des assemblées générales

## Présentation du projet

CoproVote est une application blockchain permettant de dématérialiser les votes d'une assemblée générale de copropriété.

Le prototype repose sur 20 copropriétaires disposant collectivement de 3 600 tantièmes, représentés par des jetons ERC-20.

## Technologies utilisées

- HTML5, CSS3 et JavaScript : interface web.
- Solidity : développement des smart contracts.
- OpenZeppelin : ERC20, AccessControl, Ownable et ReentrancyGuard.
- ethers.js : communication avec la blockchain.
- Hardhat : déploiement local et tests automatisés.
- Remix IDE : développement et expérimentation des contrats.
- GitHub : versionnement du projet.

## Architecture

- `Registry.sol` : registre des copropriétaires et gestion des droits.
- `TantiemeToken.sol` : représentation des tantièmes sous forme de jetons.
- `AGVoting.sol` : gestion des résolutions, votes et restitution des jetons.
- `frontend/` : interface web CoproVote.

## Installation et lancement

Prérequis : Node.js, npm, Git, VS Code et l'extension Live Server.

Depuis le dossier `Copropriete-Blockchain_TP2`, installer les dépendances :

```bash
npm install
```

Dans un premier terminal, lancer la blockchain locale :

```bash
npx hardhat node
```

Dans un deuxième terminal, déployer les contrats :

```bash
npx hardhat run scripts/deploy.js --network localhost
```

Vérifier que les adresses obtenues correspondent à celles configurées dans `frontend/app.js`. Les actualiser si nécessaire.

Ouvrir ensuite `frontend/index.html` avec Live Server depuis VS Code.

Conserver le terminal Hardhat ouvert pendant toute la démonstration.

## Fonctionnalités

**Espace syndic :**

- Création des résolutions.
- Sélection du type de majorité.
- Consultation des résultats.
- Finalisation et clôture des résolutions.

**Espace copropriétaire :**

- Connexion à un compte Ethereum de test.
- Consultation du solde de jetons.
- Vote POUR, CONTRE ou ABSTENTION.
- Verrouillage temporaire des jetons.
- Restitution automatique après clôture.
- Réutilisation des jetons pour les résolutions suivantes.

## Tests automatisés

```bash
npx hardhat test
```

Résultat obtenu : 1 passing (768 ms).

Le scénario automatisé couvre la distribution des jetons, la délégation, le rejet du double vote et la restitution des jetons.

## Limites du prototype

L'application fonctionne sur une blockchain Ethereum locale avec des comptes de test. Elle ne manipule pas de véritables fonds.

La délégation est testée côté smart contract mais n'est pas intégrée à l'interface web. Les règles de majorité constituent une modélisation simplifiée et ne garantissent pas une conformité juridique complète.

Le redémarrage du réseau Hardhat réinitialise les données locales.

## Équipe

- Donia Gheyouche
- Axel Remillat
- Magaret Ngwanya