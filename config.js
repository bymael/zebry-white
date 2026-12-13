require('dotenv').config();

const required = [
  'DISCORD_TOKEN',
  'CLIENT_ID',
  'CHANNEL_COMMANDS_ID',
  'CHANNEL_PENDING_ID',
  'CHANNEL_VALIDATED_ID',
];
for (const key of required) {
  if (!process.env[key]) {
    console.error(`❌ Variable d'environnement manquante : ${key}`);
    process.exit(1);
  }
}

module.exports = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  prefix: process.env.PREFIX || '+', // fallback si aucun préfixe en DB
  streamUrl: process.env.STREAM_URL || 'https://twitch.tv/zebry',
  status: { text: 'Zebry Dev 1.0', type: 'Streaming' },
  channels: {
    commands: process.env.CHANNEL_COMMANDS_ID,
    pending: process.env.CHANNEL_PENDING_ID,
    validated: process.env.CHANNEL_VALIDATED_ID,
  },
  roles: {
    developer: process.env.ROLE_DEVELOPER_ID || null,
  },
};
