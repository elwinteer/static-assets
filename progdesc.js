'use strict';
/* Descripción propia de cada programa de proglist.js (no se busca en ningún servicio) */
const RAW = `
Steam|La tienda y biblioteca de juegos de Valve. Reúne compras, partidas en la nube, logros, amigos y la Workshop.
Epic Games Launcher|El cliente de la tienda de Epic Games. Desde ahí se instalan los juegos comprados, los que se regalan cada semana y Fortnite.
GOG Galaxy|El cliente de GOG, la tienda de juegos sin DRM. También puede reunir bibliotecas de otras plataformas.
EA app|El cliente oficial de Electronic Arts, sucesor de Origin. Instala y actualiza los juegos de EA y da acceso a EA Play.
Origin|El cliente anterior de Electronic Arts, reemplazado por EA app.
Ubisoft Connect|El cliente de Ubisoft. Administra sus juegos, las recompensas y el progreso compartido entre plataformas.
Battle.net|El cliente de Blizzard, necesario para jugar World of Warcraft, Diablo, Overwatch y Call of Duty en PC.
Riot Client|El cliente de Riot Games para League of Legends, VALORANT, Teamfight Tactics y el resto de sus juegos.
Rockstar Games Launcher|El cliente de Rockstar Games, necesario para abrir GTA y Red Dead Redemption en PC.
Amazon Games|La biblioteca de Amazon para instalar los juegos incluidos con Prime Gaming.
Bethesda.net Launcher|El antiguo cliente de Bethesda, fuera de servicio desde que sus juegos pasaron a Steam.
itch|La aplicación de itch.io, la tienda de juegos independientes. Instala y mantiene actualizado lo descargado.
Humble App|La aplicación de Humble Bundle para instalar los juegos de Humble Choice.
Legacy Games Launcher|El cliente de Legacy Games, una tienda dedicada a los juegos casuales.
Indiegala Client|El cliente de IndieGala para instalar sus juegos gratuitos y los comprados en la tienda.
Wargaming.net Game Center|El centro de Wargaming para World of Tanks, World of Warships y sus otros títulos.
HoYoPlay|El cliente de HoYoverse para Genshin Impact, Honkai: Star Rail y Zenless Zone Zero.
Playnite|Un administrador de bibliotecas de código abierto que reúne juegos de todas las tiendas y emuladores.
LaunchBox|Una interfaz para organizar juegos de PC y emuladores con carátulas, datos y un modo de pantalla completa llamado Big Box.
GameSave Manager|Copia, restaura y traslada las partidas guardadas de los juegos de PC.
Heroic Games Launcher|Un cliente alternativo de código abierto para las bibliotecas de Epic, GOG y Amazon.
Hydra Launcher|Un launcher de código abierto con biblioteca propia, seguimiento de horas y logros.
Prism Launcher|Un launcher de Minecraft de código abierto que mantiene varias instalaciones separadas, cada una con sus mods.
MultiMC|Un launcher de Minecraft liviano, pensado para administrar varias instancias con versiones y mods distintos.
Modrinth App|El launcher de Modrinth para instalar mods y modpacks de Minecraft.
ATLauncher|Un launcher de Minecraft para instalar y crear modpacks.
Minecraft Launcher|El launcher oficial de Minecraft, para las ediciones Java y Bedrock.
Overwolf|Una plataforma de aplicaciones que se superponen a los juegos, como guías, estadísticas y grabadores.
Flashpoint Launcher|El launcher de Flashpoint Archive, el proyecto que preserva juegos y animaciones web de Flash y otras tecnologías.
Discord|Chat de voz, video y texto organizado en servidores. Es el más usado para hablar mientras se juega.
Discord PTB|La versión de prueba pública de Discord, que recibe las novedades antes que la estable.
Discord Canary|La versión experimental de Discord, con los cambios más recientes y menos probados.
Vesktop|Un cliente alternativo de Discord con Vencord incluido, más liviano y personalizable.
TeamSpeak|Chat de voz de baja latencia con servidores propios, usado por clanes y equipos.
Mumble|Chat de voz de código abierto, con muy baja latencia y audio posicional en algunos juegos.
Guilded|Una plataforma de chat para comunidades y equipos, con calendarios y torneos.
Element|Un cliente de mensajería cifrada y descentralizada basado en la red Matrix.
OBS Studio|Graba la pantalla y transmite en vivo. Es gratuito, de código abierto y permite armar escenas con varias fuentes.
Streamlabs Desktop|Una aplicación para transmitir basada en OBS, con alertas, plantillas y widgets incluidos.
XSplit Broadcaster|Un programa para transmitir y grabar con escenas, efectos y complementos.
XSplit Gamecaster|La versión simple de XSplit, pensada para transmitir y grabar partidas con poca configuración.
PRISM Live Studio|Una aplicación de Naver para transmitir a varias plataformas, con efectos y filtros.
TikTok LIVE Studio|El programa oficial de TikTok para transmitir en vivo desde la PC.
Twitch Studio|El programa oficial de Twitch para empezar a transmitir, ya sin desarrollo activo.
Meld Studio|Un programa moderno para transmitir y grabar, con salida horizontal y vertical a la vez.
Medal|Guarda clips de los mejores momentos de cada partida y permite editarlos y compartirlos.
Outplayed|Una aplicación de Overwolf que captura de forma automática las jugadas destacadas.
SteelSeries Moments|Captura y edita clips de partidas. Forma parte de SteelSeries GG.
Action!|Un grabador de pantalla y de juegos de Mirillis, con transmisión en vivo y poco impacto en el rendimiento.
Bandicam|Un grabador de pantalla y de juegos que genera archivos livianos con buena calidad.
Fraps|Un clásico para mostrar los FPS, tomar capturas y grabar juegos con DirectX.
Dxtory|Un grabador de juegos que captura directamente de la memoria de video, con varias pistas de audio.
NVIDIA Broadcast|Usa la placa RTX para quitar el ruido del micrófono y mejorar la cámara con fondos y seguimiento.
VTube Studio|Anima avatares Live2D con el movimiento del rostro, para transmitir como VTuber.
VSeeFace|Anima avatares 3D con seguimiento de rostro y manos usando una cámara común.
Animaze|Avatares animados en vivo para transmisiones y videollamadas, de los creadores de FaceRig.
ShareX|Toma capturas y graba la pantalla, con edición rápida y opciones para compartir. Es de código abierto.
NVIDIA App|El centro de control de las placas NVIDIA. Reúne controladores, ajustes de juegos, DLSS y grabación.
NVIDIA GeForce Experience|El antiguo compañero de las placas GeForce para actualizar controladores y grabar, reemplazado por NVIDIA App.
AMD Software|El centro de control de las placas Radeon. Incluye controladores, FSR, Anti-Lag, métricas y grabación.
Intel Graphics Software|El panel de control de los gráficos Intel, con ajustes de pantalla, rendimiento y controladores.
Intel Arc Control|El panel de las placas Intel Arc para actualizar controladores, ver métricas y ajustar el rendimiento.
AMD Ryzen Master|La herramienta oficial de AMD para supervisar y hacer overclock en procesadores Ryzen.
Intel Extreme Tuning Utility|La herramienta oficial de Intel para supervisar, probar y ajustar procesadores desbloqueados.
Razer Cortex|Libera recursos al iniciar un juego y reúne ofertas y herramientas de optimización.
MSI Afterburner|Overclock, control de ventiladores y monitoreo de la placa de video. Funciona con cualquier marca.
RivaTuner Statistics Server|Muestra los FPS y las métricas en pantalla y permite limitar los cuadros por segundo con precisión.
EVGA Precision X1|La herramienta de EVGA para hacer overclock y controlar ventiladores y luces de sus placas.
ASUS GPU Tweak III|La herramienta de ASUS para ajustar frecuencias, voltaje y ventiladores de la placa de video.
CapFrameX|Mide y analiza los tiempos de cuadro para evaluar la fluidez real de un juego.
FPS Monitor|Muestra en pantalla los FPS, las temperaturas y el uso de cada componente.
CPUCores|Prioriza el juego sobre los demás procesos para aprovechar mejor el procesador.
NVIDIA FrameView|Mide cuadros por segundo, tiempos de cuadro y consumo en placas de cualquier marca.
HWiNFO|Información detallada del hardware y lectura en tiempo real de todos los sensores de la PC.
HWMonitor|Lee temperaturas, voltajes y velocidad de los ventiladores de los componentes principales.
HWMonitor Pro|La versión completa de HWMonitor, con gráficos, registro y monitoreo remoto.
CPU-Z|Identifica el procesador, la placa madre y la memoria, con sus frecuencias en tiempo real.
GPU-Z|Muestra las especificaciones y los sensores de la placa de video.
Core Temp|Muestra la temperatura de cada núcleo del procesador en la barra de tareas.
Open Hardware Monitor|Monitor de temperaturas, ventiladores y voltajes, gratuito y de código abierto.
Libre Hardware Monitor|La continuación de Open Hardware Monitor, compatible con hardware más reciente.
AIDA64|Diagnóstico completo del sistema, con pruebas de estabilidad y de rendimiento.
Speccy|Un resumen claro de los componentes de la PC y sus temperaturas.
Fan Control|Controla todos los ventiladores con curvas personalizadas según la temperatura de cualquier sensor.
SpeedFan|Un clásico para supervisar temperaturas y regular ventiladores en equipos antiguos.
Argus Monitor|Control de ventiladores y monitoreo de temperaturas y de la salud de las unidades.
Process Lasso|Ajusta la prioridad y la afinidad de los procesos para que la PC responda mejor bajo carga.
ParkControl|Controla el estacionamiento de núcleos y los planes de energía del procesador.
ThrottleStop|Ajusta los límites de potencia y temperatura en procesadores Intel, muy usado en notebooks.
Quick CPU|Ajusta el rendimiento, la energía y la frecuencia del procesador desde un solo panel.
Intelligent Standby List Cleaner|Vacía la memoria en espera de Windows para reducir tirones en algunos juegos.
3DMark|La prueba de rendimiento de referencia para juegos, con resultados comparables en línea.
PCMark 10|Mide el rendimiento general de la PC en tareas de trabajo y uso diario.
Cinebench|Mide la potencia del procesador y de la placa de video con una escena real de Cinema 4D.
Unigine Heaven|Una prueba gráfica clásica para medir el rendimiento y la estabilidad de la placa de video.
Unigine Superposition|Una prueba gráfica exigente, útil para comparar placas y comprobar un overclock.
FurMark|Lleva la placa de video al máximo para comprobar su estabilidad y sus temperaturas.
OCCT|Pruebas de estabilidad para procesador, memoria, placa de video y fuente, con detección de errores.
CrystalDiskInfo|Muestra el estado de salud y la temperatura de discos y SSD.
CrystalDiskMark|Mide la velocidad de lectura y escritura de discos y SSD.
Lossless Scaling|Escala juegos en ventana a pantalla completa y genera cuadros intermedios para que cualquier juego se vea más fluido.
Magpie|Escala cualquier ventana a pantalla completa con algoritmos como FSR y Anime4K. Es de código abierto.
Borderless Gaming|Convierte juegos en ventana en pantalla completa sin bordes, para cambiar de aplicación sin demoras.
Special K|Mejora juegos de PC con HDR, limitador de cuadros, menor latencia y correcciones por título.
DLSS Swapper|Cambia la versión de DLSS que usa cada juego instalado, sin buscar archivos a mano.
DLSS Updater|Busca en los juegos instalados las versiones viejas de DLSS, FSR y XeSS y las actualiza.
Crosshair X|Superpone una mira personalizada sobre cualquier juego.
NVIDIA Profile Inspector|Da acceso a los ajustes ocultos del controlador de NVIDIA para cada juego.
Logitech G HUB|Configura ratones, teclados, volantes y auriculares Logitech G, con perfiles por juego.
Logitech Gaming Software|El configurador anterior de Logitech, para periféricos que no usan G HUB.
Logi Options+|Personaliza los botones y gestos de los ratones y teclados Logitech de uso general.
Razer Synapse|Configura los periféricos Razer: botones, macros, sensibilidad e iluminación Chroma.
Razer Axon|Fondos de pantalla animados de Razer, sincronizados con la iluminación Chroma.
Corsair iCUE|Controla los periféricos, la refrigeración y la iluminación de Corsair desde un solo lugar.
SteelSeries GG|Reúne la configuración de los periféricos SteelSeries, el audio Sonar y la captura de clips.
SteelSeries Engine|Configura los periféricos SteelSeries. Hoy forma parte de SteelSeries GG.
HyperX NGENUITY|Configura los periféricos HyperX: iluminación, macros, sensibilidad y sonido.
ROCCAT Swarm|Configura los ratones, teclados y auriculares ROCCAT.
Turtle Beach Swarm II|Configura los periféricos actuales de Turtle Beach y ROCCAT.
Glorious Core|Configura los ratones y teclados Glorious.
Redragon|Configura los botones, las macros y la iluminación de los periféricos Redragon.
Attack Shark|Configura la sensibilidad, los botones y la frecuencia de respuesta de los ratones Attack Shark.
Wootility|Configura los teclados analógicos Wooting, con ajuste del punto de activación de cada tecla.
Armoury Crate|El centro de control de ASUS ROG y TUF: perfiles de rendimiento, luces Aura y actualizaciones.
MSI Center|El centro de control de MSI para placas madre, notebooks y luces Mystic Light.
GIGABYTE Control Center|El centro de control de GIGABYTE y AORUS para rendimiento, luces y actualizaciones.
Dragon Center|El centro de control anterior de MSI, reemplazado por MSI Center.
Alienware Command Center|Controla el rendimiento, la temperatura y la iluminación de los equipos Alienware y Dell G.
Lenovo Vantage|Actualizaciones, batería y perfiles de rendimiento para los equipos Lenovo.
Legion Toolkit|Una alternativa liviana a Lenovo Vantage para notebooks Legion, de código abierto.
OMEN Gaming Hub|El centro de control de los equipos OMEN y Victus de HP, con rendimiento, luces y red.
PredatorSense|Controla ventiladores, rendimiento y luces en los equipos Acer Predator.
NitroSense|Controla ventiladores y perfiles de energía en los equipos Acer Nitro.
G-Helper|Una alternativa liviana a Armoury Crate para notebooks ASUS y ROG Ally, de código abierto.
Handheld Companion|Agrega giroscopio, perfiles y ajustes rápidos a las consolas portátiles con Windows.
NZXT CAM|Supervisa la PC y controla la refrigeración y las luces de los productos NZXT.
Cooler Master MasterPlus|Configura los periféricos, la refrigeración y las luces de Cooler Master.
L-Connect 3|Controla los ventiladores, la refrigeración líquida y las luces de Lian Li.
TT RGB Plus|Controla los ventiladores y las luces de los productos Thermaltake.
SignalRGB|Sincroniza las luces de componentes y periféricos de distintas marcas, con efectos que reaccionan al juego.
OpenRGB|Controla las luces RGB de muchas marcas sin sus programas oficiales. Es de código abierto.
Elgato Stream Deck|Configura las teclas del Stream Deck con accesos, macros y controles para transmitir.
Elgato Wave Link|Un mezclador de audio para transmitir que separa el micrófono, el juego, la música y el chat.
Elgato Camera Hub|Ajusta las cámaras y el teleprompter de Elgato.
Elgato 4K Capture Utility|Graba y muestra la señal de las capturadoras Elgato.
Touch Portal|Convierte un teléfono o una tableta en un panel de botones para controlar la PC.
Playstation Accessories|La aplicación oficial de Sony para actualizar y personalizar los mandos DualSense en PC.
DS4Windows|Permite usar los mandos de PlayStation en PC como si fueran de Xbox, con perfiles y panel táctil.
DualSenseX|Aprovecha los gatillos adaptativos y la vibración del DualSense en juegos de PC.
reWASD|Reasigna botones de mandos, teclados y ratones, con macros y perfiles por juego.
JoyToKey|Convierte los botones de un mando en teclas y movimientos del ratón.
Xpadder|Un clásico para jugar con mando a títulos que solo aceptan teclado y ratón.
AntiMicroX|Asigna teclas y ratón a los botones de un mando. Es gratuito y de código abierto.
Controller Companion|Permite manejar Windows completo con un mando, desde el sillón.
InputMapper|Permite usar mandos de PlayStation en PC con emulación de Xbox.
BetterJoy|Permite usar los Joy-Con y el mando Pro de Nintendo Switch en PC.
JoyShockMapper|Agrega puntería por giroscopio a los juegos de PC con mandos compatibles.
x360ce|Hace que un mando genérico sea reconocido por los juegos como uno de Xbox 360.
UCR|Reasigna y combina entradas de mandos, volantes, teclado y ratón con reglas propias.
CurseForge|Instala mods y modpacks de Minecraft, World of Warcraft y muchos otros juegos.
Vortex|El administrador de mods de Nexus Mods. Instala, ordena y resuelve conflictos en cientos de juegos.
Mod Organizer 2|Un administrador de mods que no modifica la carpeta del juego. Muy usado en Skyrim y Fallout.
Nexus Mod Manager|El administrador de mods anterior de Nexus, reemplazado por Vortex.
Nexus Mods App|Un administrador de mods de Nexus Mods con otro enfoque, para un grupo reducido de juegos.
r2modman|Administra mods de Thunderstore con perfiles separados, para Lethal Company, Valheim y similares.
Thunderstore Mod Manager|El administrador oficial de Thunderstore para instalar mods y perfiles.
Fluffy Mod Manager|Un administrador de mods sencillo, popular en los juegos de Capcom como Resident Evil y Monster Hunter.
WeMod|Trucos y modificaciones para partidas de un jugador, con soporte para miles de juegos.
Cheat Engine|Examina y modifica los valores en memoria de juegos de un jugador. No debe usarse en juegos en línea.
Plitch|Ajustes de dificultad y trucos para partidas de un jugador.
OpenIV|Explora y edita los archivos de GTA V, GTA IV y Max Payne 3, base de muchos de sus mods.
LOOT|Ordena la carga de complementos en Skyrim, Fallout y otros juegos de Bethesda para evitar errores.
Gale|Un administrador de mods de Thunderstore liviano y rápido.
Satisfactory Mod Manager|El administrador de mods de la comunidad de Satisfactory.
Sunshine|Transmite los juegos de esta PC a otros dispositivos a través de Moonlight. Es de código abierto.
Apollo|Una variante de Sunshine con pantalla virtual, para transmitir en la resolución del otro dispositivo.
Moonlight|Recibe los juegos transmitidos desde otra PC, con baja latencia y alta calidad.
GeForce NOW|El servicio de juego en la nube de NVIDIA, para jugar títulos propios sin depender del hardware local.
Parsec|Escritorio remoto de baja latencia, ideal para jugar a distancia o compartir una partida local.
Steam Link|Recibe los juegos transmitidos desde una PC con Steam.
Chiaki|Un cliente no oficial de Uso a distancia de PlayStation. Es de código abierto.
chiaki-ng|La continuación de Chiaki para jugar PS4 y PS5 a distancia, con mejor imagen y soporte del DualSense.
PS Remote Play|La aplicación oficial de Sony para jugar en la PC lo que corre en la PS4 o PS5.
PlayStation Plus|Juegos de PlayStation por streaming en la PC, incluidos en la suscripción Premium.
Rainway|Un servicio para transmitir juegos desde la PC, ya discontinuado.
Hamachi|Crea una red privada virtual para jugar en LAN por internet.
Radmin VPN|Crea redes privadas gratuitas para jugar en LAN por internet.
ZeroTier|Une equipos distantes en una misma red virtual, segura y rápida.
Tailscale|Conecta los propios dispositivos en una red privada sin configurar el router.
playit.gg|Publica un servidor de juego en internet sin abrir puertos.
ExitLag|Optimiza la ruta de conexión hacia los servidores de juego para reducir el ping y los cortes.
NoPing|Busca mejores rutas de conexión para reducir la latencia en juegos en línea.
GearUP Booster|Optimiza la conexión con los servidores de juego en PC y consolas.
LagoFast|Reduce la latencia y la pérdida de paquetes en juegos en línea.
WTFast|Una red privada para juegos que busca una conexión más estable con los servidores.
Voicemod|Cambia la voz en tiempo real y reproduce efectos de sonido en juegos, chats y transmisiones.
Voice.ai|Cambia la voz en tiempo real mediante inteligencia artificial.
MorphVOX|Un modulador de voz con efectos para juegos en línea y chats.
Clownfish Voice Changer|Un modulador de voz gratuito que se aplica a todo el sistema.
Soundpad|Reproduce sonidos por el micrófono en chats de voz, con atajos de teclado.
Voicemeeter|Un mezclador de audio virtual para combinar el micrófono y los sonidos de la PC.
Voicemeeter Banana|La versión intermedia de Voicemeeter, con más entradas, salidas y efectos.
Voicemeeter Potato|La versión más completa de Voicemeeter, pensada para transmisiones y producción.
Dolby Access|Configura Dolby Atmos para auriculares y equipos de sonido.
FxSound|Mejora el volumen, los graves y la claridad del sonido de la PC.
Peace|Una interfaz sencilla para Equalizer APO, el ecualizador de sistema para Windows.
Krisp|Elimina el ruido de fondo del micrófono y de las llamadas.
Boom 3D|Sonido envolvente virtual y ecualizador para cualquier auricular.
EarTrumpet|Un control de volumen para Windows que ajusta cada aplicación por separado.
Wallpaper Engine|Fondos de escritorio animados e interactivos, con miles de creaciones de la comunidad en la Workshop.
Lively Wallpaper|Usa videos, páginas web y animaciones como fondo de escritorio. Es gratuito y de código abierto.
Rainmeter|Agrega al escritorio medidores, relojes y widgets con diseños personalizables.
DisplayFusion|Administra varios monitores, con barras de tareas, fondos y perfiles para cada uno.
Microsoft PowerToys|Utilidades oficiales de Microsoft: distribución de ventanas, buscador, cambio de teclas y más.
TranslucentTB|Hace transparente o translúcida la barra de tareas de Windows.
DisplayMagician|Cambia de forma automática la configuración de monitores y sonido al abrir un juego.
Virtual Desktop Streamer|El programa de PC que envía la imagen a los visores con Virtual Desktop.
Meta Quest Link|La aplicación de Meta para usar los visores Quest con la PC.
SteamVR|El sistema de Valve para usar visores de realidad virtual con los juegos de Steam.
Virtual Desktop|Muestra el escritorio de la PC en una pantalla gigante dentro del visor.
XSOverlay|Permite ver el escritorio y las notificaciones sin salir de la realidad virtual.
OVR Toolkit|Muestra ventanas del escritorio y herramientas dentro de cualquier juego de realidad virtual.
fpsVR|Muestra el rendimiento, las temperaturas y la batería dentro del visor.
Desktop+|Muestra el escritorio y ventanas sueltas dentro de SteamVR, con controles avanzados.
ALVR|Transmite juegos de SteamVR a visores independientes por Wi-Fi. Es de código abierto.
RetroArch|Reúne decenas de emuladores en una sola interfaz, con logros, filtros y guardados rápidos.
Steam ROM Manager|Agrega juegos de emuladores a Steam en lote, con sus carátulas.
ES-DE|Una interfaz para explorar y abrir juegos de todos los emuladores con mando.
RetroBat|Un conjunto de emuladores ya configurado para Windows, listo para usar con mando.
EmuDeck|Instala y configura los principales emuladores de forma automática.
PCSX2|Emulador de PlayStation 2, con mejoras de resolución y compatibilidad muy alta.
RPCS3|Emulador de PlayStation 3, capaz de superar la resolución y los cuadros originales.
DuckStation|Emulador de PlayStation, rápido, preciso y con mejoras de imagen.
ePSXe|Un emulador de PlayStation clásico basado en complementos.
shadPS4|Emulador de PlayStation 4 en desarrollo, con compatibilidad en crecimiento.
PPSSPP|Emulador de PSP con gráficos en alta definición.
Vita3K|Emulador experimental de PlayStation Vita.
Dolphin|Emulador de GameCube y Wii, con alta resolución y juego en línea.
Cemu|Emulador de Wii U con paquetes gráficos para mejorar resolución y fluidez.
Ryujinx|Emulador de Nintendo Switch orientado a la precisión. Su desarrollo original terminó en 2024.
Eden|Emulador de Nintendo Switch derivado de yuzu.
Citron|Emulador de Nintendo Switch derivado de yuzu.
yuzu|Emulador de Nintendo Switch. Su desarrollo terminó en 2024.
Suyu|Emulador de Nintendo Switch derivado de yuzu.
Azahar|Emulador de Nintendo 3DS que continúa el trabajo de Citra.
Citra|Emulador de Nintendo 3DS. Su desarrollo original terminó en 2024.
melonDS|Emulador de Nintendo DS rápido y preciso, con soporte de juego en red.
DeSmuME|Un emulador de Nintendo DS clásico, con muchas herramientas.
mGBA|Emulador de Game Boy Advance, Game Boy y Game Boy Color, liviano y preciso.
VisualBoyAdvance-M|Un emulador de Game Boy y Game Boy Advance, continuación del clásico VisualBoyAdvance.
Snes9x|Emulador de Super Nintendo, liviano y con gran compatibilidad.
bsnes|Emulador de Super Nintendo enfocado en reproducir la consola con exactitud.
Mesen|Emulador de gran precisión para NES, Super Nintendo, Game Boy y otros sistemas.
FCEUX|Emulador de NES con herramientas de depuración y grabación de partidas.
Project64|Un emulador de Nintendo 64 clásico para Windows.
simple64|Emulador de Nintendo 64 fácil de usar, con juego en línea.
Rosalie's Mupen GUI|Una interfaz moderna para Mupen64Plus, emulador de Nintendo 64.
ares|Emulador de muchos sistemas en uno, centrado en la precisión.
Kega Fusion|Un emulador clásico de Mega Drive, Master System, Sega CD y 32X.
Flycast|Emulador de Dreamcast y de las placas arcade Naomi y Atomiswave.
Redream|Emulador de Dreamcast sencillo, con alta resolución.
xemu|Emulador de la primera Xbox. Es de código abierto.
Xenia|Emulador de Xbox 360 en desarrollo.
Xenia Canary|La versión de Xenia con las mejoras más recientes para juegos de Xbox 360.
Xenia Manager|Administra Xenia, sus parches y la configuración de cada juego de Xbox 360.
ScummVM|Permite jugar aventuras gráficas clásicas en equipos modernos.
DOSBox|Emula una PC con MS-DOS para jugar títulos de los años 80 y 90.
DOSBox Staging|Una versión modernizada de DOSBox, con mejor imagen y sonido.
DOSBox-X|Una versión ampliada de DOSBox, que también puede ejecutar Windows 95 y 98.
BizHawk|Emulador de muchos sistemas, usado para crear partidas asistidas por herramientas.
MAME|Preserva y emula miles de máquinas arcade y computadoras antiguas.
TeknoParrot|Permite ejecutar en PC juegos de arcade modernos basados en Windows.
BlueStacks|Emulador de Android para usar aplicaciones y juegos móviles en la PC.
LDPlayer|Emulador de Android orientado a juegos, con varias ventanas a la vez.
NoxPlayer|Emulador de Android para juegos móviles, con macros y asignación de teclas.
MEmu|Emulador de Android con buen rendimiento en juegos móviles.
MuMuPlayer|Emulador de Android de NetEase para juegos móviles, con alta tasa de cuadros.
Google Play Games|La aplicación oficial de Google para jugar títulos de Android en Windows.
`;
const DESC = new Map(RAW.trim().split('\n').map((l) => { const i = l.indexOf('|'); return [l.slice(0, i), l.slice(i + 1)]; }));
module.exports = { DESC, of: (n) => DESC.get(n) || '' };
