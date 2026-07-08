"""
Standard Python EDA Script using Pandas, Matplotlib, and Seaborn.
Run this script in your local environment with:
    pip install -r requirements.txt
    python eda_pandas.py
"""

import os
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

def run_local_analysis():
    print("=== Starting Local Pandas EDA ===")
    
    # 1. Load Data
    csv_path = 'sales_data.csv'
    if not os.path.exists(csv_path):
        print(f"Error: {csv_path} not found. Please run run_eda.py first to generate the dataset.")
        return
        
    df = pd.read_csv(csv_path)
    print(f"Loaded {len(df)} rows of raw data.")
    
    # 2. Data Cleaning
    print("\n--- Cleaning Data ---")
    # Convert date to datetime
    df['date'] = pd.to_datetime(df['date'], errors='coerce')
    
    # Drop rows with missing critical values
    df = df.dropna(subset=['date', 'product', 'region'])
    
    # Impute missing numeric values with median
    df['price'] = df['price'].fillna(df['price'].median())
    df['quantity'] = df['quantity'].fillna(df['quantity'].median())
    
    # Remove negative values (anomalies)
    df = df[(df['price'] > 0) & (df['quantity'] > 0)]
    
    # Calculate Total Sales
    df['total_sales'] = df['price'] * df['quantity']
    print(f"Cleaned data. Remaining rows: {len(df)}")
    
    # 3. Statistical Summaries
    print("\n--- Statistical Summaries ---")
    stats = df[['price', 'quantity', 'total_sales']].describe()
    print(stats)
    
    # Product Breakdown
    print("\n--- Sales by Product ---")
    product_sales = df.groupby('product')['total_sales'].sum().sort_values(ascending=False)
    print(product_sales)
    
    # Regional Breakdown
    print("\n--- Sales by Region ---")
    region_sales = df.groupby('region')['total_sales'].sum().sort_values(ascending=False)
    print(region_sales)
    
    # 4. Correlation Analysis
    print("\n--- Correlation Matrix ---")
    corr_matrix = df[['price', 'quantity', 'total_sales']].corr()
    print(corr_matrix)
    
    # 5. Visualizations
    print("\n--- Generating Plots ---")
    # Set style
    sns.set_theme(style="darkgrid")
    plt.figure(figsize=(15, 5))
    
    # Plot 1: Histogram of Total Sales
    plt.subplot(1, 3, 1)
    sns.histplot(df['total_sales'], bins=20, kde=True, color='#9E7FFF')
    plt.title('Distribution of Total Sales')
    plt.xlabel('Total Sales ($)')
    
    # Plot 2: Scatter Plot (Price vs Quantity)
    plt.subplot(1, 3, 2)
    sns.scatterplot(data=df, x='price', y='quantity', hue='region', palette='viridis', alpha=0.7)
    plt.title('Price vs. Quantity')
    plt.xlabel('Price ($)')
    plt.ylabel('Quantity')
    
    # Plot 3: Correlation Heatmap
    plt.subplot(1, 3, 3)
    sns.heatmap(corr_matrix, annot=True, cmap='coolwarm', vmin=-1, vmax=1, fmt=".2f")
    plt.title('Correlation Heatmap')
    
    plt.tight_layout()
    output_plot = 'pandas_eda_plots.png'
    plt.savefig(output_plot, dpi=300)
    print(f"Saved visualizations to {output_plot}")
    plt.close()
    
    print("\n=== Local EDA Complete ===")

if __name__ == '__main__':
    run_local_analysis()
