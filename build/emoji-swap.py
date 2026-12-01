#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""이모지 → Material Symbols 교체기 (텍스트 노드 단위 치환, 안전 모드)

사용:
    python build/emoji-swap.py header.html
    python build/emoji-swap.py file1.html file2.html --dry
규칙:
- 매핑에 없는 이모지는 건드리지 않고 리포트만 한다.
- <script>, <style>, <code>, <pre> 내부는 절대 치환하지 않는다.
- 이모지 뒤 U+FE0F(변형선택자)도 함께 소비한다.
- 치환 결과는 <span class="mi" aria-hidden="true">이름</span>
"""
import re
import sys

MAP = {
    "💼": "work", "🏛": "account_balance", "🎓": "school", "🪖": "military_tech",
    "📱": "smartphone", "🤖": "smart_toy", "🔮": "auto_awesome", "🛸": "rocket_launch",
    "🎮": "sports_esports", "🎰": "casino", "📝": "edit_note", "🖼": "image",
    "🎲": "shuffle", "🥕": "nutrition", "🪜": "stairs", "🍽": "restaurant",
    "🎡": "attractions", "✊": "front_hand", "💰": "savings", "🧠": "psychology",
    "💳": "credit_card", "🧭": "explore", "🕶": "eyeglasses", "💡": "lightbulb",
    "🥠": "cookie", "🌐": "language", "✓": "check", "🌙": "dark_mode",
    "🔍": "search", "🛠": "construction", "🎯": "target", "🚀": "rocket_launch",
    "⭐": "star", "❤": "favorite", "🔥": "local_fire_department", "⚡": "bolt",
    "🏆": "emoji_events", "🎁": "redeem", "🔒": "lock", "🔑": "key",
    "⚙": "settings", "👤": "person", "👥": "group", "🏠": "home",
    "📅": "calendar_month", "⏰": "schedule", "⏱": "timer", "📈": "trending_up",
    "📊": "bar_chart", "📌": "push_pin", "📎": "attach_file", "🔗": "link",
    "📥": "download", "📤": "upload", "🖨": "print", "💾": "save",
    "🗑": "delete", "✏": "edit", "✅": "check_circle", "❌": "cancel",
    "⚠": "warning", "ℹ": "info", "❓": "help", "➕": "add", "➖": "remove",
    "↗": "north_east", "→": "arrow_forward", "◀": "arrow_back", "▶": "play_arrow",
    "☀": "light_mode", "🌤": "partly_cloudy_day", "🌧": "rainy", "❄": "ac_unit",
    "🍀": "eco", "🌸": "local_florist", "🐾": "pets", "🍚": "rice_bowl",
    "☕": "local_cafe", "🍺": "sports_bar", "🎵": "music_note", "🎨": "palette",
    "📷": "photo_camera", "🎬": "movie", "🧩": "extension", "🎪": "festival",
    "🃏": "style", "♠": "playing_cards", "🎱": "sports_baseball", "🏀": "sports_basketball",
    "⚽": "sports_soccer", "🎳": "sports_tennis", "🧮": "calculate", "📐": "straighten",
    "🔢": "numbers", "🔤": "translate", "📖": "menu_book", "🗂": "folder",
    "📁": "folder_open", "🏷": "sell", "💬": "chat", "📣": "campaign",
    "📢": "campaign", "🔔": "notifications", "🔕": "notifications_off",
    "🛡": "shield", "⚔": "swords", "👑": "workspace_premium", "💎": "diamond",
    "🧿": "visibility", "🪄": "auto_fix_high", "🎭": "theater_comedy",
    "🕹": "sports_esports", "🧱": "view_module", "🚗": "directions_car",
    "✈": "flight", "🏝": "beach_access", "🌊": "waves", "🌋": "landscape",
    "🌟": "star_border", "💤": "bedtime", "🩺": "stethoscope", "💊": "medication",
    "🏦": "account_balance", "🧾": "receipt_long", "💹": "show_chart",
    "🛒": "shopping_cart", "🏷️": "sell", "📦": "inventory_2", "🎫": "confirmation_number",
    "🗓": "event", "📋": "content_paste", "📄": "description", "🗒": "sticky_note_2",
    "🔬": "science", "🧪": "biotech", "🌡": "thermostat", "🧬": "genetics",
    "🛰": "satellite_alt", "🌍": "public", "🗺": "map", "🧳": "luggage",
}
SKIP_TAGS = re.compile(r"(<script\b.*?</script>|<style\b.*?</style>|<code\b.*?</code>|<pre\b.*?</pre>)", re.S | re.I)
KEYS = {k.replace("\uFE0F", ""): v for k, v in MAP.items()}
EMOJI_RE = re.compile(
    "[" + "".join(re.escape(k) for k in KEYS) + "]" + "\uFE0F?"
)


def swap(html: str):
    unknown = {}

    def repl(m):
        return f'<span class="mi" aria-hidden="true">{MAP[m.group(0)[0]]}</span>'

    parts = SKIP_TAGS.split(html)
    out = []
    for i, seg in enumerate(parts):
        if i % 2 == 1:            # script/style/code/pre 구간은 그대로
            out.append(seg)
            continue
        # 남은 이모지(매핑 밖) 수집
        for ch in re.findall(r"[\U0001F300-\U0001FAFF\u2600-\u27BF]", seg):
            if ch not in MAP:
                unknown[ch] = unknown.get(ch, 0) + 1
        out.append(EMOJI_RE.sub(repl, seg))
    return "".join(out), unknown


def main(argv):
    dry = "--dry" in argv
    files = [a for a in argv[1:] if not a.startswith("--")]
    for f in files:
        raw = open(f, encoding="utf-8").read()
        new, unknown = swap(raw)
        before = len(re.findall(r"[\U0001F300-\U0001FAFF\u2600-\u27BF]", raw))
        after = len(re.findall(r"[\U0001F300-\U0001FAFF\u2600-\u27BF]", new))
        print(f"{f}: {before} → {after}  (미매핑 {sum(unknown.values())}건 {list(unknown)[:8]})")
        if not dry and new != raw:
            open(f, "w", encoding="utf-8", newline="").write(new)


if __name__ == "__main__":
    main(sys.argv)
