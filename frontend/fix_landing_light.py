import os

def fix_landing_page_light_mode(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    new_content = content
    
    light_mode_overrides = """
/* ── Light Mode Overrides for Landing Page ── */
[data-theme="light"] .hero-title,
[data-theme="light"] .section-title,
[data-theme="light"] .stat-number,
[data-theme="light"] .step-title,
[data-theme="light"] .feature-title,
[data-theme="light"] .hero-subtitle,
[data-theme="light"] .step-desc,
[data-theme="light"] .feature-desc,
[data-theme="light"] .cta-title,
[data-theme="light"] .cta-subtitle {
  color: var(--text-primary);
}

[data-theme="light"] .nav-links a {
  color: var(--text-primary);
}

[data-theme="light"] .nav-links a:hover {
  color: #3498db;
}

[data-theme="light"] .hero-stat {
  background: rgba(52, 152, 219, 0.05); /* Lighter background for stats in light mode */
  border: 1px solid var(--border-color);
}
"""

    if "/* ── Light Mode Overrides for Landing Page ── */" not in new_content:
        new_content += "\n" + light_mode_overrides

        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Added light mode overrides to {file_path}")
    else:
        print(f"Overrides already exist in {file_path}")


if __name__ == '__main__':
    target = r'p:\AI-Powered Tariff Misuse Detection System\AI_Tariff_Misuse_Detection_APTRANSCO\frontend\src\pages\LandingPage.css'
    fix_landing_page_light_mode(target)
