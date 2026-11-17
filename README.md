<div align="center">

# 🔊 SoundboardAnywhere

**A [Vencord](https://vencord.dev) userplugin: play soundboard sounds from any of your servers in any voice channel, without Nitro.**

*Bütün sunucularındaki ses tahtası seslerini her sesli kanalda çal, Nitro olmadan. Türkçe açıklama aşağıda.*

</div>

---

## How it works

Discord only lets Nitro users play sounds from other servers; without Nitro the server rejects the request. This plugin works around that on the client:

- Discord's **own soundboard** shows the sounds from all your servers as usable.
- When you click a sound Discord would reject, it is **mixed into your microphone** instead of being sent to Discord. Others hear it like your voice.
- The mixing happens **after noise suppression**, so Krisp doesn't filter the sounds, and Discord's voice activity detection picks them up.
- Sounds from the current server and Discord's default sounds still play the normal way.
- It respects the server's **Use External Sounds** permission. When you're muted, the sounds are muted too.

Settings: how loud the sounds are for others, and how loud you hear them yourself.

### Limitations

- **Web and [Vesktop](https://github.com/Vencord/Vesktop) only.** The official Discord desktop app uses a native voice engine, so the plugin isn't loaded there (that's what the `.web` suffix of the folder does).
- People who disabled the soundboard **still hear these sounds**, because they arrive as microphone audio. Please be considerate.
- If you were already in a voice channel when you enabled the plugin, leave and rejoin.

## Installation

Userplugins need a Vencord built from source. See Vencord's guide: <https://docs.vencord.dev/installing/custom-plugins/>

```sh
git clone https://github.com/Vendicated/Vencord
cd Vencord
pnpm install

# put the plugin into the userplugins folder
git clone https://github.com/realFelinora/SoundboardAnywhere /tmp/SoundboardAnywhere
mkdir -p src/userplugins
cp -r /tmp/SoundboardAnywhere/soundboardAnywhere.web src/userplugins/

pnpm build        # Vesktop: point Vesktop's Vencord location to this folder's dist
pnpm buildWeb     # browser: load dist/chromium-unpacked as an unpacked extension
```

Then enable **SoundboardAnywhere** in Settings → Vencord → Plugins and reload Discord (Ctrl+R).

## ⚠️ Disclaimer

Client modifications like Vencord are against Discord's Terms of Service. This plugin doesn't send any extra requests to Discord, but use it at your own risk.

This plugin is **not** part of Vencord and isn't supported by the Vencord team. Please don't ask for help with it in Vencord's support channels; open an issue here instead.

---

## 🇹🇷 Türkçe

Discord, başka sunucuların ses tahtası seslerini sadece Nitro'lulara açıyor. Bu eklenti Discord'un **kendi ses tahtasında** bütün sunucularının seslerini kullanılabilir gösterir. Discord'un reddedeceği bir sese tıkladığında ses **mikrofonuna karıştırılır**, karşı taraf senin sesin gibi duyar.

- Ses, gürültü engellemeden (Krisp) **sonra** karışır, yani filtreye takılmaz.
- Sunucunun "harici ses kullanma" iznine uyar. Mikrofonun kapalıyken ses de gitmez.
- Sadece **tarayıcıda ve Vesktop'ta** çalışır. Resmî masaüstü uygulamasında yüklenmez.
- Ses tahtasını kapatmış kişiler de bu sesleri duyar, ölçülü kullan.
- Kurulum yukarıdaki gibi: Vencord'u kaynak koddan derleyip `soundboardAnywhere.web` klasörünü `src/userplugins/` içine koy.

Vencord gibi istemci değişiklikleri Discord'un kurallarına aykırıdır; kullanım kendi sorumluluğundadır.

## Credits

Made by **[realFelinora](https://github.com/realFelinora)**.

## License

[GPL-3.0-or-later](LICENSE), like Vencord.
