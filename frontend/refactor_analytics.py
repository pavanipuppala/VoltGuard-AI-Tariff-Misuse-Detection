import os
import re

replacements = {
    r'#0f1628': 'var(--bg-secondary)',
    r'#2a3f6f': 'var(--border-color)',
    r'#1e2d4a': 'var(--border-color)',
    r'#e8eaf6': 'var(--text-primary)',
    r'#8892b0': 'var(--text-secondary)',
    r'#c0cae0': 'var(--text-secondary)',
    r'color:\s*"#fff"': 'color:"var(--text-primary)"',
    r'color:\s*\'#fff\'': "color:'var(--text-primary)'",
}

def process_file(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    new_content = content
    for pattern, var_name in replacements.items():
        new_content = re.sub(pattern, var_name, new_content, flags=re.IGNORECASE)

    if new_content != content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Updated: {file_path}")

if __name__ == '__main__':
    target_file = r'p:\AI-Powered Tariff Misuse Detection System\AI_Tariff_Misuse_Detection_APTRANSCO\frontend\src\pages\AnalyticsPage.jsx'
    process_file(target_file)
    print("Refactoring complete.")
