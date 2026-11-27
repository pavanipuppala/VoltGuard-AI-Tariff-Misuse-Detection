import os
import re

css_dir = r"p:\AI-Powered Tariff Misuse Detection System\AI_Tariff_Misuse_Detection_APTRANSCO\frontend\src\pages"

# Mapping of hardcoded strings to CSS variables
replacements = {
    # Dark backgrounds
    r"#060b18": "var(--bg-primary)",
    r"#0d1b3e": "var(--bg-secondary)",
    
    # Complex Backgrounds/Gradients
    r"linear-gradient\(135deg,\s*#0d1b3e\s*0%,\s*#060b18\s*100%\)": "var(--sidebar-bg)",
    r"linear-gradient\(180deg,\s*#0d1b3e\s*0%,\s*#060b18\s*100%\)": "var(--sidebar-bg)",
    
    # Generic Card Gradients
    r"linear-gradient\(135deg,\s*#0d1b3e,\s*#0a1628\)": "var(--bg-card)",
    r"linear-gradient\(135deg,\s*#0a1628,\s*#060b18\)": "var(--bg-card)",
    r"linear-gradient\(135deg,\s*#0d1b3e,\s*#060b18\)": "var(--sidebar-bg)", # Approximation for other weird gradients

    # Borders
    r"#1e3a6e": "var(--border-color)",

    # Text
    r"#ffffff": "var(--text-primary)",
    r"#8892a4": "var(--text-secondary)",
    r"#e0e0e0": "var(--text-primary)", # Treating near-white as text-primary
}

# The files were heavily relying on these hardcoded colors to look like a dark dashboard.
def process_css_files():
    for filename in os.listdir(css_dir):
        if not filename.endswith('.css'):
            continue
            
        filepath = os.path.join(css_dir, filename)
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
            
        original_content = content
        
        for old, new in replacements.items():
            # Use re.IGNORECASE for hex colors and avoid replacing inside existing vars if any
            content = re.sub(old, new, content, flags=re.IGNORECASE)
            
        if content != original_content:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"Updated {filename}")

if __name__ == "__main__":
    process_css_files()
    print("Done refactoring CSS files.")
