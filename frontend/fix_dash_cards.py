import os
import re

def fix_dash_cards(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    new_content = content
    
    # In DashboardPage.css:
    # 1. We want the text in 'dash-card h3' to use var(--text-primary) if we remove hardcoded hexes inside the .dash-card.* classes.
    # Currently:
    # .dash-card.blue { background: linear-gradient(...); }
    # .dash-card.blue h3 { color: #5dade2; } 
    # And .dash-card p { opacity: 0.75; } (text is usually inherited white).
    
    # We should add light mode overrides for the cards, or use variables.
    # Since these cards are colored, in light mode they might look too dark or have bad contrast.
    # Let's add a light theme block to override .dash-card.* backgrounds and text colors.
    
    light_theme_overrides = """
/* ── Light Theme Card Overrides ── */
[data-theme="light"] .dash-card.blue {
  background: rgba(52, 152, 219, 0.1);
  border-color: #3498db;
}
[data-theme="light"] .dash-card.blue h3 {
  color: #2980b9;
}
[data-theme="light"] .dash-card.blue p {
  color: var(--text-secondary);
}

[data-theme="light"] .dash-card.red {
  background: rgba(231, 76, 60, 0.1);
  border-color: #e74c3c;
}
[data-theme="light"] .dash-card.red h3 {
  color: #c0392b;
}
[data-theme="light"] .dash-card.red p {
  color: var(--text-secondary);
}

[data-theme="light"] .dash-card.green {
  background: rgba(46, 204, 113, 0.1);
  border-color: #2ecc71;
}
[data-theme="light"] .dash-card.green h3 {
  color: #27ae60;
}
[data-theme="light"] .dash-card.green p {
  color: var(--text-secondary);
}

[data-theme="light"] .dash-card.orange {
  background: rgba(243, 156, 18, 0.1);
  border-color: #f39c12;
}
[data-theme="light"] .dash-card.orange h3 {
  color: #d35400;
}
[data-theme="light"] .dash-card.orange p {
  color: var(--text-secondary);
}

/* Ensure global dash card text inherits correctly in light mode */
[data-theme="light"] .dash-card p {
  color: var(--text-secondary);
}
"""

    if "Light Theme Card Overrides" not in new_content:
        new_content += "\n" + light_theme_overrides

    # Also fix dash-header h1 color being forced white
    new_content = re.sub(
        r'(\.dash-header\s+h1\s*\{[^}]*?color:\s*)#fff(.*?;\})',
        r'\1var(--text-primary)\2',
        new_content,
        flags=re.IGNORECASE | re.DOTALL
    )

    if new_content != content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Updated Dashboard cards in: {file_path}")

if __name__ == '__main__':
    target = r'p:\AI-Powered Tariff Misuse Detection System\AI_Tariff_Misuse_Detection_APTRANSCO\frontend\src\pages\DashboardPage.css'
    fix_dash_cards(target)
