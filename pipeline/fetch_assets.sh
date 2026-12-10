#!/usr/bin/env bash
# Re-downloads the free assets into $VIDEO_ASSETS (default /home/user/work/assets).
# Emojis: Microsoft Fluent Emoji 3D (MIT) · Fonts: Poppins/Anton (OFL) · SFX/Music: Freesound CC0.
set -uo pipefail
A=${VIDEO_ASSETS:-/home/user/work/assets}; mkdir -p "$A/emoji" "$A/fonts" "$A/sfx" "$A/music"
B="https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets"
while read -r k p; do [ -n "$k" ] && [ ! -f "$A/emoji/$k.png" ] && curl -s -f -o "$A/emoji/$k.png" "$B/$p"; done <<'LIST'
cart Shopping%20cart/3D/shopping_cart_3d.png
brain Brain/3D/brain_3d.png
stopwatch Stopwatch/3D/stopwatch_3d.png
steam Face%20with%20steam%20from%20nose/3D/face_with_steam_from_nose_3d.png
thinking Thinking%20face/3D/thinking_face_3d.png
coin Coin/3D/coin_3d.png
card Credit%20card/3D/credit_card_3d.png
label Label/3D/label_3d.png
airplane Airplane/3D/airplane_3d.png
postbox Postbox/3D/postbox_3d.png
trophy Trophy/3D/trophy_3d.png
dice Game%20die/3D/game_die_3d.png
warning Warning/3D/warning_3d.png
check Check%20mark%20button/3D/check_mark_button_3d.png
teacher Teacher/Default/3D/teacher_3d_default.png
bulb Light%20bulb/3D/light_bulb_3d.png
abacus Abacus/3D/abacus_3d.png
bread Bread/3D/bread_3d.png
milk Glass%20of%20milk/3D/glass_of_milk_3d.png
banana Banana/3D/banana_3d.png
apple Red%20apple/3D/red_apple_3d.png
cheese Cheese%20wedge/3D/cheese_wedge_3d.png
rocket Rocket/3D/rocket_3d.png
sleepy Sleeping%20face/3D/sleeping_face_3d.png
wave Waving%20hand/Default/3D/waving_hand_3d_default.png
bag Shopping%20bags/3D/shopping_bags_3d.png
crown Crown/3D/crown_3d.png
sparkles Sparkles/3D/sparkles_3d.png
switch Counterclockwise%20arrows%20button/3D/counterclockwise_arrows_button_3d.png
phone Mobile%20phone/3D/mobile_phone_3d.png
magnifier Magnifying%20glass%20tilted%20left/3D/magnifying_glass_tilted_left_3d.png
LIST
for f in Poppins-Black Poppins-ExtraBold Poppins-Bold Poppins-SemiBold; do
  [ -f "$A/fonts/$f.ttf" ] || curl -s -f -o "$A/fonts/$f.ttf" "https://raw.githubusercontent.com/google/fonts/main/ofl/poppins/$f.ttf"; done
[ -f "$A/fonts/Anton-Regular.ttf" ] || curl -s -f -o "$A/fonts/Anton-Regular.ttf" "https://raw.githubusercontent.com/google/fonts/main/ofl/anton/Anton-Regular.ttf"
F="$(dirname "$0")/freesound.py"
cd "$A"
python3 "$F" "whoosh" sfx --n 1 --max 1.5 --prefix whoosh_ --sort downloads_desc
python3 "$F" "pop" sfx --n 4 --max 0.6 --prefix pop_ --sort downloads_desc
python3 "$F" "cash register" sfx --n 1 --max 3 --prefix cash_ --sort downloads_desc
python3 "$F" "barcode scanner beep" sfx --n 2 --max 1.5 --prefix beep_ --sort downloads_desc
python3 "$F" "wrong buzzer" sfx --n 3 --max 2 --prefix buzz_ --sort downloads_desc
python3 "$F" "success ding" sfx --n 3 --max 2 --prefix ding_ --sort downloads_desc
python3 "$F" "record scratch" sfx --n 2 --max 2.5 --prefix scratch_ --sort downloads_desc
python3 "$F" "clock tick" sfx --n 1 --max 2 --prefix tick_ --sort downloads_desc
python3 "$F" "bass boom cinematic" sfx --n 1 --max 4 --prefix boom_ --sort downloads_desc
python3 "$F" "click ui" sfx --n 1 --max 0.4 --prefix click_ --sort downloads_desc
python3 "$F" "riser" sfx --n 3 --max 4 --prefix riser_ --sort downloads_desc
python3 "$F" "supermarket ambience" sfx --n 1 --min 20 --max 120 --prefix amb_ --sort downloads_desc
python3 "$F" "upbeat loop music" music --n 2 --min 15 --max 200 --prefix m_ --sort downloads_desc
echo ASSETS_DONE
