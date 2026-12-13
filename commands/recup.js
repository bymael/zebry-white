module.exports = {
  data: {
    name: 'recup',
    description: 'Pour récupérer son bot sur un autre compte',
    integration_types: [0, 1],
    contexts: [0, 1, 2],
    options: [
      {
        name: 'code',
        description: 'Code de récupération',
        type: 3, // STRING
        required: true,
      },
    ],
  },
  async execute(interaction) {
    const code = interaction.options.getString('code').trim();
    await interaction.reply({
      content: `🔍 Recherche du bot avec le code \`${code}\`... (Simulation)`,
      ephemeral: true,
    });
  },
};
