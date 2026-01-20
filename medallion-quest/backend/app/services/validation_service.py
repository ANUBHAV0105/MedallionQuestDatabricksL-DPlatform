"""
Validation Service - Code validation logic
"""

import re
from typing import Dict, List, Optional
from app.data.seed_data import QUESTS


class ValidationService:
    """Service for validating code submissions"""
    
    def __init__(self):
        pass
    
    def validate_code(self, quest_id: str, code: str) -> Dict:
        """Validate submitted code against quest requirements"""
        # Find the quest
        quest = None
        for q in QUESTS:
            if q["quest_id"] == quest_id:
                quest = q
                break
        
        if not quest:
            return {
                "success": False,
                "message": "Quest not found",
                "score": 0,
                "hints": [],
                "errors": [],
            }
        
        # Get validation patterns
        patterns = quest.get("validation_patterns", [])
        hints = quest.get("validation_hints", [])
        
        if not patterns:
            # No patterns = auto-pass
            return {
                "success": True,
                "message": "🏆 PERFECT! Quest completed successfully!",
                "score": 100,
                "hints": [],
                "xp_earned": quest["xp_reward"],
                "errors": [],
            }
        
        # Check each pattern
        match_results = []
        for i, pattern in enumerate(patterns):
            try:
                matched = bool(re.search(pattern, code, re.IGNORECASE))
                match_results.append({
                    "pattern_index": i,
                    "matched": matched,
                    "hint": hints[i] if i < len(hints) else "Check your code syntax",
                })
            except re.error:
                match_results.append({
                    "pattern_index": i,
                    "matched": False,
                    "hint": hints[i] if i < len(hints) else "Check your code syntax",
                })
        
        # Calculate score
        matched_count = sum(1 for r in match_results if r["matched"])
        total_patterns = len(patterns)
        success_threshold = 0.7  # 70% required
        
        score = round((matched_count / total_patterns) * 100) if total_patterns > 0 else 100
        is_success = (matched_count / total_patterns) >= success_threshold if total_patterns > 0 else True
        
        # Get unmatched hints
        failed_hints = [r["hint"] for r in match_results if not r["matched"]]
        
        # Check for code errors
        errors = self._check_code_errors(code, quest["tier"])
        
        # Calculate XP (scaled by score)
        xp_earned = int(quest["xp_reward"] * (score / 100)) if is_success else 0
        
        return {
            "success": is_success,
            "message": self._get_message(is_success, score),
            "score": score,
            "hints": failed_hints if not is_success else [],
            "xp_earned": xp_earned,
            "errors": errors,
        }
    
    def _get_message(self, success: bool, score: int) -> str:
        """Get feedback message based on result"""
        if success:
            if score == 100:
                return "🏆 PERFECT! Your code is flawless, true Lakehouse mastery!"
            elif score >= 90:
                return "⭐ Excellent work! Your solution demonstrates deep understanding."
            elif score >= 80:
                return "✨ Great job! Your code meets all the key requirements."
            else:
                return "✅ Quest completed! There's room for optimization, but you've got the fundamentals."
        else:
            if score >= 50:
                return "🔄 Almost there! You're on the right track, but some elements are missing."
            elif score >= 25:
                return "💡 Good start! Review the hints below to improve your solution."
            else:
                return "📚 Keep learning! Check the quest objectives and try again."
    
    def _check_code_errors(self, code: str, tier: str) -> List[Dict]:
        """Check for common code issues"""
        errors = []
        lines = code.split("\n")
        
        for i, line in enumerate(lines):
            line_num = i + 1
            
            # Security check: hardcoded passwords
            if "password" in line.lower() and "#" not in line:
                if "=" in line or ":" in line:
                    errors.append({
                        "line": line_num,
                        "message": "Security: Avoid hardcoding passwords in your code",
                        "severity": "error",
                    })
            
            # Performance: SELECT *
            if "SELECT *" in line.upper() and tier != "bronze":
                errors.append({
                    "line": line_num,
                    "message": "Performance: Avoid SELECT * in production code",
                    "severity": "warning",
                })
            
            # Best practice: print vs display
            if "print(" in line and "display(" not in line:
                errors.append({
                    "line": line_num,
                    "message": "Tip: Use display() instead of print() for better output in Databricks",
                    "severity": "info",
                })
            
            # Check for TODO/FIXME
            if "TODO" in line.upper() or "FIXME" in line.upper():
                errors.append({
                    "line": line_num,
                    "message": "Note: Incomplete code section detected",
                    "severity": "info",
                })
        
        return errors
