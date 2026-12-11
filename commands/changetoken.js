module.exports = {
  data: {
    name: 'changetoken',
    description: 'Pour modifier le token de vos bots',
    integration_types: [0, 1],
    contexts: [0, 1, 2],
  },
  async execute(interaction) {
    await interaction.reply({
      content: '🔑 Modification de token : fonctionnalité à venir.',
      ephemeral: true
    });
  },
};