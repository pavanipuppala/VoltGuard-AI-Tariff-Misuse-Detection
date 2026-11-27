import os
import re

def fix_sidebar(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Find the .sidebar class and replace its background. This regex looks for `.sidebar { ... background: <something>; ... }`
    # and replaces the background with `background: var(--sidebar-bg)`.
    # To be safe, we'll just manually replace known sidebar background assignments since we know the exact strings now.
    
    new_content = re.sub(
        r'(\.sidebar\s*\{[^}]*?)background:\s*(?:var\(--bg-primary\)|var\(--bg-secondary\)|#060b18|#0f1628|#0a0e1a|#0d1b3e);',
        r'\1background: var(--sidebar-bg);',
        content,
        flags=re.IGNORECASE | re.DOTALL
    )

    if new_content != content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Updated sidebar background in: {file_path}")

if __name__ == '__main__':
    src_dir = r'p:\AI-Powered Tariff Misuse Detection System\AI_Tariff_Misuse_Detection_APTRANSCO\frontend\src'
    for root, _, files in os.walk(src_dir):
        for file in files:
            if file.endswith('.css'):
                fix_sidebar(os.path.join(root, file))
