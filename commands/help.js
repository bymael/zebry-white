const {
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
} = require('discord.js');

module.exports = {
  data: {
    name: 'help',
    description: "Affiche le menu d'aide de Zebry White",
    integration_types: [0, 1],
    contexts: [0, 1, 2],
  },
  async execute(interaction) {
    // 1. Création de l'embed rouge (style de l'image)
    const embed = new EmbedBuilder()
      .setColor('#ED4245') // Rouge Discord
      .setTitle("Sur quoi avez vous besoin d'aide ?")
      .setDescription('**🦅 Zebry White**');

    // 2. Création du menu déroulant
    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('help_menu')
      .setPlaceholder('Fais un choix')
      .addOptions(
        new StringSelectMenuOptionBuilder()
          .setLabel('Commandes Générales')
          .setDescription('Aide, Ping, Préfixe')
          .setValue('general')
          .setEmoji('⚙️'),
        new StringSelectMenuOptionBuilder()
          .setLabel('Suggestions')
          .setDescription('Proposer et voter pour des idées')
          .setValue('suggestions')
          .setEmoji('💡'),
        new StringSelectMenuOptionBuilder()
          .setLabel('Gestion des Bots')
          .setDescription('Acheter, renouveler, modifier un bot')
          .setValue('bots')
          .setEmoji('🤖')
      );

    const row = new ActionRowBuilder().addComponents(selectMenu);

    // 3. Envoi du message (éphémère)
    await interaction.reply({
      embeds: [embed],
      components: [row],
      ephemeral: true,
    });
  },
};
