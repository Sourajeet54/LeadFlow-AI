
import os
import json
from pathlib import Path

from groq import Groq
from dotenv import load_dotenv


# Load environment variables from LeadFlow-AI/.env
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


# AI-powered lead qualification
def qualify_lead(lead):

    prompt = f"""
    You are an expert business lead qualification AI.

    Analyze this customer lead carefully:

    Name: {lead.name}
    Company: {lead.company}
    Requirements: {lead.requirements}
    Budget: ₹{lead.budget} INR (Indian Rupees)

    IMPORTANT CURRENCY RULES:
    - All budget values are in Indian Rupees (INR).
    - Never interpret the budget as USD or any other currency.
    - Always refer to the budget using ₹ or INR.
    - Do not convert the budget into another currency.

    Evaluate the lead based on:
    1. Customer requirements and buying intent.
    2. Available budget.
    3. Business potential.
    4. Urgency and clarity of requirements.

    Return JSON containing exactly these fields:

    {{
        "category": "Hot, Warm, or Cold",
        "priority": "High, Medium, or Low",
        "score": 0,
        "reasoning": "Detailed reason for classification, mentioning the budget in INR",
        "next_action": "Recommended business action"
    }}

    Rules:
    - Score must be an integer between 0 and 100.
    - Hot leads generally have strong buying intent and high potential.
    - Warm leads show interest but may need further nurturing.
    - Cold leads have weak buying intent or low business potential.
    - Keep the reasoning professional and concise.
    - Return only valid JSON.
    """

    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are an intelligent CRM lead qualification "
                    "assistant. All customer budgets are in Indian Rupees."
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

    return ai_result
