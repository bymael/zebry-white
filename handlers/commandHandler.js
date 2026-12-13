const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');
const config = require('../config');

async function loadCommands(client) {
  const dir = path.join(__dirname, '..', 'commands');
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js'));
  for (const file of files) {
    const mod = require(path.join(dir, file));
    if (mod?.data?.name && typeof mod.execute === 'function') {
      client.commands.set(mod.data.name, mod);
    } else {
      console.warn(`⚠️ Commande invalide ignorée : ${file}`);
    }
  }
  console.log(`📦 ${client.commands.size} commande(s) chargée(s).`);
}

async function registerCommands() {
  const rest = new REST({ version: '10' }).setToken(config.token);
  const body = [...require('discord.js').version ? [] : []]; // noop
  const commands = [];
  const dir = path.join(__dirname, '..', 'commands');
  if (fs.existsSync(dir)) {
    for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.js'))) {
      const mod = require(path.join(dir, file));
      if (mod?.data) commands.push(mod.data);
    }
  }
  console.log('🔄 Enregistrement des commandes slash…');
  await rest.put(Routes.applicationCommands(config.clientId), { body: commands });
  console.log(`✅ ${commands.length} commande(s) enregistrée(s).`);
}

module.exports = { loadCommands, registerCommands };
