"""
Enhanced Validation Service - Test cases, detailed feedback, and improved validation
"""

import re
from typing import Dict, List, Optional
from datetime import datetime
from app.data.seed_data import QUESTS


# Test case definitions for quests
QUEST_TEST_CASES = {
    "bronze-1": [
        {
            "name": "Create Delta Table",
            "description": "Creates a Delta table with proper syntax",
            "patterns": [r"CREATE\s+TABLE", r"USING\s+DELTA", r"LOCATION"],
            "required": True,
            "points": 40,
        },
        {
            "name": "Define Schema",
            "description": "Includes column definitions",
            "patterns": [r"\(\s*\w+\s+\w+", r"INT|STRING|DOUBLE|BOOLEAN|TIMESTAMP"],
            "required": True,
            "points": 30,
        },
        {
            "name": "Add Comments",
            "description": "Includes code comments for documentation",
            "patterns": [r"--.*|#.*"],
            "required": False,
            "points": 10,
        },
    ],
    "bronze-2": [
        {
            "name": "Read CSV Data",
            "description": "Reads data from CSV source",
            "patterns": [r"spark\.read", r"\.csv\(|format\(['\"]csv"],
            "required": True,
            "points": 35,
        },
        {
            "name": "Write to Delta",
            "description": "Writes output to Delta format",
            "patterns": [r"\.write", r"DELTA|delta"],
            "required": True,
            "points": 35,
        },
        {
            "name": "Handle Options",
            "description": "Includes read/write options",
            "patterns": [r"\.option\(|\.options\("],
            "required": False,
            "points": 15,
        },
    ],
}


class EnhancedValidationService:
    """Enhanced validation with test cases and detailed feedback"""
    
    def __init__(self):
        pass
    
    def validate_with_test_cases(self, quest_id: str, code: str) -> Dict:
        """Validate code using test cases with detailed feedback"""
        # Find the quest
        quest = next((q for q in QUESTS if q["quest_id"] == quest_id), None)
        if not quest:
            return {
                "success": False,
                "message": "Quest not found",
                "score": 0,
                "test_results": [],
                "feedback": [],
                "errors": [],
            }
        
        # Get test cases for this quest or use pattern matching
        test_cases = QUEST_TEST_CASES.get(quest_id, [])
        
        if test_cases:
            return self._run_test_cases(code, quest, test_cases)
        else:
            return self._pattern_validation(code, quest)
    
    def _run_test_cases(self, code: str, quest: Dict, test_cases: List[Dict]) -> Dict:
        """Run test cases against submitted code"""
        results = []
        total_points = 0
        earned_points = 0
        all_required_passed = True
        
        for test in test_cases:
            total_points += test["points"]
            
            # Check all patterns in test case
            patterns_matched = 0
            for pattern in test["patterns"]:
                try:
                    if re.search(pattern, code, re.IGNORECASE | re.MULTILINE):
                        patterns_matched += 1
                except re.error:
                    pass
            
            passed = patterns_matched >= len(test["patterns"]) * 0.5  # 50% of patterns needed
            
            if passed:
                earned_points += test["points"]
            elif test["required"]:
                all_required_passed = False
            
            results.append({
                "name": test["name"],
                "description": test["description"],
                "passed": passed,
                "required": test["required"],
                "points": test["points"] if passed else 0,
                "max_points": test["points"],
            })
        
        # Calculate final score
        score = int((earned_points / total_points) * 100) if total_points > 0 else 0
        success = all_required_passed and score >= 70
        
        # Generate feedback
        feedback = self._generate_feedback(results, score, success)
        
        # Check for errors
        errors = self._check_code_quality(code, quest.get("tier", "bronze"))
        
        # Calculate XP
        xp_earned = int(quest["xp_reward"] * (score / 100)) if success else 0
        
        return {
            "success": success,
            "message": self._get_result_message(success, score),
            "score": score,
            "test_results": results,
            "feedback": feedback,
            "errors": errors,
            "xp_earned": xp_earned,
            "time_validated": datetime.now().isoformat(),
        }
    
    def _pattern_validation(self, code: str, quest: Dict) -> Dict:
        """Fallback to pattern-based validation"""
        patterns = quest.get("validation_patterns", [])
        hints = quest.get("validation_hints", [])
        
        if not patterns:
            return {
                "success": True,
                "message": "🏆 Quest completed!",
                "score": 100,
                "test_results": [],
                "feedback": ["Great job! Your submission has been accepted."],
                "errors": [],
                "xp_earned": quest["xp_reward"],
            }
        
        matched = 0
        results = []
        
        for i, pattern in enumerate(patterns):
            try:
                is_matched = bool(re.search(pattern, code, re.IGNORECASE))
                matched += 1 if is_matched else 0
                results.append({
                    "name": f"Check {i + 1}",
                    "description": hints[i] if i < len(hints) else "Pattern check",
                    "passed": is_matched,
                    "required": True,
                })
            except re.error:
                results.append({
                    "name": f"Check {i + 1}",
                    "passed": False,
                    "required": True,
                })
        
        score = int((matched / len(patterns)) * 100) if patterns else 100
        success = score >= 70
        
        errors = self._check_code_quality(code, quest.get("tier", "bronze"))
        xp_earned = int(quest["xp_reward"] * (score / 100)) if success else 0
        
        return {
            "success": success,
            "message": self._get_result_message(success, score),
            "score": score,
            "test_results": results,
            "feedback": [hints[i] for i, r in enumerate(results) if not r["passed"] and i < len(hints)],
            "errors": errors,
            "xp_earned": xp_earned,
        }
    
    def _generate_feedback(self, results: List[Dict], score: int, success: bool) -> List[str]:
        """Generate helpful feedback based on results"""
        feedback = []
        
        # Add passed tests
        passed_tests = [r for r in results if r["passed"]]
        if passed_tests:
            feedback.append(f"✅ Passed {len(passed_tests)} of {len(results)} checks")
        
        # Add failed required tests
        failed_required = [r for r in results if not r["passed"] and r["required"]]
        for test in failed_required:
            feedback.append(f"❌ Missing: {test['name']} - {test['description']}")
        
        # Add failed optional tests
        failed_optional = [r for r in results if not r["passed"] and not r["required"]]
        for test in failed_optional:
            feedback.append(f"💡 Optional improvement: {test['name']}")
        
        # Add score-based tips
        if score < 50:
            feedback.append("📚 Tip: Review the quest objectives and try again")
        elif score < 70:
            feedback.append("🔄 You're close! Focus on the missing required elements")
        elif score < 90:
            feedback.append("⭐ Well done! Consider the optional improvements for bonus points")
        
        return feedback
    
    def _check_code_quality(self, code: str, tier: str) -> List[Dict]:
        """Check code quality issues"""
        errors = []
        lines = code.split("\n")
        
        for i, line in enumerate(lines):
            line_num = i + 1
            
            # Security issues
            if re.search(r'password\s*=\s*["\'][^"\']+["\']', line, re.IGNORECASE):
                errors.append({
                    "line": line_num,
                    "type": "security",
                    "severity": "error",
                    "message": "🔒 Security: Never hardcode passwords",
                    "suggestion": "Use environment variables or secrets management",
                })
            
            # Performance issues
            if tier != "bronze" and "SELECT *" in line.upper():
                errors.append({
                    "line": line_num,
                    "type": "performance",
                    "severity": "warning",
                    "message": "⚡ Performance: Avoid SELECT * in production",
                    "suggestion": "Select only the columns you need",
                })
            
            # Best practices
            if re.search(r'\bprint\s*\(', line) and "display" not in line.lower():
                errors.append({
                    "line": line_num,
                    "type": "best_practice",
                    "severity": "info",
                    "message": "💡 Tip: Use display() instead of print()",
                    "suggestion": "display() provides richer output in Databricks",
                })
            
            # Syntax hints
            if line.strip().endswith(";"):
                errors.append({
                    "line": line_num,
                    "type": "style",
                    "severity": "info",
                    "message": "📝 Style: Semicolons are optional in Python",
                    "suggestion": "Remove trailing semicolons for cleaner code",
                })
        
        return errors
    
    def _get_result_message(self, success: bool, score: int) -> str:
        """Get encouraging result message"""
        if success:
            if score == 100:
                return "🏆 PERFECT! Flawless execution, true Lakehouse mastery!"
            elif score >= 90:
                return "⭐ Excellent! Your solution demonstrates deep understanding."
            elif score >= 80:
                return "✨ Great job! You've met all the key requirements."
            else:
                return "✅ Quest completed! Consider the optional improvements."
        else:
            if score >= 50:
                return "🔄 Almost there! You're on the right track."
            elif score >= 25:
                return "💡 Good start! Review the feedback to improve."
            else:
                return "📚 Keep going! Check the hints and try again."
