import sqlite3
import os
import logging
from datetime import datetime

logger = logging.getLogger("Database")
logging.basicConfig(level=logging.INFO)

GST_DB_NAME = "gst_cache.db"
HSN_DB_NAME = "hsn_database.db"

def load_excel_to_database(excel_file="product_database_bills.xlsx"):
    import pandas as pd
    
    if not os.path.exists(excel_file):
        logger.warning(f"Excel file not found: {excel_file}")
        return False
        
    try:
        logger.info(f"Parsing product catalog Excel: {excel_file}...")
        df = pd.read_excel(excel_file)
        
        # Standardize column headers
        df = df.rename(columns={
            "Product Name":     "product_name",
            "HSN Code":         "hsn_code",
            "Product Category": "product_category",
            "GST Rate":         "gst_rate"
        })
        
        required = ["product_name", "hsn_code", "product_category", "gst_rate"]
        missing = [c for c in required if c not in df.columns]
        if missing:
            logger.error(f"Excel columns mismatch. Required: {required}. Missing: {missing}")
            return False
            
        df = df[required].copy()
        df["product_name"]     = df["product_name"].astype(str).str.strip()
        df["hsn_code"]         = df["hsn_code"].astype(str).str.strip()
        df["product_category"] = df["product_category"].astype(str).str.strip()
        df["gst_rate"] = pd.to_numeric(
            df["gst_rate"].astype(str).str.replace("%","",regex=False).str.strip(),
            errors="coerce"
        ).fillna(0)
        
        df = df[(df["product_name"] != "") & (df["hsn_code"] != "")]
        df = df.drop_duplicates(subset=["product_name","hsn_code"], keep="first")
        
        conn = sqlite3.connect(HSN_DB_NAME)
        df.to_sql(
            "product_master", conn,
            if_exists="append", index=False,
            chunksize=1000, method="multi"
        )
        
        # Seed HSN description lookups from Excel entries
        cursor = conn.cursor()
        for _, row in df.iterrows():
            cursor.execute("""
                INSERT OR IGNORE INTO hsn_codes (hsn_code, official_description)
                VALUES (?, ?)
            """, (row["hsn_code"], f"Compliance product description: {row['product_name']} ({row['product_category']})"))
        
        conn.commit()
        conn.close()
        
        logger.info(f"✅ Successfully loaded {len(df)} product catalog rows from Excel.")
        return True
    except Exception as e:
        logger.error(f"❌ Failed to load products from Excel: {e}")
        return False


def setup_databases():
    """
    Initializes both SQLite databases and sets up tables if they do not exist.
    """
    # 1. Setup GST Cache & History Database
    try:
        gst_conn = sqlite3.connect(GST_DB_NAME)
        gst_cursor = gst_conn.cursor()
        
        # GST Registry cache
        gst_cursor.execute("""
            CREATE TABLE IF NOT EXISTS gst_records (
                gstin TEXT PRIMARY KEY,
                legal_name TEXT,
                trade_name TEXT,
                status TEXT,
                state_code TEXT,
                last_verified TEXT
            )
        """)
        
        # Index for GSTIN searches
        gst_cursor.execute("CREATE INDEX IF NOT EXISTS idx_gstin ON gst_records(gstin)")
        
        # History table to store completed audits
        gst_cursor.execute("""
            CREATE TABLE IF NOT EXISTS invoice_history (
                invoice_id TEXT PRIMARY KEY,
                file_name TEXT,
                vendor TEXT,
                gstin TEXT,
                trust_score INTEGER,
                status TEXT,
                risk_level TEXT,
                date TEXT,
                amount REAL,
                tax_amount REAL,
                raw_report_json TEXT
            )
        """)
        
        gst_conn.commit()
        gst_conn.close()
        logger.info("GST Cache and Invoice History Database initialized.")
    except Exception as e:
        logger.error(f"Failed to setup GST database: {e}")

    # 2. Setup HSN Master Database
    try:
        hsn_conn = sqlite3.connect(HSN_DB_NAME)
        hsn_cursor = hsn_conn.cursor()
        
        # Product master table
        hsn_cursor.execute("""
            CREATE TABLE IF NOT EXISTS product_master (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                product_name TEXT NOT NULL,
                hsn_code TEXT NOT NULL,
                product_category TEXT,
                gst_rate REAL
            )
        """)
        
        # HSN codes semantic checker table
        hsn_cursor.execute("""
            CREATE TABLE IF NOT EXISTS hsn_codes (
                hsn_code TEXT PRIMARY KEY,
                official_description TEXT NOT NULL
            )
        """)
        
        hsn_conn.commit()
        
        # Check if database is empty to trigger seeding
        hsn_cursor.execute("SELECT COUNT(*) FROM product_master")
        product_count = hsn_cursor.fetchone()[0]
        
        if product_count == 0:
            excel_path = "product_database_bills.xlsx"
            if os.path.exists(excel_path):
                load_success = load_excel_to_database(excel_path)
                if not load_success:
                    logger.warning("Excel load failed. Falling back to default compliance seed...")
                    seed_hsn_database(hsn_cursor, hsn_conn)
            else:
                logger.info("Excel product database not found. Seeding with compliance product defaults...")
                seed_hsn_database(hsn_cursor, hsn_conn)
            
        hsn_conn.close()
        logger.info("HSN Compliance Database initialized.")
    except Exception as e:
        logger.error(f"Failed to setup HSN database: {e}")


def seed_hsn_database(cursor, conn):
    """
    Seeds database with common goods/services and legal HSN descriptions.
    """
    # 1. Seed Product Master entries
    products = [
        ("fmcg bulk pack a", "210690", "Food Preparations", 18.0),
        ("beverages carton premium", "220210", "Sweetened Waters", 28.0),
        ("cloud hosting server", "998311", "Information Technology", 18.0),
        ("cloud services hosting", "998311", "Information Technology", 18.0),
        ("office deep cleaning service", "998511", "Cleaning Services", 18.0),
        ("cleaning services", "998511", "Cleaning Services", 18.0),
        ("it consultation software development", "998313", "Information Technology", 18.0),
        ("software consultation", "998313", "Information Technology", 18.0),
        ("express cargo logistics delivery", "996511", "Transport & Courier", 18.0),
        ("express cargo delivery", "996511", "Transport & Courier", 18.0),
        ("tractor engine valve core", "840991", "Piston Parts", 18.0),
        ("tractor engine valve", "840991", "Piston Parts", 18.0),
        ("hr candidate staffing recruitment", "998512", "HR Services", 18.0),
        ("placement staffing services", "998512", "HR Services", 18.0),
        ("commercial workspace office rent", "997212", "Renting Real Estate", 18.0),
        ("commercial office rent", "997212", "Renting Real Estate", 18.0),
    ]
    
    cursor.executemany("""
        INSERT INTO product_master (product_name, hsn_code, product_category, gst_rate)
        VALUES (?, ?, ?, ?)
    """, products)

    # 2. Seed official HSN Code descriptions for SBERT similarity matches
    hsn_codes = [
        ("210690", "Food preparations not elsewhere specified or included (FMCG food packs)"),
        ("220210", "Aerated waters, containing added sugar or other sweetening matter or flavoured"),
        ("998311", "Cloud hosting and infrastructure services, software installation, cloud servers"),
        ("998511", "Cleaning services of offices, buildings, and industrial cleaning services"),
        ("998313", "Information technology consulting, software development and advisory services"),
        ("996511", "Express cargo transport and logistic delivery services by road"),
        ("840991", "Parts suitable for use solely or principally with spark-ignition internal combustion piston engines (Engine valves)"),
        ("998512", "Human resource placement and staffing services"),
        ("997212", "Leasing or renting services of commercial buildings or business spaces"),
    ]
    
    cursor.executemany("""
        INSERT OR REPLACE INTO hsn_codes (hsn_code, official_description)
        VALUES (?, ?)
    """, hsn_codes)
    
    conn.commit()
    logger.info(f"Successfully seeded {len(products)} products and {len(hsn_codes)} HSN code profiles.")


# Run database check on import
setup_databases()
