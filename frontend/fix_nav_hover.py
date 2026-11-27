import os
import re

def fix_nav_hover(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    new_content = content

    # 1. Replace hardcoded `#fff` inside `.nav-item:hover` with `var(--text-primary)`
    # We can do this with regex: find `.nav-item:hover { ... color: #fff; ... }`
    # Let's just find `color: #fff;` between `.nav-item:hover {` and `}`
    
    # Or simpler: inject a light theme override if it doesn't exist
    light_override = """
[data-theme="light"] .nav-item:hover {
  background: rgba(52, 152, 219, 0.15);
  color: #2980b9;
}
"""
    if "data-theme=\"light\"] .nav-item:hover" not in new_content and ".nav-item:hover" in new_content:
        # Just append it to the end of the file, or near .nav-item.active
        new_content += "\n" + light_override

    # Also check for .nav-item.active which might need the same color text if it's black
    # Currently .nav-item.active background is var(--nav-active) and color is var(--text-primary)
    # Wait, earlier in fix_headers_nav.py we did:
    # [data-theme="light"] .nav-item.active { background: rgba(52, 152, 219, 0.15); color: #2980b9; }
    # So using #2980b9 for hover text in light mode is perfectly consistent!

    if new_content != content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Fixed nav hover in: {file_path}")


if __name__ == '__main__':
    src_dir = r'p:\AI-Powered Tariff Misuse Detection System\AI_Tariff_Misuse_Detection_APTRANSCO\frontend\src'
    for root, _, files in os.walk(src_dir):
        for file in files:
            if file.endswith('.css'):
                fix_nav_hover(os.path.join(root, file))
