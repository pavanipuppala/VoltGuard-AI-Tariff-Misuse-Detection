import os
import re

target_dir = r"p:\AI-Powered Tariff Misuse Detection System\AI_Tariff_Misuse_Detection_APTRANSCO\frontend\src\pages"

for root, _, files in os.walk(target_dir):
    for f in files:
        if not f.endswith('.jsx'): continue
        path = os.path.join(root, f)
        try:
            with open(path, 'r', encoding='utf-8') as file:
                content = file.read()
            
            original_content = content
            
            # Skip if already injected
            if "NotificationBell" in content:
                continue

            # 1. Add import
            import_statement = 'import NotificationBell from "../components/NotificationBell";\n'
            # Find last import
            last_import_index = content.rfind('import ')
            if last_import_index != -1:
                end_of_line = content.find('\n', last_import_index)
                content = content[:end_of_line+1] + import_statement + content[end_of_line+1:]
            
            # 2. Inject <NotificationBell /> before theme toggle
            # Looks like: <button className="theme-toggle-btn"
            target_str = '<button className="theme-toggle-btn"'
            bell_str = '<NotificationBell />\n            '
            content = content.replace(target_str, bell_str + target_str)

            if content != original_content:
                with open(path, 'w', encoding='utf-8') as file:
                    file.write(content)
                print(f"Injected Bell into {f}")

        except Exception as e:
            print(f"Error on {f}: {e}")
