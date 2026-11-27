import os
import re

replacements = {
    r'#0a0e1a': 'var(--bg-primary)',
    r'#0f1628': 'var(--bg-secondary)',
    r'#1e2d4a': 'var(--border-color)',
    r'#8892b0': 'var(--text-secondary)',
    r'#e8eaf6': 'var(--text-primary)',
    r'#c0cae0': 'var(--text-secondary)',
    r'#1a3a6e': 'var(--border-color)',
    r'#0a1628': 'var(--bg-primary)'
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

def walk_dir(directory):
    for root, _, files in os.walk(directory):
        for file in files:
            if file.endswith('.css') or file.endswith('.jsx') or file.endswith('.js'):
                if file == 'index.css':
                    continue
                file_path = os.path.join(root, file)
                process_file(file_path)

if __name__ == '__main__':
    src_dir = r'p:\AI-Powered Tariff Misuse Detection System\AI_Tariff_Misuse_Detection_APTRANSCO\frontend\src'
    walk_dir(src_dir)
    print("Refactoring all remaining backbone colors complete.")
