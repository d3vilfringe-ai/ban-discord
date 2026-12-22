const { PermissionFlagsBits } = require("discord.js");

const BAN_DELAY_MS = 1500;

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

  if (!message.member.permissions.has(PermissionFlagsBits.BanMembers)) {
    await message.reply("Você precisa da permissão **Banir membros** para usar este comando.");
    return;
  }

  const members = await message.guild.members.fetch({ withPresences: true });
  const offlineMembers = members.filter(
    (member) => member.presence?.status === "offline",
  );
  const bannableMembers = offlineMembers.filter((member) => member.bannable);

  if (!confirmar) {
    await message.reply(
      `Simulação: encontrei **${offlineMembers.size}** membro(s) offline; ` +
        `**${bannableMembers.size}** podem ser banidos pelo bot. ` +
        "Nenhuma ação foi executada. Use `x!ban --confirmar` para confirmar.",
    );
    return;
  }

  if (bannableMembers.size === 0) {
    await message.reply(
      `Nenhum membro offline pode ser banido. ` +
        `${offlineMembers.size} membro(s) offline encontrado(s).`,
    );
    return;
  }

  await message.reply(
    `Execução confirmada: iniciando o banimento de ${bannableMembers.size} membro(s) offline.`,
  );

  let banned = 0;
  let failed = 0;
  let attempted = 0;

  for (const member of bannableMembers.values()) {
    try {
      await member.ban({
        reason: `Banimento de membro offline solicitado por ${message.author.tag} (${message.author.id}).`,
      });
      banned += 1;
    } catch (error) {
      failed += 1;
      console.error(`Falha ao banir ${member.id}:`, error);
    }

    attempted += 1;
    if (attempted < bannableMembers.size) {
      await delay(BAN_DELAY_MS);
    }
  }

  await message.channel.send(
    `Concluído: **${banned}** banido(s), **${failed}** falha(s). ` +
      `${offlineMembers.size - bannableMembers.size} membro(s) offline não eram baníveis pelo bot.`,
  );
}

module.exports = { execute };
