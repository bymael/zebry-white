module.exports = {
  data: {
    name: 'buybot',
    description: 'Pour acheter de nouveaux bots',
    integration_types: [0, 1],
    contexts: [0, 1, 2],
    options: [
      {
        name: 'type',
        description: 'Type de bot à acheter',
        type: 3, // STRING
        required: true,
        choices: [
          { name: 'Bot Standard', value: 'standard' },
          { name: 'Bot Premium', value: 'premium' },
        ],
      },
    ],
  },
  async execute(interaction) {
    const type = interaction.options.getString('type');
    await interaction.reply({
      content: `🛒 Vous avez demandé l'achat d'un **${type}**. (Paiement à intégrer)`,
      ephemeral: true
    });
  },
};