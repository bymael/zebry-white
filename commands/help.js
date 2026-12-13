const { EmbedBuilder } = require('discord.js');
const config = require('../config');

module.exports = {
  data: {
    name: 'help',
    description: 'Affiche les commandes de Zebry White',
    integration_types: [0, 1],
    contexts: [0, 1, 2],
  },
  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('🦅 Zebry White — Aide')
      .setDescription(`Préfixe : \`${config.prefix}\` — Mention pour rappel rapide.`)
      .addFields(
        { name: '💬 Préfixe', value: [
          `\`${config.prefix}suggest <message>\` — Proposer une idée`,
          `\`${config.prefix}help\` — Cette aide`,
        ].join('\n') },
        { name: '⚙️ Slash', value: [
          '`/mybots` — Vos bots enregistrés',
          '`/changelog` — Dernières mises à jour',
          '`/price` — Calculateur de prix',
          '`/buybot` — Enregistrer un bot',
          '`/renewbot` — Renouveler un bot',
          '`/changetoken` — Modifier un token',
          '`/recup <code>` — Récupérer un bot',
          '`/zebry` — Serveur de support',
        ].join('\n') },
      )
      .setFooter({ text: `Zebry White • ${config.status.text}` })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};
