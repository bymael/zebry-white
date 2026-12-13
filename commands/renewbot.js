const db = require('../database');

module.exports = {
  data: {
    name: 'renewbot',
    description: 'Pour renouveler vos bots automatiquement',
    integration_types: [0, 1],
    contexts: [0, 1, 2],
    options: [
      {
        name: 'id',
        description: "ID du bot à renouveler (visible via /mybots)",
        type: 3,
        required: true,
      },
    ],
  },
  async execute(interaction) {
    const botId = interaction.options.getString('id').trim();

    const bot = db.prepare('SELECT * FROM bots WHERE id = ?').get(botId);
    if (!bot || bot.owner_id !== interaction.user.id) {
      return interaction.reply({
        content: '❌ Bot introuvable ou non autorisé.',
        ephemeral: true,
      });
    }

    const now = Date.now();
    const newExpiry = Math.max(bot.expires_at || 0, now) + 30 * 24 * 60 * 60 * 1000;

    db.prepare(`UPDATE bots SET status = 'active', expires_at = ? WHERE id = ?`).run(
      newExpiry,
      botId
    );
    db.prepare(
      'INSERT INTO logs (bot_id, action, message, timestamp) VALUES (?, ?, ?, ?)'
    ).run(botId, 'renew', `Renouvelé par ${interaction.user.id}`, now);

    await interaction.reply({
      content: `🔄 **Zebry White** : bot \`${botId}\` renouvelé jusqu'au <t:${Math.floor(
        newExpiry / 1000
      )}:F>.`,
      ephemeral: true,
    });
  },
};
