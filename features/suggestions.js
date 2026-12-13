const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');
const db = require('../database');
const config = require('../config');

const MIN_LENGTH = 5;
const MAX_LENGTH = 1000;

function isDeveloper(member) {
  if (!member) return false;
  if (member.permissions.has('Administrator')) return true;
  if (config.roles.developer && member.roles.cache.has(config.roles.developer)) return true;
  return false;
}

/* ─────────── Création d'une suggestion ─────────── */
async function handleSuggestion(message) {
  const prefix = db.getGuildPrefix(message.guild.id);

  if (message.channel.id !== config.channels.commands) {
    return message.reply(
      `❌ La commande \`${prefix}suggest\` s'utilise uniquement dans <#${config.channels.commands}>.`
    );
  }

  const content = message.content.slice(`${prefix}suggest `.length).trim();
  if (content.length < MIN_LENGTH) {
    return message.reply(`❌ Votre suggestion doit contenir au moins ${MIN_LENGTH} caractères.`);
  }
  if (content.length > MAX_LENGTH) {
    return message.reply(`❌ Votre suggestion ne doit pas dépasser ${MAX_LENGTH} caractères.`);
  }

  const pendingChannel = await message.client.channels
    .fetch(config.channels.pending)
    .catch(() => null);
  if (!pendingChannel) return message.reply('❌ Le salon de validation est introuvable.');

  const insert = db
    .prepare(
      `INSERT INTO suggestions (author_id, author_tag, content, created_at) VALUES (?, ?, ?, ?)`
    )
    .run(message.author.id, message.author.tag, content, Date.now());

  const suggestionId = Number(insert.lastInsertRowid);

  const embed = new EmbedBuilder()
    .setColor(0xf1c40f)
    .setTitle('💡 Nouvelle suggestion')
    .setDescription(content)
    .addFields(
      { name: 'Auteur', value: `<@${message.author.id}> (\`${message.author.tag}\`)`, inline: true },
      { name: 'Statut', value: '⏳ En attente', inline: true }
    )
    .setFooter({ text: `Suggestion #${suggestionId}` })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`suggest:approve:${suggestionId}`)
      .setLabel('✅ Valider')
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId(`suggest:reject:${suggestionId}`)
      .setLabel('❌ Refuser')
      .setStyle(ButtonStyle.Danger)
  );

  const sent = await pendingChannel.send({ embeds: [embed], components: [row] });

  db.prepare(`UPDATE suggestions SET message_id = ?, channel_id = ? WHERE id = ?`).run(
    sent.id,
    pendingChannel.id,
    suggestionId
  );

  await message.reply(`✅ Suggestion envoyée en validation (réf. **#${suggestionId}**).`);
}

/* ─────────── Validation / refus par un dev ─────────── */
async function handleSuggestionButton(interaction, payload) {
  const [action, idStr] = payload.split(':');
  const id = Number.parseInt(idStr, 10);
  if (!Number.isInteger(id)) return;

  if (!isDeveloper(interaction.member)) {
    return interaction.reply({ content: '⛔ Réservé aux développeurs.', ephemeral: true });
  }

  const suggestion = db.prepare('SELECT * FROM suggestions WHERE id = ?').get(id);
  if (!suggestion) {
    return interaction.reply({ content: '❌ Suggestion introuvable.', ephemeral: true });
  }
  if (suggestion.status !== 'pending') {
    return interaction.reply({
      content: '⚠️ Cette suggestion a déjà été traitée.',
      ephemeral: true,
    });
  }

  const decision = {
    approve: { status: 'approved', color: 0x2ecc71, title: '✅ Suggestion validée' },
    reject: { status: 'rejected', color: 0xe74c3c, title: '❌ Suggestion refusée' },
  }[action];

  if (!decision) return;

  db.prepare(
    `UPDATE suggestions SET status = ?, decided_at = ?, decided_by = ? WHERE id = ?`
  ).run(decision.status, Date.now(), interaction.user.id, id);

  const updated = EmbedBuilder.from(interaction.message.embeds[0])
    .setColor(decision.color)
    .setTitle(decision.title)
    .setFooter({ text: `Traitée par ${interaction.user.tag} • Suggestion #${id}` });

  await interaction.update({ embeds: [updated], components: [] });

  if (action === 'approve') {
    await publishValidatedSuggestion(interaction.client, suggestion);
  }
}

/* ─────────── Publication dans le salon de vote ─────────── */
async function publishValidatedSuggestion(client, suggestion) {
  const channel = await client.channels.fetch(config.channels.validated).catch(() => null);
  if (!channel) return;

  const embed = new EmbedBuilder()
    .setColor(0x3498db)
    .setTitle(`💡 Suggestion #${suggestion.id}`)
    .setDescription(suggestion.content)
    .addFields(
      { name: 'Auteur', value: `<@${suggestion.author_id}>`, inline: true },
      { name: 'Votes', value: '👍 0 • 👎 0', inline: true }
    )
    .setFooter({ text: 'Votez pour prioriser cette fonctionnalité.' })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`vote:up:${suggestion.id}`)
      .setLabel('👍 0')
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId(`vote:down:${suggestion.id}`)
      .setLabel('👎 0')
      .setStyle(ButtonStyle.Secondary)
  );

  const sent = await channel.send({ embeds: [embed], components: [row] });
  db.prepare('UPDATE suggestions SET validated_message_id = ? WHERE id = ?').run(
    sent.id,
    suggestion.id
  );
}

/* ─────────── Vote des membres ─────────── */
async function handleSuggestionVote(interaction, payload) {
  const [action, idStr] = payload.split(':');
  const id = Number.parseInt(idStr, 10);
  if (!Number.isInteger(id) || !['up', 'down'].includes(action)) return;

  const suggestion = db.prepare('SELECT * FROM suggestions WHERE id = ?').get(id);
  if (!suggestion || suggestion.status !== 'approved') {
    return interaction.reply({ content: '❌ Suggestion introuvable.', ephemeral: true });
  }

  const existing = db
    .prepare('SELECT vote FROM suggestion_votes WHERE suggestion_id = ? AND user_id = ?')
    .get(id, interaction.user.id);

  if (existing && existing.vote === action) {
    db.prepare('DELETE FROM suggestion_votes WHERE suggestion_id = ? AND user_id = ?').run(
      id,
      interaction.user.id
    );
  } else if (existing) {
    db.prepare(
      'UPDATE suggestion_votes SET vote = ? WHERE suggestion_id = ? AND user_id = ?'
    ).run(action, id, interaction.user.id);
  } else {
    db.prepare(
      'INSERT INTO suggestion_votes (suggestion_id, user_id, vote) VALUES (?, ?, ?)'
    ).run(id, interaction.user.id, action);
  }

  const up = db
    .prepare(
      `SELECT COUNT(*) AS n FROM suggestion_votes WHERE suggestion_id = ? AND vote = 'up'`
    )
    .get(id).n;
  const down = db
    .prepare(
      `SELECT COUNT(*) AS n FROM suggestion_votes WHERE suggestion_id = ? AND vote = 'down'`
    )
    .get(id).n;

  db.prepare('UPDATE suggestions SET upvotes = ?, downvotes = ? WHERE id = ?').run(up, down, id);

  const embed = EmbedBuilder.from(interaction.message.embeds[0]);
  const others = (embed.data.fields || []).filter((f) => f.name !== 'Votes');
  embed.setFields([...others, { name: 'Votes', value: `👍 ${up} • 👎 ${down}`, inline: true }]);

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`vote:up:${id}`)
      .setLabel(`👍 ${up}`)
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId(`vote:down:${id}`)
      .setLabel(`👎 ${down}`)
      .setStyle(ButtonStyle.Secondary)
  );

  await interaction.update({ embeds: [embed], components: [row] });
}

module.exports = {
  handleSuggestion,
  handleSuggestionButton,
  handleSuggestionVote,
  isDeveloper,
};
