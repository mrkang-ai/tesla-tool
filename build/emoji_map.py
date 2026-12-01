# -*- coding: utf-8 -*-
"""이모지 → Material Symbols 이름 매핑 (검증/생성용)"""
import json, sys

M = {
'🎮':'sports_esports','🚀':'rocket_launch','💡':'lightbulb','✨':'auto_awesome','💼':'work','🎯':'track_changes',
'⚡':'bolt','📱':'smartphone','🤖':'smart_toy','🪖':'military_tech','🏛':'account_balance','🎓':'school',
'🚨':'emergency','🔮':'auto_awesome','📊':'bar_chart','🔥':'local_fire_department','👑':'workspace_premium',
'🛸':'satellite_alt','🛠':'construction','☕':'local_cafe','🍲':'soup_kitchen','⚠':'warning','📚':'menu_book',
'🔍':'search','🎉':'celebration','🏃':'directions_run','👉':'arrow_forward','🎲':'casino','➔':'arrow_forward',
'🎖':'military_tech','📢':'campaign','🛡':'shield','✅':'check_circle','🧠':'psychology','🎨':'palette',
'💥':'flare','🧭':'explore','🎧':'headphones','🍱':'bento','🌙':'dark_mode','♂':'male','🌸':'local_florist',
'⚛':'science','📦':'inventory_2','🐮':'pets','❤':'favorite','🚇':'subway','🏷':'sell','🏆':'emoji_events',
'📜':'history_edu','🔔':'notifications','📅':'calendar_month','🎬':'movie','📉':'trending_down','💰':'savings',
'👁':'visibility','🍀':'eco','💨':'air','🥕':'nutrition','✊':'front_hand','🔄':'sync','💸':'payments',
'🧾':'receipt_long','✉':'mail','📰':'newspaper','📈':'trending_up','📝':'edit_note','📻':'radio','🐦':'flutter_dash',
'🕳':'blur_circular','🥠':'cookie','💖':'favorite','📸':'photo_camera','💀':'skull','🍽':'restaurant',
'🤝':'handshake','💳':'credit_card','⚖':'balance','🪙':'toll','🦟':'pest_control','🐱':'pets','✋':'back_hand',
'🔒':'lock','🗺':'map','💻':'laptop','🎭':'theater_comedy','📡':'radar','🌐':'language','🎂':'cake',
'🌀':'cyclone','👾':'videogame_asset','🐾':'pets','🌿':'spa','☀':'light_mode','✈':'flight','🕶':'eyeglasses',
'🥇':'emoji_events','🥈':'workspace_premium','🥉':'military_tech','🎰':'casino','☆':'star','★':'star',
'🗣':'record_voice_over','📖':'auto_stories','📑':'summarize','🪑':'chair','🎤':'mic','💬':'chat','👨':'person',
'🏫':'school','🧪':'science','🌲':'forest','💔':'heart_broken','🔨':'hardware','🎫':'confirmation_number',
'☣':'coronavirus','📐':'straighten','📷':'photo_camera','🗒':'sticky_note_2','🎹':'piano','🦫':'pets','⚓':'anchor',
'🤣':'sentiment_very_satisfied','🔋':'battery_full','🍵':'emoji_food_beverage','🍜':'ramen_dining','💊':'medication',
'🛒':'shopping_cart','📄':'description','🚌':'directions_bus','🐶':'pets','❄':'ac_unit','🔗':'link','📋':'content_paste',
'🪜':'stairs','❔':'help','🎡':'attractions','❌':'close','🕹':'videogame_asset','⚙':'settings','🫧':'bubble_chart',
'🦉':'flutter_dash','🌊':'waves','🔌':'power','🥊':'sports_mma','🍙':'rice_bowl','👤':'person','🔴':'circle',
'🟡':'circle','🟢':'circle','🖼':'image','🚗':'directions_car','🚚':'local_shipping','🏢':'apartment','🏥':'local_hospital',
'🔧':'build','🔩':'build','📌':'push_pin','📍':'place','📞':'call','📨':'mail','📩':'mail','🌈':'looks',
'🕵':'policy','👮':'local_police','🥷':'sports_martial_arts','🎁':'redeem','🎊':'celebration','🎆':'celebration',
'💍':'diamond','🧦':'dry_cleaning','🪞':'flip','👔':'work','🚪':'door_front','🚖':'local_taxi','🏁':'flag',
'🧘':'self_improvement','🏄':'surfing','🧗':'hiking','⚽':'sports_soccer','🎵':'music_note','🎶':'music_note',
'👍':'thumb_up','👎':'thumb_down','✏':'edit','🔢':'numbers','🧮':'calculate','🔤':'text_fields','⚔':'swords','♟':'chess',
'🩺':'stethoscope','🦷':'dentistry','🧽':'cleaning_services','🧹':'cleaning_services','🪟':'grid_view','🕯':'emoji_objects',
'🌾':'grass','🍎':'nutrition','🌽':'agriculture','🍊':'nutrition','🥐':'bakery_dining','🍕':'local_pizza','🍔':'lunch_dining',
'🍗':'kebab_dining','🥘':'skillet','🍚':'rice_bowl','🥟':'ramen_dining','🥗':'eco','🥩':'restaurant','🍭':'cake',
'🗽':'public','🏡':'home','🌃':'location_city','🌌':'auto_awesome','🌤':'partly_cloudy_day',
'🌧':'rainy','☁':'cloud','🧊':'ac_unit','💧':'water_drop','♨':'water_drop','🧵':'texture','🪐':'public','🌉':'architecture',
'🍄':'spa','🦕':'pets','🦏':'pets','🦁':'pets','🐻':'pets','🐷':'pets','🐸':'pets','🐑':'pets',
'🐓':'pets','🦆':'pets','🐯':'pets','🦔':'pets','🦋':'flutter_dash','🦮':'pets','👽':'smart_toy','🤡':'sentiment_very_dissatisfied',
'🙇':'self_improvement','🙅':'do_not_disturb_on','🙆':'check_circle','✌':'back_hand','🖐':'back_hand','👆':'touch_app',
'💩':'sentiment_dissatisfied','👀':'visibility','😳':'sentiment_neutral','😎':'sentiment_satisfied','😩':'sentiment_dissatisfied',
'🤔':'psychology','😱':'sentiment_very_dissatisfied','😢':'sentiment_dissatisfied','😜':'sentiment_satisfied','😂':'sentiment_very_satisfied',
'😭':'sentiment_dissatisfied','🥺':'sentiment_satisfied','😍':'favorite','😡':'mood_bad','🙄':'sentiment_neutral',
'💯':'percent','🤫':'volume_off','😊':'sentiment_satisfied','😄':'sentiment_very_satisfied','😮':'sentiment_neutral',
'😴':'bedtime','😺':'pets','💭':'chat_bubble','🤬':'mood_bad','🫡':'military_tech','🧯':'fire_extinguisher','❖':'diamond',
'👻':'visibility_off','🔐':'password','💌':'mail','🌟':'star','🔲':'crop_square','🌫':'foggy','🛎':'concierge',
'🔫':'my_location','🚄':'train','🚨':'emergency','🥠':'cookie',
}

if __name__ == '__main__':
    names = set(open('build/ms-names.txt', encoding='utf-8').read().split())
    bad = {k: v for k, v in M.items() if v not in names}
    print('map size', len(M), 'invalid targets', len(bad))
    for k, v in sorted(bad.items(), key=lambda x: x[1]):
        print(' ', k, '->', v)
    json.dump(M, open('build/emoji-map.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('wrote build/emoji-map.json')
