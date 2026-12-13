# 🦅 Zebry White

**Zebry White** est le bot Discord central de l'écosystème **Zebry**. Il gère les suggestions de la communauté, le suivi de bots, et sert de point d'entrée vers les autres modules (`gestion`, `tools`, `radio`, `game`).

- 🌐 Dépôt : [`bymael/zebry-white`](https://github.com/bymael/zebry-white.git)
- 🤖 Statut : **Streaming** — `Zebry Dev 1.0`
- 💬 Préfixe par défaut : `+` (configurable **par serveur** via `/setprefix`)
- 📦 Version : `1.1.0`

> ⚠️ **Périmètre** : ce dépôt ne contient que les fonctionnalités propres à **Zebry White** (suggestions, tracking, aide, ping, gestion du préfixe). Les fonctionnalités métier des autres dépôts (`zebry-gestion`, `zebry-tools`, `zebry-radio`, `zebry-game`) ne doivent **pas** être implémentées ici.

---

## ✨ Fonctionnalités

### 🗳️ Workflow complet de suggestions
- **`+suggest <message>`** dans `🤖・commandes-bot` (5–1000 caractères).
- Envoi automatique dans `⏰・attente-de-validation` avec **boutons Valider / Refuser** (réservés aux développeurs).
- Publication des suggestions validées dans `💡・suggestions-validées` avec **système de vote 👍 / 👎** :
  - 1 vote par utilisateur,
  - re-clic = retrait du vote,
  - clic opposé = changement de camp.
- Persistance complète en base SQLite (statut, décision, votes).

### 🔔 Comportement de base
- **Mention `@Zebry White`** → réponse avec le préfixe courant **du serveur** + rappel `+help`.
- **`+help`** → embed récapitulatif.
- **`/help`** → embed identique en slash.
- **Statut** : *Streaming* avec `Zebry Dev 1.0` (URL Twitch configurable).

### ⚙️ Préfixe par serveur
- Chaque guilde peut définir son propre préfixe via `/setprefix <nouveau>` *(admin uniquement)*.
- Persisté en base (table `settings`, clé `prefix:<guildId>`).
- **Effet immédiat** : aucun redémarrage requis.
- Contrainte : 1–5 caractères, sans espace.

### 🤖 Suivi des bots (périmètre Zebry White)
- Base SQLite partagée (`zebry.db`) pour lier Zebry White aux bots générés.
- Tables `bots` (token, statut, expiration) et `logs` (audit).
- Synchronisation côté bot client (lecture du token/statut en boucle).

---

## 📋 Commandes disponibles

### Préfixe (`+` par défaut, configurable)
| Commande | Description |
|---|---|
| `+suggest <message>` | Proposer une idée (salon `commandes-bot` uniquement) |
| `+help` | Afficher l'aide |

### Slash
| Commande | Description |
|---|---|
| `/help` | Aide détaillée (embed) |
| `/setprefix <nouveau>` | Change le préfixe sur ce serveur *(admin)* |
| `/mybots` | Liste vos bots enregistrés |
| `/changelog` | Dernières mises à jour de Zebry White |
| `/price` | Calculateur de prix |
| `/buybot <token>` | Enregistrer un nouveau bot |
| `/renewbot <id>` | Renouveler un bot |
| `/changetoken <id> <token>` | Modifier le token d'un bot |
| `/recup <code>` | Récupérer un bot sur un autre compte |
| `/zebry` | Lien vers le serveur de support |

---

## 🛠️ Prérequis

- **Node.js** ≥ 18
- **npm**
- Un **bot Discord** ([Portail Développeur](https://discord.com/developers/applications)) avec :
  - **Message Content Intent** activé (obligatoire pour `+suggest` et `+help`)
  - **User Install** activé + scope `applications.commands`
- Les IDs des **3 salons** et du **rôle développeur**

---

## 🚀 Installation

### 1. Cloner le dépôt
```bash
git clone https://github.com/bymael/zebry-white.git
cd zebry-white
