const db = require('../database');

module.exports = {
  data: {
    name: 'changetoken',
    description: 'Pour modifier le token de vos bots',
    integration_types: [0, 1],
    contexts: [0, 1, 2],
    options: [
      {
        name: 'id',
        description: 'ID du bot (visible via /mybots)',
        type: 3,
        required: true,
      },
      {
        name: 'token',
        description: 'Nouveau token',
        type: 3,
        required: true,
      },
    ],
  },
  async execute(interaction) {
    const botId = interaction.options.getString('id').trim();
    const token = interaction.options.getString('token').trim();

    if (!/^[A-Za-z0-9._-]{50,}$/.test(token)) {
      return interaction.reply({ content: '❌ Token invalide.', ephemeral: true });
    }

    const bot = db.prepare('SELECT * FROM bots WHERE id = ?').get(botId);
    if (!bot || bot.owner_id !== interaction.user.id) {
      return interaction.reply({ content: '❌ Bot introuvable.', ephemeral: true });
    }

    db.prepare('UPDATE bots SET token = ? WHERE id = ?').run(token, botId);
    db.prepare(
      'INSERT INTO logs (bot_id, action, message, timestamp) VALUES (?, ?, ?, ?)'
    ).run(botId, 'token', `Token modifié par ${interaction.user.id}`, Date.now());

    await interaction.reply({
      content: `🔑 **Zebry White** : token du bot \`${botId}\` mis à jour.`,
      ephemeral: true,
    });
  },
};
