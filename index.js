const {
  Client,
  GatewayIntentBits,
  Collection,
  ActivityType,
  Events,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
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

  // 2) +help (Version Menu Déroulant)
  if (message.content.trim() === `${prefix}help`) {
    const embed = new EmbedBuilder()
      .setColor('#ED4245')
      .setTitle("Sur quoi avez vous besoin d'aide ?")
      .setDescription('**🦅 Zebry White**');

    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('help_menu')
      .setPlaceholder('Fais un choix')
      .addOptions(
        new StringSelectMenuOptionBuilder().setLabel('Commandes Générales').setValue('general').setEmoji('⚙️'),
        new StringSelectMenuOptionBuilder().setLabel('Suggestions').setValue('suggestions').setEmoji('💡'),
        new StringSelectMenuOptionBuilder().setLabel('Gestion des Bots').setValue('bots').setEmoji('🤖')
      );

    const row = new ActionRowBuilder().addComponents(selectMenu);

    return message.reply({ embeds: [embed], components: [row] }).catch(() => {});
  }

  // 3) +suggest
  if (message.content.startsWith(`${prefix}suggest `)) {
    return handleSuggestion(message);
  }
});

/* ─────────── Interactions : slash + boutons + menus ─────────── */
client.on(Events.InteractionCreate, async (interaction) => {
  try {
    // --- COMMANDES SLASH ---
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;
      return await command.execute(interaction);
    }

    // --- BOUTONS (Suggestions / Votes) ---
    if (interaction.isButton()) {
      const [scope, ...rest] = interaction.customId.split(':');
      const payload = rest.join(':');
      if (scope === 'suggest') return handleSuggestionButton(interaction, payload);
      if (scope === 'vote') return handleSuggestionVote(interaction, payload);
    }

    // --- MENU DÉROULANT (Aide) ---
    if (interaction.isStringSelectMenu() && interaction.customId === 'help_menu') {
      const choice = interaction.values[0];
      let helpEmbed = new EmbedBuilder().setColor('#5865F2').setTimestamp();

      if (choice === 'general') {
        helpEmbed
          .setTitle('⚙️ Commandes Générales')
          .setDescription(
            "Voici les commandes de base :\n\n" +
              '**`/help`** : Affiche ce menu\n' +
              '**`/setprefix <nouveau>`** : Change le préfixe du serveur *(Admin)*\n' +
              '**`+help`** : Affiche l\'aide en version texte\n\n' +
              '*(Mentionnez le bot pour voir le préfixe actuel)*'
          );
      } else if (choice === 'suggestions') {
        helpEmbed
          .setTitle('💡 Système de Suggestions')
          .setDescription(
            '**Comment proposer une idée ?**\n' +
              `Rendez-vous dans <#${config.channels.commands}> et tapez :\n` +
              '`+suggest <votre idée>`\n\n' +
              '**Que se passe-t-il ensuite ?**\n' +
              "• Les développeurs valident ou refusent l'idée.\n" +
              `• Si validée, elle apparaît dans <#${config.channels.validated}>.\n` +
              "• Les membres peuvent voter 👍 ou 👎 pour prioriser l'idée !"
          );
      } else if (choice === 'bots') {
        helpEmbed
          .setTitle('🤖 Gestion des Bots')
          .setDescription(
            '**`/buybot <token>`** : Enregistre un nouveau bot.\n' +
              '**`/mybots`** : Affiche la liste de vos bots et leurs liens.\n' +
              '**`/renewbot <id>`** : Renouvelle un bot pour 30 jours.\n' +
              "**`/changetoken <id> <token>`** : Modifie le token d'un bot.\n" +
              '**`/recup <code>`** : Récupère un bot sur un autre compte.'
          );
      }

      // Met à jour le message avec les détails, tout en gardant le menu en dessous
      await interaction.update({
        embeds: [helpEmbed],
      });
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
