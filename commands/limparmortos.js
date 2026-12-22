const { PermissionFlagsBits } = require("discord.js");

const KICK_DELAY_MS = 1500;

function delay(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function execute(message) {
  if (!message.guild || !message.member) {
    await message.reply("Este comando só pode ser usado em um servidor.");
    return;
  }

  const args = message.content.trim().split(/\s+/).slice(1);
  const confirmar = args.length === 1 && args[0] === "--confirmar";

  if (args.length > 0 && !confirmar) {
    await message.reply("Uso: `x!ban` para simular ou `x!ban --confirmar` para executar.");
    return;
  }

  if (!message.member.permissions.has(PermissionFlagsBits.KickMembers)) {
    await message.reply("Você precisa da permissão **Expulsar membros** para usar este comando.");
    return;
  }

  const members = await message.guild.members.fetch({ withPresences: true });
  const offlineMembers = members.filter(
    (member) => member.presence?.status === "offline",
  );
  const kickableMembers = offlineMembers.filter((member) => member.kickable);

  if (!confirmar) {
    await message.reply(
      `Simulação: encontrei **${offlineMembers.size}** membro(s) offline; ` +
        `**${kickableMembers.size}** podem ser expulsos pelo bot. ` +
        "Nenhuma ação foi executada. Use `x!ban --confirmar` para confirmar.",
    );
    return;
  }

  if (kickableMembers.size === 0) {
    await message.reply(
      `Nenhum membro offline pode ser expulso. ` +
        `${offlineMembers.size} membro(s) offline encontrado(s).`,
    );
    return;
  }

  await message.reply(
    `Execução confirmada: iniciando a expulsão de ${kickableMembers.size} membro(s) offline.`,
  );

  let kicked = 0;
  let failed = 0;
  let attempted = 0;

  for (const member of kickableMembers.values()) {
    try {
      await member.kick(
        `Expulsão de membro offline solicitada por ${message.author.tag} (${message.author.id}).`,
      );
      kicked += 1;
    } catch (error) {
      failed += 1;
      console.error(`Falha ao expulsar ${member.id}:`, error);
    }

    attempted += 1;
    if (attempted < kickableMembers.size) {
      await delay(KICK_DELAY_MS);
    }
  }

  await message.channel.send(
    `Concluído: **${kicked}** expulso(s), **${failed}** falha(s). ` +
      `${offlineMembers.size - kickableMembers.size} membro(s) offline não podiam ser expulsos pelo bot.`,
  );
}

module.exports = { execute };
