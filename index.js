require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  Partials,
} = require("discord.js");
const limparMortos = require("./commands/limparmortos");

const token = process.env.DISCORD_TOKEN;

if (!token) {
  throw new Error("Defina DISCORD_TOKEN no arquivo .env antes de iniciar o bot.");
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.Channel],
});

client.once("ready", () => {
  console.log(`Bot conectado como ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (message.author.bot || !message.content.startsWith("x!")) {
    return;
  }

  const [commandName] = message.content.slice(2).trim().split(/\s+/, 1);
  if (commandName?.toLowerCase() !== "ban") {
    return;
  }

  try {
    await limparMortos.execute(message);
  } catch (error) {
    console.error("Falha ao executar x!ban:", error);
    await message.reply("Não foi possível concluir o comando. Verifique os logs do bot.");
  }
});

client.login(token);
