import os
import re

def fix_charts(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    new_content = content
    
    # Tooltip text color
    new_content = re.sub(
        r'color:\s*"#fff"',
        r'color: "var(--text-primary)"',
        new_content,
        flags=re.IGNORECASE
    )
    
    # Legend text color: <span style={{ color: "#e0e0e0"
    new_content = re.sub(
        r'color:\s*"#e0e0e0"',
        r'color: "var(--text-secondary)"',
        new_content,
        flags=re.IGNORECASE
    )
    
    # Chart titles and general #fff text
    # h3 { color: #fff; } in CSS
    new_content = re.sub(
        r'(\.chart-card\s*h3\s*\{[^}]*?)color:\s*#fff;',
        r'\1color: var(--text-primary);',
        new_content,
        flags=re.IGNORECASE | re.DOTALL
    )
    
    # alerts-header h3 { color: #fff; }
    new_content = re.sub(
        r'(\.alerts-header\s*h3\s*\{[^}]*?)color:\s*#fff;',
        r'\1color: var(--text-primary);',
        new_content,
        flags=re.IGNORECASE | re.DOTALL
    )

    if new_content != content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Updated chart/card colors in: {file_path}")

if __name__ == '__main__':
    src_dir = r'p:\AI-Powered Tariff Misuse Detection System\AI_Tariff_Misuse_Detection_APTRANSCO\frontend\src'
    for root, _, files in os.walk(src_dir):
        for file in files:
            if file.endswith('.css') or file.endswith('.jsx'):
                fix_charts(os.path.join(root, file))
