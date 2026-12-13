const {
  Client,
  GatewayIntentBits,
  Collection,
  ActivityType,
  Events,
} = require('discord.js');
const config = require('./config');
const db = require('./database');
const { loadCommands, registerCommands } = require('./handlers/commandHandler');
const {
  handleSuggestion,
  handleSuggestionButton,
  handleSuggestionVote,
} = require('./features/suggestions');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.commands = new Collection();

(async () => {
  await loadCommands(client);
  await registerCommands();
  await client.login(config.token);
})();

client.once(Events.ClientReady, (c) => {
  console.log(`✅ Zebry White en ligne : ${c.user.tag}`);
  c.user.setPresence({
    activities: [
      { name: config.status.text, type: ActivityType.Streaming, url: config.streamUrl },
    ],
    status: 'online',
  });
});

/* ─────────── Messages : ping, préfixe, suggestions ─────────── */
client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot || !message.guild) return;

  // Préfixe DU SERVEUR (fallback .env)
  const prefix = db.getGuildPrefix(message.guild.id);

  // 1) Réponse au ping
  if (message.mentions.has(client.user) && message.content.trim().length <= 30) {
    return message
      .reply({
        content: `👋 Mon préfixe actuel sur ce serveur est \`${prefix}\`. Tapez \`${prefix}help\` pour l'aide.`,
      })
      .catch(() => {});
  }

  // 2) +help
  if (message.content.trim() === `${prefix}help`) {
    return message
      .reply({
        content: [
          `**Commandes (préfixe \`${prefix}\`)**`,
          `• \`${prefix}suggest <message>\` — Proposer une idée`,
          `• \`${prefix}help\` — Cette aide`,
          `• \`/setprefix <nouveau>\` — Changer le préfixe *(admin)*`,
          '',
          `**Slash** : \`/mybots\`, \`/changelog\`, \`/price\`, \`/buybot\`, \`/renewbot\`, \`/changetoken\`, \`/recup\`, \`/zebry\``,
        ].join('\n'),
      })
      .catch(() => {});
  }

  // 3) +suggest
  if (message.content.startsWith(`${prefix}suggest `)) {
    return handleSuggestion(message);
  }
});

/* ─────────── Interactions : slash + boutons ─────────── */
client.on(Events.InteractionCreate, async (interaction) => {
  try {
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;
      return await command.execute(interaction);
    }

    if (interaction.isButton()) {
      const [scope, ...rest] = interaction.customId.split(':');
      const payload = rest.join(':');
      if (scope === 'suggest') return handleSuggestionButton(interaction, payload);
      if (scope === 'vote') return handleSuggestionVote(interaction, payload);
    }
  } catch (err) {
    console.error('[InteractionCreate]', err);
    const reply = { content: '❌ Une erreur interne est survenue.', ephemeral: true };
    if (interaction.replied || interaction.deferred) {
      interaction.followUp(reply).catch(() => {});
    } else {
      interaction.reply(reply).catch(() => {});
    }
  }
});

/* ─────────── Garde-fous ─────────── */
process.on('unhandledRejection', (r) => console.error('[unhandledRejection]', r));
process.on('uncaughtException', (e) => console.error('[uncaughtException]', e));
