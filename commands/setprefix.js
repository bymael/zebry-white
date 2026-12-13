const { PermissionFlagsBits } = require('discord.js');
const db = require('../database');

module.exports = {
  data: {
    name: 'setprefix',
    description: 'Change le préfixe des commandes texte sur ce serveur',
    integration_types: [0, 1],
    contexts: [0], // serveur uniquement
    default_member_permissions: PermissionFlagsBits.Administrator.toString(),
    options: [
      {
        name: 'nouveau',
        description: 'Nouveau préfixe (1 à 5 caractères, sans espace)',
        type: 3, // STRING
        required: true,
        min_length: 1,
        max_length: 5,
      },
    ],
  },

  async execute(interaction) {
    if (!interaction.inGuild()) {
      return interaction.reply({
        content: '❌ Utilisable uniquement dans un serveur.',
        ephemeral: true,
      });
    }
    if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({
        content: '⛔ Réservé aux administrateurs.',
        ephemeral: true,
      });
    }

    const nouveau = interaction.options.getString('nouveau').trim();

    if (!/^\S{1,5}$/.test(nouveau)) {
      return interaction.reply({
        content: '❌ Le préfixe doit faire entre 1 et 5 caractères, sans espace.',
        ephemeral: true,
      });
    }

    const ancien = db.getGuildPrefix(interaction.guild.id);

    if (ancien === nouveau) {
      return interaction.reply({
        content: `ℹ️ Le préfixe de ce serveur est déjà \`${nouveau}\`.`,
        ephemeral: true,
      });
    }

    db.setGuildPrefix(interaction.guild.id, nouveau);

    return interaction.reply({
      content: [
        `✅ Préfixe mis à jour sur **${interaction.guild.name}**.`,
        `• Ancien : \`${ancien}\``,
        `• Nouveau : \`${nouveau}\``,
        '',
        `Testez avec \`${nouveau}help\`.`,
      ].join('\n'),
    });
  },
};
