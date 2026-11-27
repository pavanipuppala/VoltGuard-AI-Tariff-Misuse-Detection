import os
import re

target_dir = r"p:\AI-Powered Tariff Misuse Detection System\AI_Tariff_Misuse_Detection_APTRANSCO\frontend\src"

for root, _, files in os.walk(target_dir):
    for f in files:
        if not f.endswith('.jsx'): continue
        path = os.path.join(root, f)
        try:
            with open(path, 'r', encoding='utf-8') as file:
                content = file.read()
            
            original_content = content
            
            # Check if navItems is defined and Bulk Upload is missing inside simple navItems
            if "const navItems =" in content and "/bulk-upload" not in content:
                # Add FaCloudUploadAlt to react-icons/fa if missing
                if "react-icons/fa" in content and "FaCloudUploadAlt" not in content:
                    content = re.sub(r'(import\s+\{.*?)(\bFaSearch\b)(.*?\})', r'\1\2, FaCloudUploadAlt\3', content, flags=re.DOTALL)

                # Insert into navItems array after Predict
                bulk_item = '    { icon: <FaCloudUploadAlt />, label: "Bulk Upload",    path: "/bulk-upload" },\n'
                predict_pattern = r'(\{ icon:\s*<FaSearch />,\s*label:\s*["\']Predict["\'],\s*path:\s*["\']/predict["\']\s*\},?\s*\n)'
                content = re.sub(predict_pattern, r'\g<1>' + bulk_item, content, count=1)
                
                # Handling AboutPage where Predict might be different spacing
                if content == original_content:
                    predict_pattern_alt = r'(\{ icon:[^}]+label:\s*["\']Predict["\'][^}]+path:\s*["\']/predict["\']\s*\},?\s*)'
                    content = re.sub(predict_pattern_alt, r'\g<1>\n' + bulk_item, content, count=1)

                if content != original_content:
                    with open(path, 'w', encoding='utf-8') as file:
                        file.write(content)
                    print(f"Updated {f}")
        except Exception as e:
            print(f"Error on {f}: {e}")
