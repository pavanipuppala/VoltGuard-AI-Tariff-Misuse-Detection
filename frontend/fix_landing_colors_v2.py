import os
import re

def fix_landing_page_light_colors(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Remove the previous override block if it exists
    content = re.sub(r'/\* ── Light Mode Overrides for Landing Page ── \*/.*', '', content, flags=re.DOTALL)

    # Let's append the correct robust overrides
    correct_overrides = """
/* ── Light Mode Overrides for Landing Page ── */
[data-theme="light"] .nav-brand,
[data-theme="light"] .hero h1,
[data-theme="light"] .visual-card strong,
[data-theme="light"] .section-header h2,
[data-theme="light"] .feature-card h3,
[data-theme="light"] .step-card h3,
[data-theme="light"] .cta-section h2,
[data-theme="light"] .footer-brand {
  color: #2c3e50 !important; /* Premium dark slate blue for headings instead of white */
}

/* Make sure the subtitle and description text are also clearly visible */
[data-theme="light"] .hero-sub,
[data-theme="light"] .visual-card p,
[data-theme="light"] .section-header p,
[data-theme="light"] .feature-card p,
[data-theme="light"] .step-card p,
[data-theme="light"] .cta-section p,
[data-theme="light"] .landing-footer p {
  color: #34495e !important; /* Slightly lighter slate for paragraph text */
}

/* Nav links in light mode */
[data-theme="light"] .nav-links a {
  color: #34495e !important;
  font-weight: 600;
}
[data-theme="light"] .nav-links a:hover {
  color: #3498db !important;
}

/* Ensure the navbar background stays mostly white/light when scrolled in light mode */
[data-theme="light"] .navbar.scrolled {
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
}
"""
    new_content = content.strip() + "\n\n" + correct_overrides.strip() + "\n"

    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(new_content)
    print(f"Corrected light mode overrides applied to {file_path}")

if __name__ == '__main__':
    target = r'p:\AI-Powered Tariff Misuse Detection System\AI_Tariff_Misuse_Detection_APTRANSCO\frontend\src\pages\LandingPage.css'
    fix_landing_page_light_colors(target)
