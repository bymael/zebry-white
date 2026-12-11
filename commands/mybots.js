module.exports = {
  data: {
    name: 'mybots',
    description: 'Affiche les bots auxquels vous avez accès via Zebry White',
    integration_types: [0, 1], // 0 = Guild, 1 = User Install
    contexts: [0, 1, 2],       // 0 = Serveur, 1 = DM, 2 = DM de groupe
  },
  async execute(interaction) {
    await interaction.reply({
      content: '🤖 **Zebry White** : Voici la liste de vos bots (simulée) :\n\n• Bot 1 : [Lien d\'invitation](https://discord.com)\n• Bot 2 : [Lien d\'invitation](https://discord.com)',
      ephemeral: true
    });
  },
};