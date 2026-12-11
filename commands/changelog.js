module.exports = {
  data: {
    name: 'changelog',
    description: 'Affiche les dernières mises à jour des différents Crow Bots',
    integration_types: [0, 1],
    contexts: [0, 1, 2],
  },
  async execute(interaction) {
    await interaction.reply({
      content: '📜 **Changelog de Zebry White** :\n\n• Version 1.0.0 : Lancement du bot.\n• Prochainement : Ajout de /buybot et /renewbot.',
      ephemeral: true
    });
  },
};