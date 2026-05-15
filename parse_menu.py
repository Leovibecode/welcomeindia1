import re

with open('raw_menu.txt', 'r', encoding='utf-8') as f:
    lines = [l.strip() for l in f.readlines() if l.strip()]

# Find all categories
cat_indices = []
for i, line in enumerate(lines):
    if line.endswith(" Artikel"):
        cat_indices.append(i - 1)

categories = []
for idx_of_cat in range(len(cat_indices)):
    start_idx = cat_indices[idx_of_cat]
    end_idx = cat_indices[idx_of_cat + 1] if idx_of_cat + 1 < len(cat_indices) else len(lines)
    
    cat_name = lines[start_idx]
    cat_blocks = lines[start_idx+2:end_idx]
    
    cat_desc = ""
    # "Alle Pizza..." or "Alle Salate..." or "Alle Gerichte..."
    if cat_blocks and (cat_blocks[0].startswith("Alle ") or cat_blocks[0].startswith("Die ") or "erhältlich" in cat_blocks[0]):
        cat_desc = cat_blocks[0]
        cat_blocks = cat_blocks[1:]
    
    # parse items
    items = []
    
    item_start_indices = [i for i, line in enumerate(cat_blocks) if line == "Produktinfo"]
    for k in range(len(item_start_indices)):
        i_start = item_start_indices[k] - 1 # item name
        i_price = item_start_indices[k] + 1
        i_desc_start = item_start_indices[k] + 2
        i_end = item_start_indices[k+1] - 1 if k + 1 < len(item_start_indices) else len(cat_blocks)
        
        name = cat_blocks[i_start]
        price = cat_blocks[i_price]
        desc = " ".join(cat_blocks[i_desc_start:i_end])
        
        items.append({
            "name": name,
            "price": price,
            "desc": desc
        })
        
    categories.append({
        "name": cat_name,
        "desc": cat_desc,
        "items": items
    })

# Build the HTML
html_parts = []
html_parts.append('''
  <!-- Menu Preview Section -->
  <section id="speisekarte" class="fade-in-section" style="padding-top: 3rem; background-color: var(--clr-light);">
    <div class="container" style="position: relative; z-index: 1;">
      <h2 class="section-title">Unsere Speisekarte</h2>
      
      <div class="menu-nav-links" style="display: flex; flex-wrap: wrap; gap: 0.5rem; justify-content: center; margin-bottom: 3rem;">
''')

for i, cat in enumerate(categories):
    cat_id = f"cat-{i}"
    html_parts.append(f'<a href="#{cat_id}" class="filter-btn" style="text-decoration:none; display:inline-block; font-size: 0.9rem; padding: 0.4rem 1rem;">{cat["name"]}</a>')

html_parts.append('''
      </div>
''')

for i, cat in enumerate(categories):
    cat_id = f"cat-{i}"
    html_parts.append(f'''
      <div class="menu-category" id="{cat_id}" style="margin-bottom: 4rem; scroll-margin-top: 100px;">
        <h3 style="font-size: 2rem; color: var(--clr-saffron); border-bottom: 2px solid var(--clr-gold); padding-bottom: 0.5rem; margin-bottom: 0.5rem;">{cat["name"]}</h3>
''')
    if cat["desc"]:
        html_parts.append(f'        <p style="margin-bottom: 1.5rem; font-style: italic; color: #666;">{cat["desc"]}</p>')
    else:
        html_parts.append(f'        <div style="margin-bottom: 1.5rem;"></div>')
        
    html_parts.append('        <div class="menu-list" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 2rem;">')
    
    for item in cat["items"]:
        price_display = "" if item["price"] == "Nicht verfügbar" else item["price"]
        
        html_parts.append(f'''
          <div class="menu-list-item" style="display: flex; flex-direction: column;">
            <div class="menu-item-header" style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px dotted #ccc; margin-bottom: 0.5rem;">
              <h4 style="font-size: 1.15rem; color: var(--clr-burgundy); margin: 0; background: var(--clr-light); padding-right: 0.5rem;">{item["name"]}</h4>
              <span class="price" style="font-weight: bold; color: var(--clr-dark); background: var(--clr-light); padding-left: 0.5rem; white-space: nowrap;">{price_display}</span>
            </div>
            <p style="font-size: 0.95rem; color: #555; margin-top: 0;">{item["desc"]}</p>
          </div>
''')
    html_parts.append('        </div>')
    html_parts.append('      </div>')

html_parts.append('''
      <div style="text-align: center; margin-top: 3rem;">
        <a href="#reservierung" class="btn btn-burgundy">Jetzt Tisch reservieren</a>
      </div>
    </div>
  </section>
''')

menu_html = "".join(html_parts)

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace menu section
content = re.sub(r'<!-- Menu Preview Section -->.*?<!-- About Us Section -->', menu_html + '\n  <!-- About Us Section -->', content, flags=re.DOTALL)

# Replace address and phone
content = content.replace('Musterstraße 123', 'Himmeroder Str 31')
content = content.replace('+49 6571 XXXXXXX', '06571 9009044')
content = content.replace('tel:+496571XXXXXXX', 'tel:065719009044')

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(content)

print("Successfully generated menu and updated index.html")
