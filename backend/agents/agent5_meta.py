import logging
from datetime import datetime

logger = logging.getLogger("Agent5")

def run_agent5(agent4_output, custom_weights, logs_callback):
    logs_callback("Initializing Risk Analysis and Trust Scoring Meta-Agent...")
    
    if not agent4_output:
        raise Exception("Agent 5 input data is missing.")

    # 1. Extract individual agent scores
    score_1 = float(agent4_output.get("agent1_confidence_score", 0.0))
    
    fraud = agent4_output.get("fraud_verification", {})
    score_2 = float(fraud.get("confidence_score", 0.0)) if fraud else 0.0
    
    validation = agent4_output.get("validation_results", {})
    score_3 = float(validation.get("confidence_score", 0.0)) if validation else 0.0

    # 2. Extract reasons
    reasons_1 = [f"Extraction confidence: {score_1}%"]
    
    reasons_2 = []
    if fraud:
        reg_status = fraud.get("registration_status", "").upper()
        if reg_status == "ACTIVE":
            reasons_2.append("✅ GSTIN is verified and active.")
        elif reg_status == "CANCELLED":
            reasons_2.append("❌ GSTIN has been CANCELLED by Registry.")
        else:
            reasons_2.append("❌ GSTIN registry search failed.")
        if fraud.get("gstin_format_valid"):
            reasons_2.append("✅ GSTIN alphanumeric format valid.")
        else:
            reasons_2.append("❌ GSTIN format is invalid.")
            
    reasons_3 = []
    if validation:
        if validation.get("overall_status") == "PASS":
            reasons_3.append("✅ Calculations and HSN match checks passed.")
        else:
            reasons_3.append("❌ Arithmetic or HSN discrepancies flagged.")
            
        fin_status = validation.get("financial_validation", {}).get("status", "")
        if fin_status == "PASS":
            reasons_3.append("✅ Grand total and line items match rate calculations.")
        else:
            reasons_3.append("❌ Arithmetic math discrepancy found.")

    # 3. Dynamic Weighting adjustments
    # If custom weights are passed from settings, use them, otherwise use defaults
    w1, w2, w3 = 0.35, 0.30, 0.35
    if custom_weights:
        try:
            # Sliders on frontend: geminiOcr (Agent 1), registryVerify (Agent 2), arithmeticAuditor (Agent 3)
            # Normalizing weights to decimal format
            total = float(custom_weights.get("geminiOcr", 35) + custom_weights.get("registryVerify", 30) + custom_weights.get("arithmeticAuditor", 35))
            if total > 0:
                w1 = float(custom_weights.get("geminiOcr", 35)) / total
                w2 = float(custom_weights.get("registryVerify", 30)) / total
                w3 = float(custom_weights.get("arithmeticAuditor", 35)) / total
        except Exception as e:
            logger.error(f"Error parsing custom parameters weighting: {e}. Reverting to standard weights.")

    weighted_trust = round((score_1 * w1) + (score_2 * w2) + (score_3 * w3), 2)
    logs_callback(f"Agent scores - 1: {score_1}, 2: {score_2}, 3: {score_3}")
    logs_callback(f"Calculated Weighted Trust Score: {weighted_trust}/100")

    # 4. Risk Level and Verdict formulation
    if weighted_trust >= 85:
        risk_level = "Low"
        risk_display = "🟢 LOW RISK"
        verdict = "Verified"
        verdict_message = "Invoice appears genuine. No critical issues detected."
    elif weighted_trust >= 60:
        risk_level = "Medium"
        risk_display = "🟡 MEDIUM RISK"
        verdict = "Tax Mismatch"
        verdict_message = "Invoice has calculation issues. Review before processing."
    else:
        risk_level = "High"
        risk_display = "🔴 HIGH RISK"
        verdict = "Invalid GSTIN"
        verdict_message = "Serious discrepancy or possible fraud detected. Verify registry credentials."

    logs_callback(f"Assigned Threat Level Verdict: {risk_display.upper()}")

    # 5. Compile Issues Checklist
    all_issues = []
    
    # GSTIN checks
    if fraud:
        for err in fraud.get("verification_errors", []):
            all_issues.append(f"GSTIN Check: {err}")
            
    # Financial checks
    if validation:
        fin_val = validation.get("financial_validation", {})
        for item in fin_val.get("line_item_validation", []):
            for err in item.get("errors", []):
                all_issues.append(f"Math Audit: {err}")
                
        gt_val = fin_val.get("grand_total_validation", {})
        for err in gt_val.get("errors", []):
            all_issues.append(f"Arithmetic: {err}")
            
        tax_val = validation.get("tax_structure_validation", {})
        for err in tax_val.get("errors", []):
            all_issues.append(f"Tax Check: {err}")
            
        for d in validation.get("duplicate_detection", []):
            if d.get("duplicate"):
                all_issues.append(f"Billing Warning: Duplicate item '{d.get('product_name')}' found.")

    # 6. Structuring meta_decision outputs
    meta_decision = {
        "agent_scores": {
            "agent_1": {"score": score_1, "weight": round(w1 * 100, 1), "reasons": reasons_1},
            "agent_2": {"score": score_2, "weight": round(w2 * 100, 1), "reasons": reasons_2},
            "agent_3": {"score": score_3, "weight": round(w3 * 100, 1), "reasons": reasons_3}
        },
        "weighted_trust_score": weighted_trust,
        "risk_level": risk_level,
        "risk_display": risk_display,
        "verdict": verdict,
        "verdict_message": verdict_message,
        "issues_found": len(all_issues),
        "all_issues": all_issues,
        "evaluated_at": datetime.now().isoformat()
    }
    
    # Map final metadata tags
    agent4_output["status"] = verdict
    agent4_output["trustScore"] = int(weighted_trust)
    agent4_output["riskLevel"] = risk_level
    agent4_output["meta_decision"] = meta_decision
    
    logs_callback("✅ Agent 5 completed. Verification complete.")
    return agent4_output
