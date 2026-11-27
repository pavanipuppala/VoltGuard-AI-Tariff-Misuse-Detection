import os

def fix_login_page_light_colors(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    correct_overrides = """
/* ── Light Mode Overrides for Login Page ── */
[data-theme="light"] .login-brand,
[data-theme="light"] .login-left-content h2,
[data-theme="light"] .login-header h2 {
  color: #2c3e50 !important; /* Premium dark slate blue for headings */
}

[data-theme="light"] .login-left-content > p,
[data-theme="light"] .login-header p,
[data-theme="light"] .ls-item p,
[data-theme="light"] .demo-creds p,
[data-theme="light"] .login-footer-text p {
  color: #34495e !important; /* Slightly lighter slate for paragraph text */
}

/* Ensure the left panel gradient looks good in light mode and right panel is white */
[data-theme="light"] .login-left {
  background: linear-gradient(135deg, rgba(52, 152, 219, 0.05) 0%, rgba(255, 255, 255, 1) 100%);
  border-right: 1px solid var(--border-color);
}

[data-theme="light"] .login-right {
  background: var(--bg-primary);
}
"""

    if "/* ── Light Mode Overrides for Login Page ── */" not in content:
        new_content = content.strip() + "\n\n" + correct_overrides.strip() + "\n"
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Corrected light mode overrides applied to {file_path}")
    else:
        print(f"Overrides already exist in {file_path}")

if __name__ == '__main__':
    target = r'p:\AI-Powered Tariff Misuse Detection System\AI_Tariff_Misuse_Detection_APTRANSCO\frontend\src\pages\LoginPage.css'
    fix_login_page_light_colors(target)
