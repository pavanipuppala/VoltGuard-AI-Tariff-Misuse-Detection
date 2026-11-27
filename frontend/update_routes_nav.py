import os
import re

def update_app_routes(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    new_content = content
    
    if "import BulkPredictPage" not in new_content:
        new_content = re.sub(
            r'(import PredictPage.*?;\n)',
            r'\1import BulkPredictPage from "./pages/BulkPredictPage";\n',
            new_content
        )
        
    if '<Route path="/bulk-upload"' not in new_content:
        route_str = """        <Route path="/bulk-upload" element={
          <ProtectedRoute>
            <BulkPredictPage {...dashProps} />
          </ProtectedRoute>
        }/>\n"""
        
        new_content = re.sub(
            r'(<Route path="/predict".*?/>\n)',
            r'\1' + route_str,
            new_content,
            flags=re.DOTALL
        )
        
    if new_content != content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Updated App.js in: {file_path}")


def add_sidebar_links(src_dir):
    nav_item_template = """          <button className={`nav-item ${window.location.pathname==="/bulk-upload"?"active":""}`} onClick={() => navigate("/bulk-upload")}>
            <FaCloudUploadAlt className="nav-icon" /> <span>Bulk Upload</span>
          </button>"""
          
    pattern = re.compile(r'(<button.*?onClick=\{\(\) => navigate\("/predict"\)\}.*?>.*?</button>)', re.DOTALL)
    
    for root, _, files in os.walk(src_dir):
        for file in files:
            if file.endswith('.jsx'):
                file_path = os.path.join(root, file)
                if 'BulkPredictPage' in file: continue # skip the one we just made
                
                with open(file_path, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                if '<nav className="sidebar-nav">' in content and '/bulk-upload' not in content:
                    # add icon import if missing
                    if 'FaCloudUploadAlt' not in content:
                        content = re.sub(r'(import \{.*?)(FaSearch)(.*?} from "react-icons/fa";)', r'\1\2, FaCloudUploadAlt\3', content, flags=re.DOTALL)
                    
                    # insert button strictly after predict button ONLY inside the nav
                    content = pattern.sub(r'\1\n' + nav_item_template, content, count=1)
                    
                    with open(file_path, 'w', encoding='utf-8') as f:
                        f.write(content)
                    print(f"Updated sidebar in: {file_path}")

if __name__ == '__main__':
    app_target = r'p:\AI-Powered Tariff Misuse Detection System\AI_Tariff_Misuse_Detection_APTRANSCO\frontend\src\App.js'
    update_app_routes(app_target)
    src_dir = r'p:\AI-Powered Tariff Misuse Detection System\AI_Tariff_Misuse_Detection_APTRANSCO\frontend\src'
    add_sidebar_links(src_dir)
