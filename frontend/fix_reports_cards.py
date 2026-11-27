import os
import re

def fix_reports_cards(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    new_content = content
    
    light_theme_overrides = """
/* ── Light Theme Summary Card Overrides ── */
[data-theme="light"] .sum-card.total {
  background: rgba(52, 152, 219, 0.1);
  border-color: #3498db;
}
[data-theme="light"] .sum-card.total h3 {
  color: #2980b9;
}

[data-theme="light"] .sum-card.fraud {
  background: rgba(231, 76, 60, 0.1);
  border-color: #e74c3c;
}
[data-theme="light"] .sum-card.fraud h3 {
  color: #c0392b;
}

[data-theme="light"] .sum-card.legit {
  background: rgba(46, 204, 113, 0.1);
  border-color: #2ecc71;
}
[data-theme="light"] .sum-card.legit h3 {
  color: #27ae60;
}

[data-theme="light"] .sum-card.rate {
  background: rgba(243, 156, 18, 0.1);
  border-color: #f39c12;
}
[data-theme="light"] .sum-card.rate h3 {
  color: #d35400;
}

[data-theme="light"] .sum-card p {
  color: var(--text-secondary);
}
"""

    if "Light Theme Summary Card Overrides" not in new_content:
        new_content += "\n" + light_theme_overrides

    if new_content != content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Updated Reports cards in: {file_path}")

if __name__ == '__main__':
    target = r'p:\AI-Powered Tariff Misuse Detection System\AI_Tariff_Misuse_Detection_APTRANSCO\frontend\src\pages\ReportsPage.css'
    fix_reports_cards(target)
