import os
import logging
import google.generativeai as genai
from decimal import Decimal
from dotenv import load_dotenv

# Load env variables
load_dotenv()

logger = logging.getLogger("Agent4")

# Configure Gemini
api_key = os.environ.get("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

MODELS = [
    "gemini-2.5-flash",
    "gemini-3.5-flash",
    "gemini-2.0-flash",
    "gemini-2.0-flash-lite"
]



def generate_with_fallback(contents, temperature=0.7):
    import time
    last_error = None
    generation_config = genai.GenerationConfig(
        temperature=temperature,
        top_p=0.95,
        max_output_tokens=2048,
    )
    for model_name in MODELS:
        for attempt in range(3):
            try:
                model = genai.GenerativeModel(model_name, generation_config=generation_config)
                response = model.generate_content(contents)
                if response is not None and hasattr(response, "text"):
                    return response.text.strip()
            except Exception as e:
                err_str = str(e)
                last_error = e
                if "429" in err_str or "RESOURCE_EXHAUSTED" in err_str:
                    wait_time = 15 * (attempt + 1)
                    time.sleep(wait_time)
                    continue
                else:
                    break
    raise Exception(f"All Gemini models failed: {last_error}")

# ------------------------------------------------------------
# Offline explanation generator template
# ------------------------------------------------------------
def generate_offline_explanation(business_name, invoice_number, grand_total, status, risk_level, issues):
    """
    Backup plain English compiler in case Gemini API keys are unconfigured.
    """
    if status == "Verified" and not issues:
        return f"Good news! Your bill from {business_name} (Invoice No: {invoice_number}) looks correct. The total billing amount is Rs.{grand_total:.2f}. We verified the supplier registry details, checked the tax structures, and reviewed the math calculations. Everything matches government records perfectly."
    
    explanation = f"We found some issues with your bill from {business_name}.\n\n"
    
    if "GSTIN" in str(issues) or "INACTIVE" in str(issues):
        explanation += f"• The business GST identification number is registered as inactive or failed standard validation. This means the shop might not be legally authorized to charge tax.\n"
        
    if "mismatch" in str(issues).lower() or "calculation" in str(issues).lower():
        explanation += f"• There is a tax calculation discrepancy on the items. The shop charged extra tax compared to standard rate limits, resulting in a billing error.\n"
        
    if "Duplicate" in str(issues):
        explanation += f"• Some billing line items are duplicates, which means you might have been charged twice for the same purchase.\n"

    explanation += f"\nReview these items with the business before making payments."
    return explanation

# ------------------------------------------------------------
# Master Agent 4 entrypoint
# ------------------------------------------------------------
def run_agent4(agent3_output, logs_callback) -> str:
    logs_callback("Initializing Semantic Explanation Agent...")
    
    if not agent3_output:
        return "Analysis report unavailable."

    business_name = agent3_output.get("business_name", "the seller")
    invoice_number = agent3_output.get("invoice_number", "N/A")
    grand_total = agent3_output.get("grand_total", 0)
    gstin = agent3_output.get("gstin", "")
    
    fraud = agent3_output.get("fraud_verification", {})
    validation = agent3_output.get("validation_results", {})
    
    status = agent3_output.get("status", "Verified")
    
    # Compile list of issues
    all_issues = []
    
    # Duplicate checks
    for d in validation.get("duplicate_detection", []):
        if d.get("duplicate"):
            all_issues.append(f"Duplicate item: '{d.get('product_name')}'")
            
    # Financial checks
    fin_val = validation.get("financial_validation", {})
    for item in fin_val.get("line_item_validation", []):
        for err in item.get("errors", []):
            all_issues.append(err)
            
    gt_val = fin_val.get("grand_total_validation", {})
    for err in gt_val.get("errors", []):
        all_issues.append(err)
        
    # Tax structure checks
    tax_val = validation.get("tax_structure_validation", {})
    for err in tax_val.get("errors", []):
        all_issues.append(err)
        
    # GSTIN checks
    for err in fraud.get("verification_errors", []):
        all_issues.append(err)

    # 1. Use Offline Generator if Gemini Key is absent
    if not os.environ.get("GEMINI_API_KEY"):
        logs_callback("⚠️ GEMINI_API_KEY environment variable missing. Executing offline explanation compiler.")
        explanation = generate_offline_explanation(business_name, invoice_number, grand_total, status, "", all_issues)
        agent3_output["consumer_explanation"] = explanation
        logs_callback("✅ Agent 4 completed.")
        return agent3_output

    # 2. Run Gemini Explanation generator
    context = f"""
    Bill from: {business_name}
    Invoice Number: {invoice_number}
    Grand Total: Rs.{grand_total}
    GSTIN: {gstin}
    GSTIN Status: {fraud.get('registration_status', 'Unknown')}
    Overall Verdict: {status}
    Issues Found: {len(all_issues)}
    List of Issues: {all_issues}
    """
    
    prompt = f"""
    You are a consumer rights assistant helping a common Indian person understand if their GST bill is correct.
    Here is the technical analysis of their bill:
    {context}
    
    Write a simple explanation in plain English that any person can understand.
    Rules:
    - Do not use technical terms like JSON, SBERT, trust score, agent
    - Use simple words like "bill", "shop", "tax", "total amount"
    - If issues found, clearly explain what is wrong in simple terms
    - If overcharged, say exactly how much extra they paid
    - If duplicate item found, explain it simply
    - If GSTIN is invalid, explain what that means for the consumer
    - If everything is fine, reassure them clearly
    - Keep it under 150 words
    - Use bullet points for issues
    - Be friendly and helpful
    - Write as if talking directly to the person
    
    Start with either:
    "Good news! Your bill looks correct."
    OR
    "We found some issues with your bill."
    """

    try:
        logs_callback("Generating consumer narrative explanation using Gemini...")
        explanation = generate_with_fallback([prompt])
        agent3_output["consumer_explanation"] = explanation
        logs_callback("✅ Agent 4 completed.")
    except Exception as e:
        logger.error(f"Failed to generate Gemini summary: {e}")
        logs_callback("⚠️ Gemini summary generation failed. Reverting to offline template.")
        explanation = generate_offline_explanation(business_name, invoice_number, grand_total, status, "", all_issues)
        agent3_output["consumer_explanation"] = explanation
        logs_callback("✅ Agent 4 completed.")

    return agent3_output
