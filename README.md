# 🐦 Zebry White

**Zebry White** est un bot Discord de gestion centralisée de bots. Il permet à un utilisateur d'acheter, renouveler, configurer et surveiller plusieurs bots Discord depuis un seul point de contrôle. Les commandes sont installables directement sur le compte utilisateur (User Install) et sont donc disponibles sur tous les serveurs et en messages privés, sans nécessiter la présence physique du bot sur le serveur.

---

## ✨ Fonctionnalités

- **Gestion multi‑bots** : ajout, renouvellement, modification de token, récupération de bot.
- **Commandes slash installables sur le compte** (`integration_types: [0, 1]`).
- **Base de données SQLite partagée** pour lier Zebry White à tous les bots générés.
- **Interface épurée** : réponses éphémères, liens d'invitation, calculateur de prix.
- **Synchronisation automatique** : les bots clients lisent la base de données pour récupérer leur token et leur statut.

---

## 📋 Commandes disponibles

| Commande | Description |
|----------|-------------|
| `/mybots` | Affiche la liste de vos bots et leurs liens d'invitation |
| `/changelog` | Affiche les dernières mises à jour de Zebry White |
| `/price` | Calculateur de prix pour les bots |
| `/buybot <token>` | Enregistre un nouveau bot dans la base |
| `/renewbot` | Renouvelle automatiquement vos bots |
| `/changetoken` | Modifie le token d'un bot existant |
| `/recup <code>` | Récupère un bot sur un autre compte |
| `/help <question>` | Pose une question à Zebry White |
| `/zebry` | Lien vers le serveur de support |

---

## 🛠️ Prérequis

- **Node.js** v18 ou supérieur
- **npm** (fourni avec Node.js)
- Un **token de bot Discord** (créé sur le [Portail Développeur](https://discord.com/developers/applications))
- Un serveur ou un VPS pour héberger le bot (voir section [Hébergement](#-hébergement))

---

## 🚀 Installation

1. **Cloner le dépôt** (ou télécharger les fichiers)
   ```bash
   git clone https://github.com/votre-utilisateur/zebry-white.git
   cd zebry-white
