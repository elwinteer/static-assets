'use strict';
/* Programas relacionados con jugar que se reconocen solos cuando están instalados.
   Cada renglón: Nombre | procesos (el primero es el principal) | otros nombres con los que figura en Windows o Steam.
   Los renglones con # son las zonas en las que se agrupan.
   Se compara el nombre completo del acceso directo o del instalador, o el .exe; nunca una parte del nombre. */
const RAW = `
# Launchers y tiendas
Steam|steam.exe
Epic Games Launcher|epicgameslauncher.exe|epic games store
GOG Galaxy|galaxyclient.exe
EA app|eadesktop.exe|ea;ea desktop
Origin|origin.exe
Ubisoft Connect|upc.exe,ubisoftconnect.exe|uplay
Battle.net|battle.net.exe|battlenet
Riot Client|riotclientservices.exe,riotclientux.exe
Rockstar Games Launcher|launcherpatcher.exe,rockstargameslauncher.exe
Amazon Games|amazon games.exe|amazon games ui
Bethesda.net Launcher|bethesdanetlauncher.exe
itch|itch.exe|itch.io
Humble App|humble app.exe
Legacy Games Launcher|legacy games launcher.exe
Indiegala Client|igclient.exe
Wargaming.net Game Center|wgc.exe|wargaming game center
HoYoPlay|hyp.exe
Playnite|playnite.desktopapp.exe,playnite.fullscreenapp.exe
LaunchBox|launchbox.exe,bigbox.exe
GameSave Manager|gs_mngr_3.exe
Heroic Games Launcher|heroic.exe|heroic
Hydra Launcher|hydra.exe|hydra
Prism Launcher|prismlauncher.exe
MultiMC|multimc.exe
Modrinth App|modrinth app.exe
ATLauncher|atlauncher.exe
Minecraft Launcher|minecraftlauncher.exe,minecraft.exe
Overwolf|overwolf.exe
Flashpoint Launcher|flashpoint.exe|flashpoint;bluemaxima's flashpoint;flashpoint infinity
# Chat
Discord|discord.exe
Discord PTB|discordptb.exe
Discord Canary|discordcanary.exe
Vesktop|vesktop.exe
TeamSpeak|teamspeak.exe,ts3client_win64.exe,ts3client_win32.exe|teamspeak 3 client;teamspeak 3;teamspeak client
Mumble|mumble.exe|mumble client
Guilded|guilded.exe
Element|element.exe
# Grabación y streaming
OBS Studio|obs64.exe,obs32.exe
Streamlabs Desktop|streamlabs obs.exe,streamlabs desktop.exe|streamlabs obs;streamlabs
XSplit Broadcaster|xsplit.core.exe
XSplit Gamecaster|xsplit.gamecaster.exe
PRISM Live Studio|prismlivestudio.exe
TikTok LIVE Studio|tiktok live studio.exe
Twitch Studio|twitchstudio.exe
Meld Studio|meldstudio.exe
Medal|medal.exe|medal.tv
Outplayed|outplayed.exe
SteelSeries Moments|steelseriesmoments.exe
Action!|action.exe|mirillis action!
Bandicam|bdcam.exe
Fraps|fraps.exe
Dxtory|dxtory.exe
NVIDIA Broadcast|nvidia broadcast.exe|nvidia broadcast app
VTube Studio|vtube studio.exe
VSeeFace|vseeface.exe
Animaze|animaze.exe|animaze by facerig
ShareX|sharex.exe
# Rendimiento
NVIDIA App|nvidia app.exe
NVIDIA GeForce Experience|nvidia geforce experience.exe|geforce experience
AMD Software|radeonsoftware.exe|amd software: adrenalin edition;amd radeon software
Intel Graphics Software|intelgraphicssoftware.exe|intel graphics command center
Intel Arc Control|arccontrol.exe
AMD Ryzen Master|amd ryzen master.exe|ryzen master
Intel Extreme Tuning Utility|xtuuilauncher.exe,perftune.exe|intel(r) extreme tuning utility
Razer Cortex|razercortex.exe
MSI Afterburner|msiafterburner.exe
RivaTuner Statistics Server|rtss.exe
EVGA Precision X1|precisionx_x64.exe,precisionx1.exe
ASUS GPU Tweak III|gputweakiii.exe|gpu tweak iii
CapFrameX|capframex.exe
FPS Monitor|fpsmonitor.exe
CPUCores|cpucores.exe|cpucores :: maximize your fps
NVIDIA FrameView|frameview_x64.exe|frameview
HWiNFO|hwinfo64.exe,hwinfo32.exe|hwinfo64;hwinfo32;hwinfo® 64;hwinfo (r) 64
HWMonitor|hwmonitor.exe,hwmonitor_x64.exe,hwmonitor_x32.exe|cpuid hwmonitor
HWMonitor Pro|hwmonitorpro_x64.exe|cpuid hwmonitor pro
CPU-Z|cpuz.exe,cpuz_x64.exe|cpuid cpu-z
GPU-Z|gpu-z.exe|techpowerup gpu-z
Core Temp|core temp.exe
Open Hardware Monitor|openhardwaremonitor.exe
Libre Hardware Monitor|librehardwaremonitor.exe
AIDA64|aida64.exe|aida64 extreme
Speccy|speccy64.exe,speccy.exe
Fan Control|fancontrol.exe|fancontrol
SpeedFan|speedfan.exe
Argus Monitor|argusmonitor.exe
Process Lasso|processlasso.exe
ParkControl|parkcontrol.exe
ThrottleStop|throttlestop.exe
Quick CPU|quickcpu.exe
Intelligent Standby List Cleaner|islc.exe,intelligent standby list cleaner iso.exe|islc
3DMark|3dmark.exe
PCMark 10|pcmark10.exe
Cinebench|cinebench.exe
Unigine Heaven|heaven.exe|heaven benchmark;unigine heaven benchmark
Unigine Superposition|superposition.exe|superposition benchmark;unigine superposition benchmark
FurMark|furmark.exe,furmark_gui.exe|geeks3d furmark;furmark 2
OCCT|occt.exe
CrystalDiskInfo|diskinfo64.exe,diskinfo32.exe
CrystalDiskMark|diskmark64.exe,diskmark32.exe
# Imagen
Lossless Scaling|losslessscaling.exe
Magpie|magpie.exe
Borderless Gaming|borderlessgaming.exe
Special K|skif.exe|special k launcher
DLSS Swapper|dlss swapper.exe
DLSS Updater|dlss_updater.exe
Crosshair X|crosshairx.exe
NVIDIA Profile Inspector|nvidiaprofileinspector.exe
# Mandos y periféricos
Logitech G HUB|lghub.exe|lghub
Logitech Gaming Software|lcore.exe
Logi Options+|logioptionsplus.exe
Razer Synapse|razerappengine.exe,razer synapse 3.exe|razer synapse 3;razer synapse 4
Razer Axon|razeraxon.exe
Corsair iCUE|icue.exe|icue;corsair icue 5 software;corsair icue 4 software;icue 5
SteelSeries GG|steelseriesgg.exe,steelseriesggclient.exe
SteelSeries Engine|steelseriesengine3client.exe|steelseries engine 3
HyperX NGENUITY|hyperxngenuity.exe|ngenuity
ROCCAT Swarm|roccat_swarm.exe|roccat swarm ii
Turtle Beach Swarm II|turtle beach swarm ii.exe
Glorious Core|glorious core.exe
Redragon|redragon.exe
Attack Shark|attack shark.exe
Wootility|wootility.exe
Armoury Crate|armourycrate.exe
MSI Center|msi center.exe
GIGABYTE Control Center|gcc.exe
Dragon Center|dragoncenter.exe
Alienware Command Center|awcc.exe
Lenovo Vantage|lenovovantage.exe
Legion Toolkit|lenovo legion toolkit.exe|lenovo legion toolkit
OMEN Gaming Hub|omencommandcenterbackground.exe
PredatorSense|predatorsense.exe
NitroSense|nitrosense.exe
G-Helper|ghelper.exe
Handheld Companion|handheldcompanion.exe
NZXT CAM|nzxt cam.exe
Cooler Master MasterPlus|masterplus.exe|masterplus+;masterplus
L-Connect 3|l-connect 3.exe
TT RGB Plus|tt rgb plus.exe
SignalRGB|signalrgb.exe
OpenRGB|openrgb.exe
Elgato Stream Deck|streamdeck.exe|stream deck
Elgato Wave Link|wavelink.exe|wave link
Elgato Camera Hub|camera hub.exe|camera hub
Elgato 4K Capture Utility|4kcaptureutility.exe|4k capture utility
Touch Portal|touchportal.exe
Playstation Accessories|playstationaccessories.exe
DS4Windows|ds4windows.exe
DualSenseX|dualsensex.exe,dsx.exe|dsx
reWASD|rewasd.exe
JoyToKey|joytokey.exe
Xpadder|xpadder.exe
AntiMicroX|antimicrox.exe
Controller Companion|controllercompanion.exe
InputMapper|inputmapper.exe
BetterJoy|betterjoyforcemu.exe
JoyShockMapper|joyshockmapper.exe
x360ce|x360ce.exe
UCR|ucr.exe|universal control remapper
# Mods
CurseForge|curseforge.exe
Vortex|vortex.exe|vortex mod manager
Mod Organizer 2|modorganizer.exe|mod organizer
Nexus Mod Manager|nexusclient.exe
Nexus Mods App|nexusmods.app.exe
r2modman|r2modman.exe
Thunderstore Mod Manager|thunderstore mod manager.exe
Fluffy Mod Manager|modmanager.exe
WeMod|wemod.exe|wand
Cheat Engine|cheatengine-x86_64-sse4-avx2.exe,cheatengine-x86_64.exe,cheatengine-i386.exe
Plitch|plitch.exe
OpenIV|openiv.exe
LOOT|loot.exe
Gale|gale.exe
Satisfactory Mod Manager|satisfactory mod manager.exe
# Juego remoto y red
Sunshine|sunshine.exe
Apollo|apollo.exe
Moonlight|moonlight.exe|moonlight game streaming client
GeForce NOW|geforcenow.exe|nvidia geforce now
Parsec|parsecd.exe
Steam Link|steamlink.exe
Chiaki|chiaki.exe
chiaki-ng|chiaki-ng.exe
PS Remote Play|remoteplay.exe|playstation remote play
PlayStation Plus|pspluslauncher.exe|playstation plus pc
Rainway|rainway.exe
Hamachi|hamachi-2-ui.exe|logmein hamachi
Radmin VPN|rvrvpngui.exe
ZeroTier|zerotier_desktop_ui.exe|zerotier one
Tailscale|tailscale-ipn.exe
playit.gg|playit.exe|playit
ExitLag|exitlag.exe
NoPing|noping.exe
GearUP Booster|gearup_booster.exe|gearup
LagoFast|lagofast.exe
WTFast|wtfast.exe
# Audio y voz
Voicemod|voicemod.exe,voicemoddesktop.exe
Voice.ai|voiceai.exe
MorphVOX|morphvoxpro.exe,morphvoxjr.exe|morphvox pro;morphvox junior
Clownfish Voice Changer|clownfishvoicechanger.exe
Soundpad|soundpad.exe
Voicemeeter|voicemeeter.exe,voicemeeter_x64.exe
Voicemeeter Banana|voicemeeterpro.exe,voicemeeterpro_x64.exe
Voicemeeter Potato|voicemeeter8.exe,voicemeeter8x64.exe
Dolby Access|dolbyaccess.exe
FxSound|fxsound.exe
Peace|peace.exe|peace equalizer
Krisp|krisp.exe
Boom 3D|boom3d.exe
EarTrumpet|eartrumpet.exe
# Personalización
Wallpaper Engine|wallpaper64.exe,wallpaper32.exe
Lively Wallpaper|lively.exe
Rainmeter|rainmeter.exe
DisplayFusion|displayfusion.exe
Microsoft PowerToys|powertoys.exe|powertoys;powertoys (preview)
TranslucentTB|translucenttb.exe
DisplayMagician|displaymagician.exe
# Realidad virtual
Virtual Desktop Streamer|virtualdesktop.streamer.exe
Meta Quest Link|oculusclient.exe|meta horizon link;oculus
SteamVR|vrmonitor.exe
Virtual Desktop|virtual desktop.exe
XSOverlay|xsoverlay.exe
OVR Toolkit|ovr toolkit.exe
fpsVR|fpsvr.exe
Desktop+|desktopplus.exe
ALVR|alvr dashboard.exe
# Emuladores
RetroArch|retroarch.exe
Steam ROM Manager|steam rom manager.exe
ES-DE|es-de.exe|emulationstation desktop edition;emulationstation
RetroBat|retrobat.exe
EmuDeck|emudeck.exe
PCSX2|pcsx2-qt.exe,pcsx2-qtx64.exe,pcsx2.exe
RPCS3|rpcs3.exe
DuckStation|duckstation-qt-x64-releaseltcg.exe,duckstation-qt-x64-releaseltcg-sse2.exe
ePSXe|epsxe.exe
shadPS4|shadps4.exe,shadps4qtlauncher.exe|shadps4 qt launcher
PPSSPP|ppssppwindows64.exe,ppssppwindows.exe|ppsspp (64-bit)
Vita3K|vita3k.exe
Dolphin|dolphin.exe|dolphin emulator
Cemu|cemu.exe
Ryujinx|ryujinx.exe
Eden|eden.exe
Citron|citron.exe
yuzu|yuzu.exe
Suyu|suyu.exe
Azahar|azahar.exe
Citra|citra-qt.exe
melonDS|melonds.exe
DeSmuME|desmume.exe
mGBA|mgba.exe
VisualBoyAdvance-M|visualboyadvance-m.exe
Snes9x|snes9x-x64.exe,snes9x.exe
bsnes|bsnes.exe
Mesen|mesen.exe
FCEUX|fceux64.exe,fceux.exe
Project64|project64.exe
simple64|simple64-gui.exe
Rosalie's Mupen GUI|rmg.exe
ares|ares.exe
Kega Fusion|fusion.exe
Flycast|flycast.exe
Redream|redream.exe
xemu|xemu.exe
Xenia|xenia.exe
Xenia Canary|xenia_canary.exe
Xenia Manager|xeniamanager.exe
ScummVM|scummvm.exe
DOSBox|dosbox.exe
DOSBox Staging|dosbox-staging.exe
DOSBox-X|dosbox-x.exe
BizHawk|emuhawk.exe|emuhawk
MAME|mame.exe
TeknoParrot|teknoparrotui.exe
BlueStacks|hd-player.exe|bluestacks 5;bluestacks app player
LDPlayer|dnplayer.exe|ldplayer9;ldplayer 9
NoxPlayer|nox.exe|nox
MEmu|memu.exe|memu play
MuMuPlayer|mumuplayer.exe,mumunxmain.exe|mumu player 12
Google Play Games|googleplaygames.exe,crosvm.exe
`;
/* mismo nombre sin versión, arquitectura ni símbolos */
const norm = (s) => String(s || '').toLowerCase().replace(/[®™©]/g, '').replace(/\s*[([](?:x?(?:64|86|32)(?:[- ]?bits?)?|64-?bits?|32-?bits?|user|current user|all users|remove only)[)\]]/g, '').replace(/\s+(?:versi[oó]n|version)?\s*v?\d+(?:\.\d+)+\S*$/, '').replace(/\s+x64$/, '').replace(/\s+/g, ' ').trim();
/* procesos con nombres demasiado comunes: solo valen si además coincide el nombre */
const VAGUE = new Set(['launcherpatcher.exe', 'modmanager.exe', 'action.exe', 'fusion.exe', 'gale.exe', 'eden.exe', 'apollo.exe', 'peace.exe', 'hydra.exe', 'origin.exe', 'element.exe', 'heaven.exe', 'superposition.exe', 'minecraft.exe', 'citron.exe', 'gcc.exe', 'ares.exe', 'ucr.exe', 'loot.exe', 'nox.exe', 'dolphin.exe', 'medal.exe', 'flashpoint.exe', 'redragon.exe', 'dsx.exe', 'hyp.exe', 'remoteplay.exe']);
const LIST = [], CATS = [], NAMES = new Map(), EXES = new Map();
for (const l of RAW.trim().split('\n')) {
  if (l[0] === '#') { CATS.push(l.slice(2)); continue; }
  const [name, ex, al] = l.split('|'), run = ex.split(','), p = { k: name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, ''), name, run, cat: CATS[CATS.length - 1] };
  LIST.push(p); for (const n of [name, ...(al ? al.split(';') : [])]) if (!NAMES.has(norm(n))) NAMES.set(norm(n), p); for (const e of run) if (!VAGUE.has(e) && !EXES.has(e)) EXES.set(e, p);
}
const byName = (n) => NAMES.get(norm(n)) || null, byExe = (e) => EXES.get(String(e || '').toLowerCase()) || null, byKey = (k) => LIST.find((x) => x.k === k) || null;
/* los que se instalan desde Steam: ahí el nombre se compara solo con estos, para no confundirlos con un juego */
const STEAM = new Set(['lossless scaling', 'wallpaper engine', 'obs studio', 'soundpad', 'steamvr', 'retroarch', '3dmark', 'pcmark 10', 'borderless gaming', 'vtube studio', 'dsx', 'displayfusion', 'controller companion', 'animaze by facerig', 'voicemod', 'virtual desktop', 'virtual desktop streamer', 'xsoverlay', 'ovr toolkit', 'fpsvr', 'desktop+', 'fps monitor', 'cpucores :: maximize your fps', 'crosshair x', 'steam link']);
module.exports = { STEAM, CATS, LIST, norm, byName, byExe, byKey };
