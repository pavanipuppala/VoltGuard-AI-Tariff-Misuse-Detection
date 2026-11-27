import os
import re

# The mapping from hardcoded old dark theme colors to CSS variables.
replacements = {
    r'linear-gradient\(135deg,\s*(var\(--bg-secondary\)|#0d1b3e),\s*#0a1628\)': 'var(--bg-card)',
    r'linear-gradient\(135deg,\s*#0a1628,\s*var\(--bg-primary\)\)': 'var(--bg-card)',
    r'linear-gradient\(135deg,\s*#0d1b3e,\s*#1a1040\)': 'var(--bg-card)',
    r'#060b18': 'var(--bg-primary)',
    r'#0d1b3e': 'var(--bg-secondary)',
    r'#1e3a6e': 'var(--border-color)',
    r'#8892a4': 'var(--text-secondary)',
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
                # index.css defines the variables, we don't want to replace them there
                if file == 'index.css':
                    continue
                file_path = os.path.join(root, file)
                process_file(file_path)

if __name__ == '__main__':
    src_dir = r'p:\AI-Powered Tariff Misuse Detection System\AI_Tariff_Misuse_Detection_APTRANSCO\frontend\src'
    walk_dir(src_dir)
    print("Refactoring complete.")
