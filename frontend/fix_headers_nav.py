import os
import re

def fix_active_nav_and_header(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    new_content = content
    
    # Fix .nav-item.active text visibility
    # We want color: var(--text-primary); and a neutral background like var(--nav-active)
    new_content = re.sub(
        r'(\.nav-item\.active\s*\{[^}]*?)color:\s*(?:#f5a623|#fff|var\(--text-primary\));',
        r'\1color: var(--text-primary);',
        new_content,
        flags=re.IGNORECASE | re.DOTALL
    )
    new_content = re.sub(
        r'(\.nav-item\.active\s*\{[^}]*?)background:\s*(?:[^;]+);',
        r'\1background: var(--nav-active);',
        new_content,
        flags=re.IGNORECASE | re.DOTALL
    )
    
    # Fix topbar / header to use var(--bg-secondary) instead of dark hardcodes
    new_content = re.sub(
        r'(\.dashboard-header\s*\{[^}]*?)background:\s*(?:var\(--bg-primary\)|#060b18|#0a0e1a|#0f1628);',
        r'\1background: var(--bg-secondary);',
        new_content,
        flags=re.IGNORECASE | re.DOTALL
    )
    
    new_content = re.sub(
        r'(\.predict-header\s*\{[^}]*?)background:\s*(?:var\(--bg-primary\)|#060b18|#0a0e1a|#0f1628);',
        r'\1background: var(--bg-secondary);',
        new_content,
        flags=re.IGNORECASE | re.DOTALL
    )
    
    new_content = re.sub(
        r'(\.reports-header\s*\{[^}]*?)background:\s*(?:var\(--bg-primary\)|#060b18|#0a0e1a|#0f1628);',
        r'\1background: var(--bg-secondary);',
        new_content,
        flags=re.IGNORECASE | re.DOTALL
    )
    
    new_content = re.sub(
        r'(\.header\s*\{[^}]*?)background:\s*(?:var\(--bg-primary\)|#060b18|#0a0e1a|#0f1628);',
        r'\1background: var(--bg-secondary);',
        new_content,
        flags=re.IGNORECASE | re.DOTALL
    )

    if new_content != content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Updated styles in: {file_path}")

if __name__ == '__main__':
    src_dir = r'p:\AI-Powered Tariff Misuse Detection System\AI_Tariff_Misuse_Detection_APTRANSCO\frontend\src'
    for root, _, files in os.walk(src_dir):
        for file in files:
            if file.endswith('.css'):
                fix_active_nav_and_header(os.path.join(root, file))
