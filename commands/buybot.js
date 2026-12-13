const crypto = require('crypto');
const db = require('../database');

module.exports = {
  data: {
    name: 'buybot',
    description: 'Pour acheter de nouveaux bots',
    integration_types: [0, 1],
    contexts: [0, 1, 2],
    options: [
      {
        name: 'token',
        description: 'Le token de votre nouveau bot Discord',
        type: 3, // STRING
        required: true,
      },
    ],
  },
  async execute(interaction) {
    const token = interaction.options.getString('token').trim();

    if (!/^[A-Za-z0-9._-]{50,}$/.test(token)) {
      return interaction.reply({
        content: '❌ Token invalide (format inattendu).',
        ephemeral: true,
      });
    }

    const botId = crypto.createHash('md5').update(token).digest('hex').substring(0, 18);
    const now = Date.now();
    const expiresAt = now + 30 * 24 * 60 * 60 * 1000; // +30 jours

    try {
      db.prepare(
        `INSERT INTO bots (id, owner_id, token, status, created_at, expires_at) VALUES (?, ?, ?, 'active', ?, ?)`
      ).run(botId, interaction.user.id, token, now, expiresAt);

      await interaction.reply({
        content: `🛒 **Zebry White** : Votre bot a été enregistré avec succès !\n\nID : \`${botId}\`\nExpire le : <t:${Math.floor(
          expiresAt / 1000
        )}:F>\n\nUtilisez \`/mybots\` pour voir vos bots.`,
        ephemeral: true,
      });
    } catch (error) {
      if (error.code === 'SQLITE_CONSTRAINT_PRIMARYKEY') {
        await interaction.reply({ content: '❌ Ce bot est déjà enregistré.', ephemeral: true });
      } else {
        console.error('[buybot]', error);
        await interaction.reply({
          content: "❌ Erreur lors de l'enregistrement.",
          ephemeral: true,
        });
      }
    }
  },
};module.exports = {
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
