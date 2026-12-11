module.exports = {
  data: {
    name: 'help',
    description: 'Posez une question à Zebry White',
    integration_types: [0, 1],
    contexts: [0, 1, 2],
    options: [
      {
        name: 'question',
        description: 'Votre question',
        type: 3, // STRING
        required: true,
      },
    ],
  },
  async execute(interaction) {
    const question = interaction.options.getString('question');
    await interaction.reply({
      content: `❓ **Question :** ${question}\n\n🤖 **Zebry White :** Je suis encore en apprentissage, mais je vais chercher la réponse !`,
      ephemeral: true
    });
  },
};