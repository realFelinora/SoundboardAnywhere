/*
 * SoundboardAnywhere, a Vencord userplugin
 * Copyright (c) 2026 Felinora
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import { Logger } from "@utils/Logger";
import definePlugin, { OptionType } from "@utils/types";
import { findByPropsLazy } from "@webpack";
import { ChannelStore, UserStore } from "@webpack/common";

const logger = new Logger("SoundboardAnywhere");
const PremiumUtils = findByPropsLazy("_canUseSoundboardEverywhere");

interface Sound {
    soundId: string;
    guildId: string;
    volume?: number;
}

const settings = definePluginSettings({
    volume: {
        type: OptionType.SLIDER,
        description: "Volume of the sounds others hear (%)",
        markers: [0, 50, 100, 150, 200],
        default: 100
    },
    localVolume: {
        type: OptionType.SLIDER,
        description: "Volume of the sounds you hear yourself (%)",
        markers: [0, 25, 50, 75, 100],
        default: 60
    }
});

let ctx: AudioContext | null = null;
let bus: GainNode;
let monitor: GainNode;
let mix: { source: MediaStreamAudioSourceNode; output: MediaStreamAudioDestinationNode; } | null = null;
const buffers = new Map<string, Promise<AudioBuffer>>();

function getContext() {
    if (!ctx) {
        ctx = new AudioContext();
        bus = ctx.createGain();
        monitor = ctx.createGain();
        bus.connect(monitor).connect(ctx.destination);
    }
    monitor.gain.value = settings.store.localVolume / 100;
    return ctx;
}

function stopMix() {
    if (!mix) return;
    mix.source.disconnect();
    bus.disconnect(mix.output);
    mix = null;
}

function loadSound(id: string) {
    let buffer = buffers.get(id);
    if (!buffer) {
        buffer = fetch(`https://cdn.discordapp.com/soundboard-sounds/${id}`)
            .then(r => r.arrayBuffer())
            .then(b => getContext().decodeAudioData(b));
        buffer.catch(() => buffers.delete(id));
        buffers.set(id, buffer);
    }
    return buffer;
}

async function play(sound: Sound) {
    const ac = getContext();
    if (ac.state !== "running") await ac.resume();

    const node = ac.createBufferSource();
    node.buffer = await loadSound(sound.soundId);
    const gain = ac.createGain();
    gain.gain.value = (sound.volume ?? 1) * settings.store.volume / 100;
    node.connect(gain).connect(bus);
    node.onended = () => gain.disconnect();
    node.start();
}

export default definePlugin({
    name: "SoundboardAnywhere",
    description: "Play soundboard sounds from any of your servers in any voice channel, without Nitro. Others hear them through your microphone.",
    authors: [{ name: "Felinora", id: 0n }],
    settings,

    patches: [
        {
            // Show sounds from all servers as usable in the soundboard
            find: "canUseCustomStickersEverywhere:",
            replacement: {
                match: /canUseSoundboardEverywhere:/,
                replace: "$&()=>true,_$&"
            }
        },
        {
            // Mix the sound bus into the microphone after noise suppression, so Krisp doesn't filter the sounds
            find: '"failure creating krisp node"',
            replacement: {
                match: /(?<=return )(?=this\.updateMode\(\),this\.updateAudioTracks\(\),this\.emit\("permission",!0\))/,
                replace: "this.stream=$self.mixStream(this.stream),"
            }
        },
        {
            // Play sounds Discord would reject through the microphone instead of sending them
            find: ".SEND_SOUNDBOARD_SOUND(",
            replacement: {
                match: /function \i\((\i),(\i),\i,\i\)\{(?=\(0,\i\.\i\)\(\2,\1\),function\(\i,\i,\i,\i,\i\)\{let \i=null!=\i\.emojiId)/,
                replace: "$&if($self.handlePlay($1,$2))return;"
            }
        }
    ],

    handlePlay(sound: Sound, channelId: string) {
        try {
            if (sound.guildId === "0" || sound.guildId === ChannelStore.getChannel(channelId)?.guild_id) return false;
            if (PremiumUtils._canUseSoundboardEverywhere(UserStore.getCurrentUser())) return false;
            if (!mix) return false;

            play(sound).catch(e => logger.error("Failed to play sound", e));
            return true;
        } catch (e) {
            logger.error("Failed to handle soundboard sound", e);
            return false;
        }
    },

    mixStream(stream: MediaStream) {
        try {
            const ac = getContext();
            stopMix();
            const source = ac.createMediaStreamSource(stream);
            const output = ac.createMediaStreamDestination();
            source.connect(output);
            bus.connect(output);
            mix = { source, output };
            return output.stream;
        } catch (e) {
            logger.error("Failed to mix microphone", e);
            return stream;
        }
    },

    stop() {
        stopMix();
    }
});
