const db = require('../database');

module.exports = {
  data: {
    name: 'mybots',
    description: 'Affiche les bots auxquels vous avez accès via Zebry White',
    integration_types: [0, 1],
    contexts: [0, 1, 2],
  },
  async execute(interaction) {
    const bots = db
      .prepare('SELECT * FROM bots WHERE owner_id = ?')
      .all(interaction.user.id);

    if (bots.length === 0) {
      return interaction.reply({
        content:
          '🤖 **Zebry White** : Vous n\'avez aucun bot pour le moment. Utilisez `/buybot` pour en créer un !',
        ephemeral: true,
      });
    }

    let message = '🤖 **Zebry White** : Voici la liste de vos bots :\n\n';
    bots.forEach((bot, index) => {
      message += `**${index + 1}. ${bot.id}**\n`;
      message += `Statut : ${bot.status === 'active' ? '✅ Actif' : '❌ Inactif'}\n`;
      message += `Lien d'invitation : [Cliquez ici](https://discord.com/oauth2/authorize?client_id=${bot.id}&scope=bot)\n\n`;
    });

    await interaction.reply({ content: message, ephemeral: true });
  },
};
