const { EmbedBuilder } = require('discord.js');
const db = require('../database');
const config = require('../config');

module.exports = {
  data: {
    name: 'help',
    description: 'Affiche les commandes de Zebry White',
    integration_types: [0, 1],
    contexts: [0, 1, 2],
  },
  async execute(interaction) {
    const prefix = interaction.inGuild()
      ? db.getGuildPrefix(interaction.guild.id)
      : config.prefix;

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle('🦅 Zebry White — Aide')
      .setDescription(
        `Préfixe actuel : \`${prefix}\` (configurable par serveur via \`/setprefix\`).`
      )
      .addFields(
        {
          name: '💬 Préfixe',
          value: [
            `\`${prefix}suggest <message>\` — Proposer une idée`,
            `\`${prefix}help\` — Cette aide`,
            '`/setprefix <nouveau>` — Changer le préfixe *(admin)*',
          ].join('\n'),
        },
        {
          name: '⚙️ Slash',
          value: [
            '`/help` — Cette aide',
            '`/mybots` — Vos bots enregistrés',
            '`/changelog` — Dernières mises à jour',
            '`/price` — Calculateur de prix',
            '`/buybot` — Enregistrer un bot',
            '`/renewbot` — Renouveler un bot',
            '`/changetoken` — Modifier un token',
            '`/recup <code>` — Récupérer un bot',
            '`/zebry` — Serveur de support',
          ].join('\n'),
        }
      )
      .setFooter({ text: `Zebry White • ${config.status.text}` })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};
