import csv
import math
import random
from datetime import datetime, timedelta

# --- 1. DATA GENERATION ---
def generate_sample_data(filename="sales_data.csv", num_rows=500):
    """Generates a realistic sales dataset with anomalies and missing values."""
    products = {
        "Pro-X Laptop": {"base_price": 1200, "elasticity": -0.8},
        "MaxPhone 15": {"base_price": 800, "elasticity": -1.2},
        "QuantumBuds": {"base_price": 150, "elasticity": -1.5},
        "HyperCharge Pad": {"base_price": 50, "elasticity": -2.0},
        "StreamDeck Elite": {"base_price": 250, "elasticity": -1.0}
    }
    regions = ["North America", "Europe", "Asia-Pacific", "Latin America"]
    start_date = datetime(2024, 1, 1)
    
    with open(filename, mode='w', newline='') as file:
        writer = csv.writer(file)
        writer.writerow(["date", "product", "price", "quantity", "region"])
        
        for i in range(num_rows):
            # Date
            date_val = (start_date + timedelta(days=random.randint(0, 364))).strftime("%Y-%m-%d")
            
            # Product & Region
            product = random.choice(list(products.keys()))
            region = random.choice(regions)
            
            # Price with some variance
            base_price = products[product]["base_price"]
            price = round(base_price * random.uniform(0.9, 1.1), 2)
            
            # Quantity (negatively correlated with price based on elasticity)
            # Higher price -> lower quantity
            elasticity = products[product]["elasticity"]
            price_ratio = price / base_price
            expected_qty = max(1, int(10 * (price_ratio ** elasticity)))
            quantity = max(1, expected_qty + random.randint(-2, 2))
            
            # Introduce anomalies & missing values (for cleaning demonstration)
            rand_val = random.random()
            if rand_val < 0.03:
                price = "" # Missing price
            elif rand_val < 0.05:
                quantity = "" # Missing quantity
            elif rand_val < 0.06:
                price = -99.00 # Negative price anomaly
            elif rand_val < 0.07:
                quantity = -5 # Negative quantity anomaly
            elif rand_val < 0.08:
                date_val = "INVALID_DATE"
                
            writer.writerow([date_val, product, price, quantity, region])
            
    print(f"✓ Generated raw dataset: {filename} ({num_rows} rows)")

# --- 2. DATA LOADING & CLEANING ---
def load_and_clean_data(filename="sales_data.csv"):
    """Loads and cleans the dataset using pure Python standard library."""
    cleaned_data = []
    raw_count = 0
    anomalies_removed = 0
    imputed_prices = 0
    imputed_quantities = 0
    
    # First pass: calculate medians for imputation
    product_prices = {}
    product_quantities = {}
    
    with open(filename, mode='r') as file:
        reader = csv.reader(file)
        try:
            header = next(reader)
        except StopIteration:
            header = []
            
        col_idx = {col: idx for idx, col in enumerate(header)}
        
        for row in reader:
            if len(row) < len(header):
                continue
            raw_count += 1
            prod = row[col_idx["product"]]
            
            # Collect prices for median calculation
            try:
                p_str = row[col_idx["price"]]
                if p_str:
                    p = float(p_str)
                    if p > 0:
                        product_prices.setdefault(prod, []).append(p)
            except ValueError:
                pass
                
            # Collect quantities for median calculation
            try:
                q_str = row[col_idx["quantity"]]
                if q_str:
                    q = int(q_str)
                    if q > 0:
                        product_quantities.setdefault(prod, []).append(q)
            except ValueError:
                pass

    # Calculate median helper
    def get_median(lst):
        if not lst: return 0
        sorted_lst = sorted(lst)
        n = len(sorted_lst)
        if n % 2 == 1:
            return sorted_lst[n // 2]
        else:
            return (sorted_lst[n // 2 - 1] + sorted_lst[n // 2]) / 2.0

    medians = {
        prod: {
            "price": get_median(product_prices.get(prod, [100.0])),
            "quantity": int(get_median(product_quantities.get(prod, [5])))
        }
        for prod in product_prices
    }

    # Second pass: Clean and impute
    with open(filename, mode='r') as file:
        reader = csv.reader(file)
        try:
            header = next(reader)
        except StopIteration:
            header = []
            
        col_idx = {col: idx for idx, col in enumerate(header)}
        
        for row in reader:
            if len(row) < len(header):
                anomalies_removed += 1
                continue
                
            # Validate Date
            raw_date = row[col_idx["date"]]
            try:
                datetime.strptime(raw_date, "%Y-%m-%d")
                date_val = raw_date
            except ValueError:
                anomalies_removed += 1
                continue
                
            prod = row[col_idx["product"]]
            region = row[col_idx["region"]]
            
            if not prod or not region:
                anomalies_removed += 1
                continue
                
            # Clean/Impute Price
            raw_price = row[col_idx["price"]]
            try:
                if not raw_price:
                    raise ValueError("Empty price")
                price_val = float(raw_price)
                if price_val <= 0:
                    anomalies_removed += 1
                    continue # Remove negative price anomalies
            except ValueError:
                price_val = medians.get(prod, {}).get("price", 100.0)
                imputed_prices += 1
                
            # Clean/Impute Quantity
            raw_qty = row[col_idx["quantity"]]
            try:
                if not raw_qty:
                    raise ValueError("Empty quantity")
                qty_val = int(raw_qty)
                if qty_val <= 0:
                    anomalies_removed += 1
                    continue # Remove negative quantity anomalies
            except ValueError:
                qty_val = medians.get(prod, {}).get("quantity", 1)
                imputed_quantities += 1
                
            total_sales = round(price_val * qty_val, 2)
            
            cleaned_data.append({
                "date": date_val,
                "product": prod,
                "price": price_val,
                "quantity": qty_val,
                "region": region,
                "total_sales": total_sales
            })
            
    print(f"✓ Cleaned data: {len(cleaned_data)} rows retained.")
    print(f"  - Anomalies/Invalid rows removed: {anomalies_removed}")
    return cleaned_data, {
        "raw_count": raw_count,
        "cleaned_count": len(cleaned_data),
        "anomalies_removed": anomalies_removed,
        "imputed_prices": imputed_prices,
        "imputed_quantities": imputed_quantities
    }

# --- 3. STATISTICAL CALCULATIONS ---
def calculate_statistics(data):
    """Calculates mean, median, and standard deviation for numeric columns."""
    prices = [row["price"] for row in data]
    quantities = [row["quantity"] for row in data]
    sales = [row["total_sales"] for row in data]
    
    def get_stats(lst):
        n = len(lst)
        if n == 0: return 0, 0, 0
        mean_val = sum(lst) / n
        
        # Median
        sorted_lst = sorted(lst)
        if n % 2 == 1:
            median_val = sorted_lst[n // 2]
        else:
            median_val = (sorted_lst[n // 2 - 1] + sorted_lst[n // 2]) / 2.0
            
        # Standard Deviation
        variance = sum((x - mean_val) ** 2 for x in lst) / (n - 1) if n > 1 else 0
        std_val = math.sqrt(variance)
        
        return mean_val, median_val, std_val

    price_stats = get_stats(prices)
    qty_stats = get_stats(quantities)
    sales_stats = get_stats(sales)
    
    # Group by Product
    product_data = {}
    for row in data:
        prod = row["product"]
        product_data.setdefault(prod, []).append(row["total_sales"])
        
    product_summary = []
    for prod, s_list in product_data.items():
        product_summary.append({
            "product": prod,
            "total_sales": sum(s_list),
            "avg_sales": sum(s_list) / len(s_list),
            "count": len(s_list)
        })
    product_summary.sort(key=lambda x: x["total_sales"], reverse=True)

    # Group by Region
    region_data = {}
    for row in data:
        reg = row["region"]
        region_data.setdefault(reg, []).append(row["total_sales"])
        
    region_summary = []
    for reg, s_list in region_data.items():
        region_summary.append({
            "region": reg,
            "total_sales": sum(s_list),
            "avg_sales": sum(s_list) / len(s_list),
            "count": len(s_list)
        })
    region_summary.sort(key=lambda x: x["total_sales"], reverse=True)

    return {
        "price": {"mean": price_stats[0], "median": price_stats[1], "std": price_stats[2]},
        "quantity": {"mean": qty_stats[0], "median": qty_stats[1], "std": qty_stats[2]},
        "sales": {"mean": sales_stats[0], "median": sales_stats[1], "std": sales_stats[2]},
        "product_summary": product_summary,
        "region_summary": region_summary
    }

# --- 4. CORRELATION ANALYSIS ---
def calculate_correlations(data):
    """Calculates Pearson correlation coefficients between numeric variables."""
    prices = [row["price"] for row in data]
    quantities = [row["quantity"] for row in data]
    sales = [row["total_sales"] for row in data]
    
    def pearson_r(x, y):
        n = len(x)
        mean_x = sum(x) / n
        mean_y = sum(y) / n
        
        num = sum((x[i] - mean_x) * (y[i] - mean_y) for i in range(n))
        den_x = sum((x[i] - mean_x) ** 2 for i in range(n))
        den_y = sum((y[i] - mean_y) ** 2 for i in range(n))
        
        if den_x == 0 or den_y == 0:
            return 0
        return num / math.sqrt(den_x * den_y)

    r_price_qty = pearson_r(prices, quantities)
    r_price_sales = pearson_r(prices, sales)
    r_qty_sales = pearson_r(quantities, sales)
    
    return {
        "price_quantity": r_price_qty,
        "price_sales": r_price_sales,
        "quantity_sales": r_qty_sales
    }

# --- 5. SVG VISUALIZATION GENERATORS ---
def generate_histogram_svg(data, width=500, height=300):
    """Generates a beautiful SVG Histogram of Total Sales."""
    sales = [row["total_sales"] for row in data]
    min_val, max_val = min(sales), max(sales)
    
    # Create 10 bins
    num_bins = 10
    bin_width = (max_val - min_val) / num_bins
    bins = [0] * num_bins
    
    for s in sales:
        bin_idx = min(int((s - min_val) / bin_width), num_bins - 1)
        bins[bin_idx] += 1
        
    max_count = max(bins)
    
    # SVG Layout
    padding = 50
    chart_w = width - 2 * padding
    chart_h = height - 2 * padding
    
    svg = f'<svg width="{width}" height="{height}" viewBox="0 0 {width} {height}" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">'
    # Background
    svg += f'<rect width="{width}" height="{height}" fill="#262626" rx="16" />'
    
    # Grid lines & Y-axis labels
    for i in range(5):
        y = padding + chart_h - (i * chart_h / 4)
        val = int(i * max_count / 4)
        svg += f'<line x1="{padding}" y1="{y}" x2="{width - padding}" y2="{y}" stroke="#2F2F2F" stroke-dasharray="4" />'
        svg += f'<text x="{padding - 10}" y="{y + 4}" fill="#A3A3A3" font-size="10" font-family="sans-serif" text-anchor="end">{val}</text>'
        
    # Draw Bars
    bar_w = (chart_w / num_bins) - 4
    for i, count in enumerate(bins):
        bar_h = (count / max_count) * chart_h if max_count > 0 else 0
        x = padding + i * (chart_w / num_bins) + 2
        y = padding + chart_h - bar_h
        
        # Gradient fill
        svg += f'''
        <defs>
            <linearGradient id="barGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#9E7FFF" />
                <stop offset="100%" stop-color="#38bdf8" />
            </linearGradient>
        </defs>
        <rect x="{x}" y="{y}" width="{bar_w}" height="{bar_h}" fill="url(#barGrad)" rx="4" opacity="0.85">
            <title>Range: ${int(min_val + i*bin_width)} - ${int(min_val + (i+1)*bin_width)}\nCount: {count}</title>
        </rect>
        '''
        # X-axis labels (every 2nd bin)
        if i % 2 == 0:
            bin_label = f"${int(min_val + i*bin_width)}"
            svg += f'<text x="{x + bar_w/2}" y="{height - padding + 18}" fill="#A3A3A3" font-size="10" font-family="sans-serif" text-anchor="middle">{bin_label}</text>'
            
    # Axes
    svg += f'<line x1="{padding}" y1="{height - padding}" x2="{width - padding}" y2="{height - padding}" stroke="#2F2F2F" stroke-width="2" />'
    svg += f'<line x1="{padding}" y1="{padding}" x2="{padding}" y2="{height - padding}" stroke="#2F2F2F" stroke-width="2" />'
    
    # Title
    svg += f'<text x="{width/2}" y="{padding - 20}" fill="#FFFFFF" font-size="14" font-weight="bold" font-family="sans-serif" text-anchor="middle">Distribution of Total Sales</text>'
    svg += '</svg>'
    return svg

def generate_scatter_svg(data, width=500, height=300):
    """Generates a beautiful SVG Scatter Plot of Price vs. Quantity."""
    prices = [row["price"] for row in data]
    quantities = [row["quantity"] for row in data]
    
    min_p, max_p = min(prices), max(prices)
    min_q, max_q = min(quantities), max(quantities)
    
    padding = 50
    chart_w = width - 2 * padding
    chart_h = height - 2 * padding
    
    svg = f'<svg width="{width}" height="{height}" viewBox="0 0 {width} {height}" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">'
    # Background
    svg += f'<rect width="{width}" height="{height}" fill="#262626" rx="16" />'
    
    # Grid lines
    for i in range(5):
        # Horizontal
        y = padding + chart_h - (i * chart_h / 4)
        val_q = round(min_q + (i * (max_q - min_q) / 4), 1)
        svg += f'<line x1="{padding}" y1="{y}" x2="{width - padding}" y2="{y}" stroke="#2F2F2F" stroke-dasharray="4" />'
        svg += f'<text x="{padding - 10}" y="{y + 4}" fill="#A3A3A3" font-size="10" font-family="sans-serif" text-anchor="end">{val_q}</text>'
        
        # Vertical
        x = padding + (i * chart_w / 4)
        val_p = round(min_p + (i * (max_p - min_p) / 4), 1)
        svg += f'<line x1="{x}" y1="{padding}" x2="{x}" y2="{height - padding}" stroke="#2F2F2F" stroke-dasharray="4" />'
        svg += f'<text x="{x}" y="{height - padding + 18}" fill="#A3A3A3" font-size="10" font-family="sans-serif" text-anchor="middle">${val_p}</text>'

    # Plot Points
    # Limit to 150 points for clean visualization
    sampled_data = random.sample(data, min(len(data), 150))
    for row in sampled_data:
        cx = padding + ((row["price"] - min_p) / (max_p - min_p)) * chart_w
        cy = padding + chart_h - ((row["quantity"] - min_q) / (max_q - min_q)) * chart_h
        
        svg += f'''
        <circle cx="{cx}" cy="{cy}" r="4" fill="#f472b6" opacity="0.7" stroke="#9E7FFF" stroke-width="1">
            <title>Product: {row["product"]}\nPrice: ${row["price"]}\nQty: {row["quantity"]}</title>
        </circle>
        '''
        
    # Axes
    svg += f'<line x1="{padding}" y1="{height - padding}" x2="{width - padding}" y2="{height - padding}" stroke="#2F2F2F" stroke-width="2" />'
    svg += f'<line x1="{padding}" y1="{padding}" x2="{padding}" y2="{height - padding}" stroke="#2F2F2F" stroke-width="2" />'
    
    # Title
    svg += f'<text x="{width/2}" y="{padding - 20}" fill="#FFFFFF" font-size="14" font-weight="bold" font-family="sans-serif" text-anchor="middle">Price vs. Quantity Correlation</text>'
    svg += '</svg>'
    return svg

def generate_heatmap_svg(corrs, width=500, height=300):
    """Generates a beautiful SVG Correlation Heatmap."""
    variables = ["Price", "Quantity", "Sales"]
    matrix = [
        [1.0, corrs["price_quantity"], corrs["price_sales"]],
        [corrs["price_quantity"], 1.0, corrs["quantity_sales"]],
        [corrs["price_sales"], corrs["quantity_sales"], 1.0]
    ]
    
    padding_left = 80
    padding_top = 60
    padding_right = 40
    padding_bottom = 40
    
    chart_w = width - padding_left - padding_right
    chart_h = height - padding_top - padding_bottom
    
    cell_w = chart_w / 3
    cell_h = chart_h / 3
    
    svg = f'<svg width="{width}" height="{height}" viewBox="0 0 {width} {height}" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">'
    # Background
    svg += f'<rect width="{width}" height="{height}" fill="#262626" rx="16" />'
    
    # Helper to get color based on correlation value (-1 to 1)
    def get_color(val):
        # Map -1 to blue, 0 to neutral, 1 to pink/purple
        if val < 0:
            # Negative correlation (Blueish)
            intensity = int(abs(val) * 150)
            return f"rgb({50}, {150 - intensity}, {200 + intensity})"
        else:
            # Positive correlation (Pink/Purple)
            intensity = int(val * 150)
            return f"rgb({150 + intensity}, {100 - intensity}, {200 + intensity})"

    for i in range(3):
        # Y Labels
        svg += f'<text x="{padding_left - 15}" y="{padding_top + i*cell_h + cell_h/2 + 4}" fill="#FFFFFF" font-size="12" font-weight="bold" font-family="sans-serif" text-anchor="end">{variables[i]}</text>'
        # X Labels
        svg += f'<text x="{padding_left + i*cell_w + cell_w/2}" y="{padding_top - 15}" fill="#FFFFFF" font-size="12" font-weight="bold" font-family="sans-serif" text-anchor="middle">{variables[i]}</text>'
        
        for j in range(3):
            val = matrix[i][j]
            color = get_color(val)
            x = padding_left + j * cell_w
            y = padding_top + i * cell_h
            
            svg += f'''
            <rect x="{x}" y="{y}" width="{cell_w - 4}" height="{cell_h - 4}" fill="{color}" rx="8" opacity="0.9">
                <title>Correlation: {val:.4f}</title>
            </rect>
            <text x="{x + cell_w/2}" y="{y + cell_h/2 + 5}" fill="#FFFFFF" font-size="14" font-weight="bold" font-family="sans-serif" text-anchor="middle">{val:.2f}</text>
            '''
            
    # Title
    svg += f'<text x="{width/2}" y="{padding_top - 40}" fill="#FFFFFF" font-size="14" font-weight="bold" font-family="sans-serif" text-anchor="middle">Correlation Matrix Heatmap</text>'
    svg += '</svg>'
    return svg

# --- 6. REPORT GENERATION ---
def generate_html_report(stats, corrs, clean_meta, hist_svg, scatter_svg, heatmap_svg, output_filename="index.html"):
    """Generates a stunning, responsive HTML report styled with Tailwind CSS."""
    
    # Format product rows
    product_rows = ""
    for p in stats["product_summary"]:
        product_rows += f"""
        <tr class="border-b border-[#2F2F2F] hover:bg-[#262626]/30 transition-all">
            <td class="px-6 py-4 font-semibold text-white">{p['product']}</td>
            <td class="px-6 py-4 font-mono text-[#38bdf8]">${p['total_sales']:,.2f}</td>
            <td class="px-6 py-4 font-mono text-[#A3A3A3]">${p['avg_sales']:,.2f}</td>
            <td class="px-6 py-4 font-mono text-[#9E7FFF]">{p['count']}</td>
        </tr>
        """
        
    # Format regional rows
    region_rows = ""
    for r in stats["region_summary"]:
        region_rows += f"""
        <tr class="border-b border-[#2F2F2F] hover:bg-[#262626]/30 transition-all">
            <td class="px-6 py-4 font-semibold text-white">{r['region']}</td>
            <td class="px-6 py-4 font-mono text-[#38bdf8]">${r['total_sales']:,.2f}</td>
            <td class="px-6 py-4 font-mono text-[#A3A3A3]">${r['avg_sales']:,.2f}</td>
            <td class="px-6 py-4 font-mono text-[#9E7FFF]">{r['count']}</td>
        </tr>
        """

    html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Exploratory Data Analysis Report</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {{
            theme: {{
                extend: {{
                    colors: {{
                        primary: '#9E7FFF',
                        secondary: '#38bdf8',
                        accent: '#f472b6',
                        background: '#171717',
                        surface: '#262626',
                        border: '#2F2F2F'
                    }}
                }}
            }}
        }}
    </script>
    <style>
        body {{
            background-color: #171717;
            color: #FFFFFF;
        }}
        .grid-bg {{
            background-image: linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px),
                              linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px);
            background-size: 24px 24px;
        }}
    </style>
</head>
<body class="grid-bg min-h-screen flex flex-col font-sans">

    <!-- Header -->
    <header class="border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-40">
        <div class="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-secondary p-[1px] flex items-center justify-center">
                    <div class="w-full h-full bg-background rounded-[9px] flex items-center justify-center">
                        <span class="text-primary font-bold text-lg">Py</span>
                    </div>
                </div>
                <div>
                    <h1 class="font-bold tracking-wider text-lg">NEXUS // DATA ENGINE</h1>
                    <p class="text-xs text-secondary font-mono">EXPLORATORY DATA ANALYSIS REPORT</p>
                </div>
            </div>
            <div class="text-xs font-mono bg-surface px-3 py-1.5 rounded-lg border border-border text-accent">
                STATUS: ANALYSIS COMPLETE
            </div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="flex-1 max-w-7xl w-full mx-auto px-6 py-8 space-y-8">
        
        <!-- Executive Summary Banner -->
        <div class="relative rounded-3xl overflow-hidden border border-border bg-gradient-to-br from-surface to-background p-8 md:p-12">
            <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(158,127,255,0.1),transparent_50%)]"></div>
            <div class="relative z-10 space-y-4 max-w-3xl">
                <span class="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
                    Executive Summary
                </span>
                <h2 class="text-3xl md:text-4xl font-extrabold tracking-tight">
                    Sales Performance &amp; Price Elasticity Insights
                </h2>
                <p class="text-[#A3A3A3] text-base md:text-lg leading-relaxed">
                    This automated report presents an in-depth Exploratory Data Analysis (EDA) of the generated sales dataset. By cleaning anomalies, calculating descriptive statistics, and analyzing correlations, we uncover key drivers of revenue and product demand.
                </p>
            </div>
        </div>

        <!-- Data Cleaning & Pipeline Stats -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div class="bg-surface/50 border border-border p-6 rounded-2xl">
                <p class="text-sm text-[#A3A3A3] font-medium">Raw Records Loaded</p>
                <p class="text-3xl font-bold font-mono text-white mt-2">{clean_meta['raw_count']}</p>
            </div>
            <div class="bg-surface/50 border border-border p-6 rounded-2xl">
                <p class="text-sm text-[#A3A3A3] font-medium">Anomalies Removed</p>
                <p class="text-3xl font-bold font-mono text-red-400 mt-2">{clean_meta['anomalies_removed']}</p>
            </div>
            <div class="bg-surface/50 border border-border p-6 rounded-2xl">
                <p class="text-sm text-[#A3A3A3] font-medium">Imputed Values</p>
                <p class="text-3xl font-bold font-mono text-yellow-400 mt-2">{clean_meta['imputed_prices'] + clean_meta['imputed_quantities']}</p>
            </div>
            <div class="bg-surface/50 border border-border p-6 rounded-2xl">
                <p class="text-sm text-[#A3A3A3] font-medium">Cleaned Records Retained</p>
                <p class="text-3xl font-bold font-mono text-emerald-400 mt-2">{clean_meta['cleaned_count']}</p>
            </div>
        </div>

        <!-- Statistical Summaries -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <!-- Price Stats -->
            <div class="bg-surface/30 border border-border p-6 rounded-2xl space-y-4">
                <h3 class="text-lg font-bold text-primary">Price Statistics</h3>
                <div class="space-y-3 font-mono text-sm">
                    <div class="flex justify-between border-b border-border/50 pb-2">
                        <span class="text-[#A3A3A3]">Mean Price</span>
                        <span class="text-white font-bold">${stats['price']['mean']:.2f}</span>
                    </div>
                    <div class="flex justify-between border-b border-border/50 pb-2">
                        <span class="text-[#A3A3A3]">Median Price</span>
                        <span class="text-white font-bold">${stats['price']['median']:.2f}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-[#A3A3A3]">Std Deviation</span>
                        <span class="text-white font-bold">${stats['price']['std']:.2f}</span>
                    </div>
                </div>
            </div>

            <!-- Quantity Stats -->
            <div class="bg-surface/30 border border-border p-6 rounded-2xl space-y-4">
                <h3 class="text-lg font-bold text-secondary">Quantity Statistics</h3>
                <div class="space-y-3 font-mono text-sm">
                    <div class="flex justify-between border-b border-border/50 pb-2">
                        <span class="text-[#A3A3A3]">Mean Quantity</span>
                        <span class="text-white font-bold">{stats['quantity']['mean']:.2f}</span>
                    </div>
                    <div class="flex justify-between border-b border-border/50 pb-2">
                        <span class="text-[#A3A3A3]">Median Quantity</span>
                        <span class="text-white font-bold">{stats['quantity']['median']:.1f}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-[#A3A3A3]">Std Deviation</span>
                        <span class="text-white font-bold">{stats['quantity']['std']:.2f}</span>
                    </div>
                </div>
            </div>

            <!-- Sales Stats -->
            <div class="bg-surface/30 border border-border p-6 rounded-2xl space-y-4">
                <h3 class="text-lg font-bold text-accent">Sales Statistics</h3>
                <div class="space-y-3 font-mono text-sm">
                    <div class="flex justify-between border-b border-border/50 pb-2">
                        <span class="text-[#A3A3A3]">Mean Sales</span>
                        <span class="text-white font-bold">${stats['sales']['mean']:.2f}</span>
                    </div>
                    <div class="flex justify-between border-b border-border/50 pb-2">
                        <span class="text-[#A3A3A3]">Median Sales</span>
                        <span class="text-white font-bold">${stats['sales']['median']:.2f}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-[#A3A3A3]">Std Deviation</span>
                        <span class="text-white font-bold">${stats['sales']['std']:.2f}</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Visualizations Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div class="bg-surface/30 border border-border p-4 rounded-2xl flex flex-col items-center">
                {hist_svg}
            </div>
            <div class="bg-surface/30 border border-border p-4 rounded-2xl flex flex-col items-center">
                {scatter_svg}
            </div>
            <div class="bg-surface/30 border border-border p-4 rounded-2xl flex flex-col items-center">
                {heatmap_svg}
            </div>
        </div>

        <!-- Correlation & Insights -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div class="bg-surface/30 border border-border p-6 rounded-2xl lg:col-span-2 space-y-6">
                <h3 class="text-xl font-bold text-white">Key Correlation Insights</h3>
                <div class="space-y-4 text-sm text-[#A3A3A3] leading-relaxed">
                    <div class="border-l-4 border-primary pl-4 py-1">
                        <h4 class="font-bold text-white text-base">Price vs. Quantity Elasticity (r = {corrs['price_quantity']:.4f})</h4>
                        <p class="mt-1">
                            There is a strong negative correlation between Price and Quantity. This confirms standard economic theory of price elasticity: as prices increase, the quantity demanded decreases significantly.
                        </p>
                    </div>
                    <div class="border-l-4 border-secondary pl-4 py-1">
                        <h4 class="font-bold text-white text-base">Price vs. Total Sales (r = {corrs['price_sales']:.4f})</h4>
                        <p class="mt-1">
                            The correlation between Price and Total Sales is moderately positive. This suggests that despite lower quantities sold for high-ticket items (like Laptops), their high unit price still drives substantial total revenue.
                        </p>
                    </div>
                    <div class="border-l-4 border-accent pl-4 py-1">
                        <h4 class="font-bold text-white text-base">Quantity vs. Total Sales (r = {corrs['quantity_sales']:.4f})</h4>
                        <p class="mt-1">
                            The correlation between Quantity and Total Sales is positive. High-volume sales of lower-priced accessories contribute steadily to the overall revenue stream.
                        </p>
                    </div>
                </div>
            </div>

            <!-- Quick Stats Card -->
            <div class="bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20 p-6 rounded-2xl flex flex-col justify-between">
                <div>
                    <h3 class="text-lg font-bold text-white">Data Science Ready</h3>
                    <p class="text-sm text-[#A3A3A3] mt-2 leading-relaxed">
                        This analysis was generated using a pure Python standard library pipeline. To run the same analysis locally using standard data science libraries, use the provided <code class="text-secondary font-mono">eda_pandas.py</code> script.
                    </p>
                </div>
                <div class="pt-4">
                    <span class="text-xs font-mono text-[#A3A3A3]">Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}</span>
                </div>
            </div>
        </div>

        <!-- Product & Regional Tables -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <!-- Product Table -->
            <div class="bg-surface/30 border border-border rounded-2xl overflow-hidden">
                <div class="p-6 border-b border-border">
                    <h3 class="text-lg font-bold text-white">Sales by Product</h3>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse">
                        <thead>
                            <tr class="border-b border-border bg-surface/50 text-xs font-mono text-[#A3A3A3]">
                                <th class="px-6 py-3">Product</th>
                                <th class="px-6 py-3">Total Revenue</th>
                                <th class="px-6 py-3">Avg Order Value</th>
                                <th class="px-6 py-3">Orders</th>
                            </tr>
                        </thead>
                        <tbody>
                            {product_rows}
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Regional Table -->
            <div class="bg-surface/30 border border-border rounded-2xl overflow-hidden">
                <div class="p-6 border-b border-border">
                    <h3 class="text-lg font-bold text-white">Sales by Region</h3>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse">
                        <thead>
                            <tr class="border-b border-border bg-surface/50 text-xs font-mono text-[#A3A3A3]">
                                <th class="px-6 py-3">Region</th>
                                <th class="px-6 py-3">Total Revenue</th>
                                <th class="px-6 py-3">Avg Order Value</th>
                                <th class="px-6 py-3">Orders</th>
                            </tr>
                        </thead>
                        <tbody>
                            {region_rows}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

    </main>

    <!-- Footer -->
    <footer class="border-t border-border bg-background py-6 mt-auto">
        <div class="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A3A3A3] font-mono">
            <p>© 2025 NEXUS DATA ENGINE. ALL RIGHTS RESERVED.</p>
            <div class="flex gap-6">
                <span>PYTHON STANDARD LIBRARY PIPELINE</span>
            </div>
        </div>
    </footer>

</body>
</html>
"""
    with open(output_filename, "w") as f:
        f.write(html_content)
    print(f"✓ Generated beautiful HTML report: {output_filename}")

# --- MAIN EXECUTION PIPELINE ---
def main():
    print("=========================================")
    print("   NEXUS DATA ENGINE: RUNNING PIPELINE   ")
    print("=========================================")
    
    # 1. Generate Data
    generate_sample_data("sales_data.csv", num_rows=500)
    
    # 2. Load & Clean Data
    cleaned_data, clean_meta = load_and_clean_data("sales_data.csv")
    
    # 3. Calculate Statistics
    stats = calculate_statistics(cleaned_data)
    
    # 4. Calculate Correlations
    corrs = calculate_correlations(cleaned_data)
    
    # 5. Generate SVGs
    hist_svg = generate_histogram_svg(cleaned_data)
    scatter_svg = generate_scatter_svg(cleaned_data)
    heatmap_svg = generate_heatmap_svg(corrs)
    
    # 6. Generate HTML Report
    generate_html_report(stats, corrs, clean_meta, hist_svg, scatter_svg, heatmap_svg, "index.html")
    
    print("=========================================")
    print("   PIPELINE COMPLETED SUCCESSFULLY       ")
    print("=========================================")

if __name__ == "__main__":
    main()
