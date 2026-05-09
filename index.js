// index.js
// Discord VC 24/7 Bot - super ringan
// Node.js + discord.js v14
require("dotenv").config();
const {
  Client,
  GatewayIntentBits,
} = require("discord.js");

const {
  joinVoiceChannel,
  VoiceConnectionStatus,
  entersState,
} = require("@discordjs/voice");

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

const TOKEN = process.env.TOKEN;
const GUILD_ID = process.env.GUILD_ID;
const CHANNEL_ID = process.env.CHANNEL_ID;

let connection;

client.once("ready", async () => {
  console.log(`Logged in as ${client.user.tag}`);

  const guild = client.guilds.cache.get(GUILD_ID);

  if (!guild) {
    console.log("Guild tidak ditemukan");
    return;
  }

  const channel = guild.channels.cache.get(CHANNEL_ID);

  if (!channel) {
    console.log("Voice channel tidak ditemukan");
    return;
  }

  connectVC(channel);
});

// connect voice
async function connectVC(channel) {
  try {
    connection = joinVoiceChannel({
      channelId: channel.id,
      guildId: channel.guild.id,
      adapterCreator: channel.guild.voiceAdapterCreator,
      selfDeaf: true,
      selfMute: true,
    });

    connection.on("stateChange", async (_, newState) => {
      if (newState.status === VoiceConnectionStatus.Disconnected) {
        console.log("Disconnected, reconnecting...");

        try {
          await Promise.race([
            entersState(connection, VoiceConnectionStatus.Signalling, 5000),
            entersState(connection, VoiceConnectionStatus.Connecting, 5000),
          ]);
        } catch {
          connectVC(channel);
        }
      }
    });

    console.log(`Connected to VC: ${channel.name}`);
  } catch (err) {
    console.error(err);
  }
}

// anti sleep ping
setInterval(() => {
  console.log("Bot alive:", new Date().toLocaleTimeString());
}, 300000);

client.login(TOKEN);