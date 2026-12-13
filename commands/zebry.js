module.exports = {
  data: {
    name: 'zebry',
    description: "Pour avoir un lien d'invitation vers le serveur de support de Zebry White",
    integration_types: [0, 1],
    contexts: [0, 1, 2],
  },
  async execute(interaction) {
    await interaction.reply({
      content: '🔗 **Serveur de support Zebry White** : [Cliquez ici](https://discord.gg/votre-lien)',
      ephemeral: true,
    });
  },
};
