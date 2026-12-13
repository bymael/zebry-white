module.exports = {
  data: {
    name: 'price',
    description: 'Affiche un calculateur de prix pour les CrowBots',
    integration_types: [0, 1],
    contexts: [0, 1, 2],
  },
  async execute(interaction) {
    await interaction.reply({
      content: '💰 **Calculateur de prix** :\n\nSimulation : 5€ / mois par bot.',
      ephemeral: true,
    });
  },
};
