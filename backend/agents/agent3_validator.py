import os
import re
import json
import sqlite3
import logging
from decimal import Decimal, InvalidOperation
from rapidfuzz import fuzz

logger = logging.getLogger("Agent3")
HSN_DB_NAME = "hsn_database.db"

# ------------------------------------------------------------
# Optional SBERT Semantic Matching Setup with Fuzzy Fallback
# ------------------------------------------------------------
sbert_model = None
cosine_similarity = None

try:
    from sentence_transformers import SentenceTransformer
    from sklearn.metrics.pairwise import cosine_similarity as sklearn_cos_sim
    logger.info("Loading SentenceTransformer model 'all-MiniLM-L6-v2'...")
    sbert_model = SentenceTransformer("all-MiniLM-L6-v2")
    cosine_similarity = sklearn_cos_sim
    logger.info("SBERT SentenceTransformer successfully initialized.")
except Exception as e:
    logger.warning(f"SBERT initialization failed: {e}. Falling back to fuzzy text matching for HSN audit checks.")

# Global cache arrays for HSN lookup
PRODUCT_NAMES = []
HSN_CODES = []
PRODUCT_CATEGORIES = []
GST_RATES = []
PRODUCT_EMBEDDINGS = None

def load_product_memory():
    global PRODUCT_NAMES, HSN_CODES, PRODUCT_CATEGORIES, GST_RATES, PRODUCT_EMBEDDINGS
    try:
        conn = sqlite3.connect(HSN_DB_NAME)
        cursor = conn.cursor()
        cursor.execute("SELECT product_name, hsn_code, product_category, gst_rate FROM product_master ORDER BY product_name")
        rows = cursor.fetchall()
        conn.close()
        
        PRODUCT_NAMES = [str(r[0]).strip().lower() for r in rows]
        HSN_CODES = [str(r[1]).strip() for r in rows]
        PRODUCT_CATEGORIES = [str(r[2]).strip() for r in rows]
        GST_RATES = [float(r[3]) for r in rows]
        
        if PRODUCT_NAMES and sbert_model is not None:
            logger.info(f"Generating SBERT embeddings for {len(PRODUCT_NAMES)} database items...")
            PRODUCT_EMBEDDINGS = sbert_model.encode(PRODUCT_NAMES, convert_to_numpy=True)
            logger.info("Product memory embeddings cached.")
    except Exception as e:
        logger.error(f"Failed to load product database memory: {e}")

# Load HSN product catalogs
load_product_memory()

# ------------------------------------------------------------
# Utilities
# ------------------------------------------------------------
def safe_decimal(value):
    try:
        if value is None:
            return Decimal("0.00")
        value = str(value).replace(",", "").replace("%", "").strip()
        if value == "":
            return Decimal("0.00")
        return Decimal(value)
    except (InvalidOperation, ValueError, TypeError):
        return Decimal("0.00")

def normalize_product_name(name):
    if not name:
        return ""
    name = str(name).lower()
    name = re.sub(r"[^a-z0-9 ]", " ", name)
    name = re.sub(r"\s+", " ", name)
    return name.strip()

def nearly_equal(v1, v2, tolerance=Decimal("0.05")):
    return abs(safe_decimal(v1) - safe_decimal(v2)) <= tolerance

def calculate_amount(quantity, rate, discount=0, discount_is_percentage=True):
    quantity = safe_decimal(quantity)
    rate = safe_decimal(rate)
    discount = safe_decimal(discount)
    gross = quantity * rate
    if discount_is_percentage:
        discount_amount = (gross * discount / Decimal("100"))
    else:
        discount_amount = discount
    amount = gross - discount_amount
    return amount.quantize(Decimal("0.01"))

def calculate_grand_total(subtotal, discount, cgst, sgst, igst, round_off):
    return (
        safe_decimal(subtotal)
        - safe_decimal(discount)
        + safe_decimal(cgst)
        + safe_decimal(sgst)
        + safe_decimal(igst)
        + safe_decimal(round_off)
    ).quantize(Decimal("0.01"))

# ------------------------------------------------------------
# HSN semantic similarity check
# ------------------------------------------------------------
def get_semantic_similarity(text1, text2):
    """
    Computes cosine similarity between two sentences. 
    Falls back to fuzzy similarity if PyTorch/SBERT is uninstalled.
    """
    if sbert_model is not None and cosine_similarity is not None:
        try:
            emb1 = sbert_model.encode([text1], convert_to_numpy=True)
            emb2 = sbert_model.encode([text2], convert_to_numpy=True)
            return float(cosine_similarity(emb1, emb2)[0][0])
        except Exception:
            pass
    # Fuzzy match logic ratio mapped between 0.0 and 1.0
    return fuzz.token_sort_ratio(text1, text2) / 100.0

def predict_product(product_name):
    if not product_name or not PRODUCT_NAMES:
        return {"status": "SKIP", "reason": "No catalog items found"}
        
    norm_name = normalize_product_name(product_name)
    
    # 1. Check with SBERT
    if sbert_model is not None and PRODUCT_EMBEDDINGS is not None:
        emb = sbert_model.encode([norm_name], convert_to_numpy=True)
        similarities = cosine_similarity(emb, PRODUCT_EMBEDDINGS)[0]
        best_idx = int(np.argmax(similarities))
        confidence = float(similarities[best_idx])
    else:
        # Fuzzy comparison fallback
        ratios = [fuzz.token_sort_ratio(norm_name, db_name) / 100.0 for db_name in PRODUCT_NAMES]
        best_idx = ratios.index(max(ratios))
        confidence = ratios[best_idx]
        
    if confidence < 0.60:
        return {
            "status": "LOW_CONFIDENCE",
            "product_name": product_name,
            "predicted_hsn": None,
            "predicted_rate": None,
            "confidence": round(confidence * 100, 2),
            "reason": "Low similarity score against HSN compliance database"
        }
        
    return {
        "status": "PREDICTED",
        "product_name": product_name,
        "matched_product": PRODUCT_NAMES[best_idx],
        "predicted_hsn": HSN_CODES[best_idx],
        "predicted_rate": GST_RATES[best_idx],
        "category": PRODUCT_CATEGORIES[best_idx],
        "confidence": round(confidence * 100, 2)
    }

def validate_hsn_code(product_name, hsn_code):
    report = {
        "product": product_name,
        "hsn_code": hsn_code,
        "status": "PASS",
        "errors": [],
        "notes": []
    }
    if not hsn_code or str(hsn_code).strip() == "":
        pred = predict_product(product_name)
        report["status"] = "PREDICTED"
        report["prediction"] = pred
        report["notes"].append(f"HSN not printed. Predicted: {pred.get('predicted_hsn','N/A')} ({pred.get('confidence','N/A')}% similarity)")
        return report

    # Verify existing HSN code official descriptions
    try:
        conn = sqlite3.connect(HSN_DB_NAME)
        cursor = conn.cursor()
        cursor.execute("SELECT official_description FROM hsn_codes WHERE hsn_code = ?", (str(hsn_code).strip(),))
        row = cursor.fetchone()
        conn.close()
        
        if row:
            sim = get_semantic_similarity(normalize_product_name(product_name), row[0])
            sim_pct = round(sim * 100, 1)
            report["similarity"] = sim_pct
            if sim_pct < 40.0:
                report["status"] = "FAIL"
                report["errors"].append(f"HSN {hsn_code} classification mismatch (similarity: {sim_pct}%).")
            else:
                report["notes"].append(f"HSN semantic match validated ({sim_pct}% score).")
        else:
            report["notes"].append(f"HSN {hsn_code} not present in local directory. Skipped description match.")
    except Exception as e:
        logger.error(f"HSN validation query error: {e}")
        
    return report

# ------------------------------------------------------------
# Financial and Tax Audit Checklists
# ------------------------------------------------------------
VALID_GST_SLABS = [0, 0.1, 0.25, 1, 1.5, 3, 5, 7.5, 12, 18, 28]

def validate_gst_rate(product_name, hsn_code, stated_gst):
    report = {
        "product": product_name,
        "stated_gst_rate": stated_gst,
        "status": "PASS",
        "errors": [],
        "notes": []
    }
    if stated_gst is None or stated_gst == 0:
        report["status"] = "INFO"
        report["notes"].append("No rate column visible.")
        return report
        
    if stated_gst not in VALID_GST_SLABS:
        report["status"] = "FAIL"
        report["errors"].append(f"Rate {stated_gst}% is not a valid Indian GST slab.")
        return report

    if hsn_code:
        try:
            conn = sqlite3.connect(HSN_DB_NAME)
            cursor = conn.conn = conn.cursor()
            cursor.execute("SELECT gst_rate FROM product_master WHERE hsn_code = ? LIMIT 1", (str(hsn_code).strip(),))
            row = cursor.fetchone()
            conn.close()
            
            if row:
                db_rate = float(row[0])
                if abs(db_rate - float(stated_gst)) > 0.1:
                    report["status"] = "FAIL"
                    report["errors"].append(f"GST Rate mismatch for HSN {hsn_code}. Invoice: {stated_gst}%, DB: {db_rate}%.")
                else:
                    report["notes"].append(f"GST Rate matches compliance directory.")
        except Exception:
            pass
            
    return report

def validate_line_item(item):
    report = {"status": "PASS", "errors": []}
    qty = safe_decimal(item.get("quantity", 0))
    rate = safe_decimal(item.get("taxable_rate", item.get("mrp", 0)))
    discount = safe_decimal(item.get("discount", 0))
    amount = safe_decimal(item.get("amount", 0))

    if qty <= 0:
        report["status"] = "FAIL"
        report["errors"].append("Quantity must be greater than zero.")
    if rate < 0:
        report["status"] = "FAIL"
        report["errors"].append("Rate cannot be negative.")
        
    if rate == 0:
        report["calculated_amount"] = float(amount)
        report["notes"] = "Rate not provided. Using billed amount."
        return report
        
    expected = calculate_amount(qty, rate, discount, discount_is_percentage=True)
    if not nearly_equal(expected, amount):
        report["status"] = "FAIL"
        report["errors"].append(f"Math discrepancy: expected Rs.{float(expected)}, found Rs.{float(amount)}.")
        
    report["calculated_amount"] = float(expected)
    return report

def validate_financials(invoice_json):
    report = {
        "status": "PASS",
        "line_item_validation": [],
        "subtotal_validation": {},
        "discount_validation": {},
        "round_off_validation": {},
        "grand_total_validation": {}
    }
    calculated_subtotal = Decimal("0.00")
    for item in invoice_json.get("line_items", []):
        res = validate_line_item(item)
        report["line_item_validation"].append(res)
        calculated_subtotal += Decimal(str(res["calculated_amount"]))
        if res["status"] == "FAIL":
            report["status"] = "FAIL"

    # Subtotal Check
    invoice_subtotal = safe_decimal(invoice_json.get("subtotal", 0))
    sub_report = {"status": "PASS", "errors": []}
    if invoice_subtotal == 0:
        sub_report["notes"] = "Subtotal not visible."
    elif not nearly_equal(calculated_subtotal, invoice_subtotal):
        sub_report["status"] = "FAIL"
        sub_report["errors"].append(f"Subtotal mismatch: expected Rs.{float(calculated_subtotal)}, found Rs.{float(invoice_subtotal)}.")
        report["status"] = "FAIL"
    sub_report["calculated_subtotal"] = float(calculated_subtotal)
    report["subtotal_validation"] = sub_report

    # Discount Check
    disc_report = {"status": "PASS", "errors": []}
    discount = safe_decimal(invoice_json.get("discount", 0))
    if discount < 0:
        disc_report["status"] = "FAIL"
        disc_report["errors"].append("Discount value is negative.")
        report["status"] = "FAIL"
    disc_report["discount"] = float(discount)
    report["discount_validation"] = disc_report

    # Round Off
    round_off = safe_decimal(invoice_json.get("round_off", 0))
    round_report = {"status": "PASS", "errors": [], "warnings": []}
    if abs(round_off) > Decimal("1.00"):
        round_report["status"] = "REVIEW"
        round_report["warnings"].append(f"High Round-off variance detected: Rs.{float(round_off)}.")
    round_report["round_off"] = float(round_off)
    report["round_off_validation"] = round_report

    # Grand Total
    gt_report = {"status": "PASS", "errors": []}
    cgst = safe_decimal(invoice_json.get("cgst", 0))
    sgst = safe_decimal(invoice_json.get("sgst", 0))
    igst = safe_decimal(invoice_json.get("igst", 0))
    invoice_gt = safe_decimal(invoice_json.get("grand_total", 0))
    
    calculated_gt = calculate_grand_total(calculated_subtotal, discount, cgst, sgst, igst, round_off)
    if not nearly_equal(calculated_gt, invoice_gt, tolerance=Decimal("0.50")):
        gt_report["status"] = "FAIL"
        gt_report["errors"].append(f"Grand Total mismatch: expected Rs.{float(calculated_gt)}, found Rs.{float(invoice_gt)}.")
        report["status"] = "FAIL"
    gt_report["calculated_total"] = float(calculated_gt)
    report["grand_total_validation"] = gt_report

    return report

def validate_tax_structure(invoice_json, fraud_verification):
    report = {"status": "PASS", "tax_type": None, "errors": []}
    s_state = fraud_verification.get("seller_state_code", "")
    b_state = fraud_verification.get("buyer_state_code", "")
    
    cgst = safe_decimal(invoice_json.get("cgst", 0))
    sgst = safe_decimal(invoice_json.get("sgst", 0))
    igst = safe_decimal(invoice_json.get("igst", 0))

    if not b_state:
        report["status"] = "REVIEW"
        report["errors"].append("Buyer GSTIN absent: normal for consumer B2C transactions.")
        return report

    s_name = GST_STATE_CODES.get(s_state, s_state) if 'GST_STATE_CODES' in globals() else s_state
    b_name = GST_STATE_CODES.get(b_state, b_state) if 'GST_STATE_CODES' in globals() else b_state

    if s_state == b_state:
        if cgst > 0 and sgst > 0 and igst == 0:
            report["tax_type"] = "Intra-State"
            report["notes"] = f"Correct tax structure: Intrastate ({s_name})."
        else:
            report["status"] = "FAIL"
            report["errors"].append(f"Intrastate trade ({s_name}) requires CGST+SGST, not IGST.")
    else:
        if igst > 0 and cgst == 0 and sgst == 0:
            report["tax_type"] = "Inter-State"
            report["notes"] = f"Correct tax structure: Interstate (Seller: {s_name}, Buyer: {b_name})."
        else:
            report["status"] = "FAIL"
            report["errors"].append(f"Interstate trade (Seller: {s_name}, Buyer: {b_name}) requires IGST, not CGST+SGST.")
            
    return report

# ------------------------------------------------------------
# Duplicate Line Item Checks
# ------------------------------------------------------------
def build_embedding_cache(line_items):
    cache = {}
    unique = []
    for item in line_items:
        name = normalize_product_name(item.get("product_details", ""))
        if name and name not in unique:
            unique.append(name)
    if unique and sbert_model is not None:
        try:
            embeddings = sbert_model.encode(unique, convert_to_numpy=True)
            for name, emb in zip(unique, embeddings):
                cache[name] = emb
        except Exception:
            pass
    return cache

def detect_duplicate(curr, prev_items, cache):
    curr_name = normalize_product_name(curr.get("product_details", ""))
    curr_qty = safe_decimal(curr.get("quantity", 0))
    curr_rate = safe_decimal(curr.get("taxable_rate", curr.get("mrp", 0)))
    
    for prev in prev_items:
        prev_name = normalize_product_name(prev.get("product_details", ""))
        prev_qty = safe_decimal(prev.get("quantity", 0))
        prev_rate = safe_decimal(prev.get("taxable_rate", prev.get("mrp", 0)))
        
        if curr_name == prev_name and curr_qty == prev_qty and curr_rate == prev_rate:
            return {
                "product_name": curr.get("product_details", ""),
                "duplicate": True,
                "matched_product": prev_name,
                "method": "Exact Match",
                "confidence": 100.0
            }
            
        fuzzy = fuzz.token_sort_ratio(curr_name, prev_name)
        if fuzzy >= 90.0:
            return {
                "product_name": curr.get("product_details", ""),
                "duplicate": True,
                "matched_product": prev_name,
                "method": "Fuzzy Match",
                "confidence": round(float(fuzzy), 2)
            }
            
        if sbert_model is not None and cosine_similarity is not None:
            c_emb = cache.get(curr_name)
            p_emb = cache.get(prev_name)
            if c_emb is not None and p_emb is not None:
                sim = float(cosine_similarity([c_emb], [p_emb])[0][0])
                if sim >= 0.92:
                    return {
                        "product_name": curr.get("product_details", ""),
                        "duplicate": True,
                        "matched_product": prev_name,
                        "method": "Semantic Match",
                        "confidence": round(sim * 100, 2)
                    }
                    
    return {
        "product_name": curr.get("product_details", ""),
        "duplicate": False,
        "matched_product": None,
        "method": "None",
        "confidence": 0.0
    }

# ------------------------------------------------------------
# Master Agent 3 entrypoint
# ------------------------------------------------------------
def run_agent3(agent2_output, logs_callback):
    logs_callback("Initializing Calculations compliance, HSN Lookup, and Auditing Agent...")
    
    if not agent2_output:
        raise Exception("Agent 3 input missing.")
        
    line_items = agent2_output.get("line_items", [])
    fraud_verification = agent2_output.get("fraud_verification", {})
    
    logs_callback(f"Building semantic cache for {len(line_items)} line items...")
    emb_cache = build_embedding_cache(line_items)
    
    # Financial math validations
    logs_callback("Auditing calculations: MRPs, discounts, rates, and additions...")
    fin_report = validate_financials(agent2_output)
    
    # HSN description validation checks
    hsn_reports = []
    logs_callback("Cross-referencing HSN product classification similarities...")
    for item in line_items:
        p_name = item.get("product_details", "")
        h_code = item.get("hsn_code", "")
        hsn_rep = validate_hsn_code(p_name, h_code)
        hsn_reports.append(hsn_rep)
        
    # GST rate validations
    gst_reports = []
    for item in line_items:
        gst_rep = validate_gst_rate(item.get("product_details", ""), item.get("hsn_code", ""), item.get("gst_percent", 0))
        gst_reports.append(gst_rep)

    # Tax structure check (CGST/SGST vs IGST)
    logs_callback("Auditing tax structures (Intrastate vs Interstate transactions)...")
    tax_report = validate_tax_structure(agent2_output, fraud_verification)

    # Duplicate detection checks
    duplicates = []
    prev_items = []
    logs_callback("Scanning line items for potential double billing duplicates...")
    for item in line_items:
        dup_res = detect_duplicate(item, prev_items, emb_cache)
        duplicates.append(dup_res)
        prev_items.append(item)

    # Status determination
    fin_pass = fin_report["status"] == "PASS"
    tax_pass = tax_report["status"] in ["PASS", "REVIEW"]
    overall = "PASS" if fin_pass and tax_pass else "FAIL"
    
    if overall == "FAIL":
        logs_callback("❌ Discrepancies detected in invoice calculations check.")
    else:
        logs_callback("✅ Calculations audit complete. No critical discrepancies found.")

    # Calculate Confidence Score
    score = 0.0
    total_weight = 0.0
    
    # 1. Financial (40)
    total_weight += 40
    if fin_report["status"] == "PASS": score += 40
    elif fin_report["status"] == "REVIEW": score += 25
    
    # 2. Tax Structure (20)
    total_weight += 20
    t_status = tax_report["status"]
    if t_status == "PASS": score += 20
    elif t_status == "REVIEW": score += 15
    
    # 3. Duplicate checks (15)
    total_weight += 15
    dup_count = sum(1 for d in duplicates if d.get("duplicate"))
    if dup_count == 0: score += 15
    elif dup_count == 1: score += 10
    
    # 4. HSN validations (25)
    hsn_failed = any(h.get("status") == "FAIL" for h in hsn_reports)
    total_weight += 25
    if not hsn_failed: score += 25
    else: score += 10

    confidence = round((score / total_weight) * 100, 2) if total_weight > 0 else 100.0
    
    agent2_output["validation_results"] = {
        "overall_status": overall,
        "financial_validation": fin_report,
        "tax_structure_validation": tax_report,
        "duplicate_detection": duplicates,
        "hsn_validation": hsn_reports,
        "gst_rate_validation": gst_reports,
        "confidence_score": confidence,
        "confidence_level": "Excellent" if confidence >= 95 else ("High" if confidence >= 85 else "Medium")
    }
    
    logs_callback(f"Agent 3 Complete. Score: {confidence}%")
    return agent2_output
