
import os
import json
from pathlib import Path

from groq import Groq
from dotenv import load_dotenv

# Load environment variables
BASE_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BASE_DIR / ".env")

# Initialize Groq client
api_key = os.getenv("GROQ_API_KEY")

if not api_key:
    raise ValueError(
        "GROQ_API_KEY not found. Please check your root .env file."
    )

client = Groq(api_key=api_key)

MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-20b")


def qualify_lead(lead):

    prompt = f"""
    You are an expert business lead qualification AI.

    Analyze this customer lead:

    Name: {lead.name}
    Company: {lead.company}
    Requirements: {lead.requirements}
    Budget: INR {lead.budget}

    All budgets are in Indian Rupees (INR).
    Never convert currencies.

    Evaluate:
    1. Buying intent
    2. Available budget
    3. Business potential
    4. Urgency and clarity

    Return JSON with exactly these fields:

    {{
        "category": "Hot, Warm, or Cold",
        "priority": "High, Medium, or Low",
        "score": 0,
        "reasoning": "Professional explanation",
        "next_action": "Recommended business action"
    }}

    Rules:
    - Score must be an integer from 0 to 100.
    - Hot: strong buying intent and high business potential.
    - Warm: moderate interest or further nurturing required.
    - Cold: weak buying intent or low business potential.
    - Priority must independently reflect urgency.
    - Return only valid JSON.
    """

    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are an intelligent CRM lead qualification "
                    "assistant. All budgets are in Indian Rupees."
                )
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        response_format={"type": "json_object"}
    )

    result = response.choices[0].message.content
    ai_result = json.loads(result)

    # Validate and normalize AI output
    score = int(ai_result["score"])
    score = max(0, min(100, score))

    if score >= 75:
        category = "Hot"
    elif score >= 40:
        category = "Warm"
    else:
        category = "Cold"

    ai_result["score"] = score
    ai_result["category"] = category

    return ai_result
