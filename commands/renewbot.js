module.exports = {
  data: {
    name: 'renewbot',
    description: 'Pour renouveler vos bots automatiquement',
    integration_types: [0, 1],
    contexts: [0, 1, 2],
  },
  async execute(interaction) {
    await interaction.reply({
      content: '🔄 Renouvellement automatique activé pour vos bots (simulation).',
      ephemeral: true
    });
  },
};