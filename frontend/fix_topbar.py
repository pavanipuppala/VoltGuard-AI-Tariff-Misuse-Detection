import os
import re

def fix_topbar(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    new_content = content
    
    # The .topbar class in PredictPage.css, AnalyticsPage.css, etc... uses `background: rgba(15, 22, 40, 0.95);`
    # which is a hardcoded dark color.
    # We will replace it with `background: var(--bg-primary);` or similar, respecting the blur effect if there is one.
    
    new_content = re.sub(
        r'(\.topbar\s*\{[^}]*?)background:\s*rgba\(\s*15\s*,\s*22\s*,\s*40\s*,\s*0\.95\s*\);',
        r'\1background: var(--bg-primary);',
        new_content,
        flags=re.IGNORECASE | re.DOTALL
    )
    
    # Dashboard uses .main-header instead, so let's verify if there are any dark hardcodes there too
    new_content = re.sub(
        r'(\.main-header\s*\{[^}]*?)background:\s*rgba\(\s*6\s*,\s*11\s*,\s*24\s*,\s*0\.9\s*\);',
        r'\1background: var(--bg-primary);',
        new_content,
        flags=re.IGNORECASE | re.DOTALL
    )

    if new_content != content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Updated .topbar in: {file_path}")

if __name__ == '__main__':
    src_dir = r'p:\AI-Powered Tariff Misuse Detection System\AI_Tariff_Misuse_Detection_APTRANSCO\frontend\src'
    for root, _, files in os.walk(src_dir):
        for file in files:
            if file.endswith('.css'):
                fix_topbar(os.path.join(root, file))
