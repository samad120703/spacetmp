import { SlashCommandBuilder, PermissionFlagsBits } from "discord.js";
import fs from "fs";
import config from "../config.json" assert { type: "json" };
import { createPanel } from "../utils/panel.js";

export default {
  data: new SlashCommandBuilder()
    .setName("setup")
    .setDescription("Setup the VC where the bot will live")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addChannelOption(option =>
      option
        .setName("voicechannel")
        .setDescription("Select the voice channel")
        .setRequired(true)
    ),
  async execute(interaction, client) {
    const channel = interaction.options.getChannel("voicechannel");

    if (channel.type !== 2) { // 2 = Voice Channel
      return interaction.reply({ content: "❌ Please select a valid **voice channel**.", ephemeral: true });
    }

    // Save channel ID to config.json
    config.vcChannelId = channel.id;
    fs.writeFileSync("./config.json", JSON.stringify(config, null, 2));

    // Try joining VC
    try {
      await channel.join();
    } catch (e) {
      console.log("Joining VC is handled differently in Discord.js, bot doesn’t need to play sound.");
    }

    // Send panel in VC chat
    await channel.send(createPanel(client));

    await interaction.reply(`✅ Setup complete! Control panel sent in <#${channel.id}>`);
  }
};
