import os

def build_manifest():
    # Load .env variables manually to avoid dependencies
    env_vars = {}
    if os.path.exists('.env'):
        with open('.env', 'r') as f:
            for line in f:
                if '=' in line:
                    key, value = line.strip().split('=', 1)
                    env_vars[key] = value

    if 'GOOGLE_CLIENT_ID' not in env_vars:
        print("Error: GOOGLE_CLIENT_ID not found in .env")
        return

    # Read template
    with open('manifest.template.json', 'r') as f:
        content = f.read()

    # Replace placeholders
    content = content.replace('{{GOOGLE_CLIENT_ID}}', env_vars['GOOGLE_CLIENT_ID'])

    # Write final manifest
    with open('manifest.json', 'w') as f:
        f.write(content)
    
    print("Successfully generated manifest.json from template.")

if __name__ == "__main__":
    build_manifest()
